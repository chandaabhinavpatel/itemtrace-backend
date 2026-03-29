const prisma = require('../config/prisma');

const verifyFoundItem = async (req, res) => {
  try {
    const { id } = req.body;

    const updatedItem = await prisma.foundItem.update({
      where: { id },
      data: { verified: true }
    });

    res.json(updatedItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const approveClaim = async (req, res) => {
  try {
    const { claimId } = req.body;

    const claim = await prisma.claim.update({
      where: { id: claimId },
      data: { status: 'APPROVED' }
    });

    res.json(claim);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const rejectClaim = async (req, res) => {
  try {
    const { claimId } = req.body;

    const claim = await prisma.claim.update({
      where: { id: claimId },
      data: { status: 'REJECTED' }
    });

    res.json(claim);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getStats = async (req, res) => {
  try {
    const totalLost = await prisma.lostItem.count();
    const totalFound = await prisma.foundItem.count();
    
    // Count items that have at least one RECEIVED claim
    const returnedItemsList = await prisma.claim.findMany({
      where: { status: 'RECEIVED' },
      include: {
        claimer: { select: { name: true, email: true } }
      }
    });

    const recovered = returnedItemsList.length;
    
    const recoveryRate = totalLost > 0 ? Math.round((recovered / totalLost) * 100) : 0;
    
    // For convenience, let's also fetch the titles of these returned items
    // This is a bit tricky because itemId in Claim is vague in the current schema
    // But we'll try to join or just return what we have
    const returnedItems = await Promise.all(returnedItemsList.map(async (c) => {
        // Try to find if it was a Lost or Found item
        const lost = await prisma.lostItem.findUnique({ where: { id: c.itemId } });
        const found = await prisma.foundItem.findUnique({ where: { id: c.itemId } });
        return {
            ...c,
            itemTitle: lost?.title || found?.title || 'Unknown Item'
        };
    }));

    const pendingFoundItems = await prisma.foundItem.findMany({
      where: { verified: false },
      include: { user: { select: { id: true, name: true } } }
    });

    const pendingClaims = await prisma.claim.findMany({
      where: { status: 'PENDING' },
      include: { 
        claimer: { select: { id: true, name: true } } 
      }
    });

    const suggestedMatches = await prisma.match.findMany({
      where: {
        confidence: { gte: 70 } // Only show high confidence matches to admin
      },
      take: 10,
      orderBy: { confidence: 'desc' },
      include: {
        lostItem: { select: { title: true, id: true } },
        foundItem: { select: { title: true, id: true } }
      }
    });

    res.json({
      totalLost,
      totalFound,
      recovered,
      recoveryRate,
      pendingFoundItems,
      pendingClaims,
      suggestedMatches,
      returnedItems
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  verifyFoundItem,
  approveClaim,
  rejectClaim,
  getStats
};
