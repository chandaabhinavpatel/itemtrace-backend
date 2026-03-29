const prisma = require('../config/prisma');

const getUserDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    const lostItems = await prisma.lostItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    const foundItems = await prisma.foundItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    const claims = await prisma.claim.findMany({
      where: { claimerId: userId },
      orderBy: { createdAt: 'desc' },
      include: {
        claimer: { select: { name: true, email: true } }
      }
    });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true }
    });

    // Get matches for user's lost items to show notifications
    const matches = await prisma.match.findMany({
      where: {
        lostItem: { userId }
      },
      include: {
        foundItem: { select: { title: true, id: true } },
        lostItem: { select: { title: true, id: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 5
    });

    res.json({
      user,
      lostItems,
      foundItems,
      claims,
      matches
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getUserDashboard
};
