const prisma = require('../config/prisma');
const { findMatchesForLostItem } = require('../services/matchingService');

const createLostItem = async (req, res) => {
  try {
    const { title, description, category, locationLost, dateLost, imageUrl, contactNumber } = req.body;
    
    const lostItem = await prisma.lostItem.create({
      data: {
        title,
        description,
        category,
        locationLost,
        dateLost: new Date(dateLost),
        imageUrl,
        contactNumber,
        userId: req.user.id
      }
    });

    // Run AI Matching asynchronously
    findMatchesForLostItem(lostItem);
    
    res.status(201).json(lostItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getLostItems = async (req, res) => {
  try {
    const lostItems = await prisma.lostItem.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true, email: true } } }
    });
    
    res.json(lostItems);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getLostItemById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const lostItem = await prisma.lostItem.findUnique({
      where: { id },
      include: {
         user: { select: { name: true, email: true } },
         matches: {
           include: { foundItem: true }
         } 
      }
    });
    
    if (!lostItem) {
      return res.status(404).json({ error: 'Lost item not found' });
    }
    
    res.json(lostItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  createLostItem,
  getLostItems,
  getLostItemById
};
