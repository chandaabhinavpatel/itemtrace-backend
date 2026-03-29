const prisma = require('../config/prisma');

const createClaim = async (req, res) => {
  try {
    const { itemId, proofDetails } = req.body;

    // Optional: check if the item is a valid lost/found item
    // Here we assume itemId is the generic identifier or associated with a specific item type.
    // In our schema, Claim has `itemId`, so we just insert it.

    const claim = await prisma.claim.create({
      data: {
        itemId,
        proofDetails,
        claimerId: req.user.id
      }
    });

    res.status(201).json(claim);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getClaimStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const claim = await prisma.claim.findUnique({
      where: { id },
      include: {
        claimer: { select: { name: true, email: true } }
      }
    });

    if (!claim) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    // Optional: Only allow the claimer or an Admin to view this status
    if (claim.claimerId !== req.user.id && req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Access denied' });
    }

    res.json(claim);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const confirmReceipt = async (req, res) => {
  try {
    const { id } = req.params;

    const claim = await prisma.claim.findUnique({
      where: { id }
    });

    if (!claim) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    if (claim.claimerId !== req.user.id) {
      return res.status(403).json({ error: 'Only the claimer can confirm receipt' });
    }

    if (claim.status !== 'APPROVED') {
      return res.status(400).json({ error: 'Claim must be approved before confirming receipt' });
    }

    const updatedClaim = await prisma.claim.update({
      where: { id },
      data: { status: 'RECEIVED' }
    });

    // Update the item status to RETURNED
    // We need to find if it's a lost item or found item.
    // In our schema, Claim has itemId. We should ideally know which table it belongs to.
    // For now, let's try to update both or check existence.
    
    const lostItem = await prisma.lostItem.findUnique({ where: { id: claim.itemId } });
    if (lostItem) {
      await prisma.lostItem.update({
        where: { id: claim.itemId },
        data: { status: 'RETURNED' }
      });
    } else {
      const foundItem = await prisma.foundItem.findUnique({ where: { id: claim.itemId } });
      if (foundItem) {
        await prisma.foundItem.update({
          where: { id: claim.itemId },
          data: { status: 'RETURNED' }
        });
      }
    }

    res.json({ message: 'Receipt confirmed successfully and status updated to RETURNED', claim: updatedClaim });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const submitFeedback = async (req, res) => {
  try {
    const { claimId, rating, comment } = req.body;

    const claim = await prisma.claim.findUnique({
      where: { id: claimId }
    });

    if (!claim) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    if (claim.claimerId !== req.user.id) {
      return res.status(403).json({ error: 'Only the claimer can submit feedback' });
    }

    const feedback = await prisma.returnFeedback.create({
      data: {
        claimId,
        rating: parseInt(rating),
        comment
      }
    });

    res.status(201).json(feedback);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  createClaim,
  getClaimStatus,
  confirmReceipt,
  submitFeedback
};
