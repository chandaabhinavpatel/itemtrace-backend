const prisma = require('../config/prisma');
const jwt = require('jsonwebtoken'); // Need this to optionally check requester
const { findMatchesForFoundItem } = require('../services/matchingService');

const createFoundItem = async (req, res) => {
  try {
    const { title, description, locationFound, dateFound, imageUrl, contactNumber } = req.body;

    const foundItem = await prisma.foundItem.create({
      data: {
        title,
        description,
        locationFound,
        dateFound: new Date(dateFound),
        imageUrl,
        contactNumber,
        userId: req.user.id
      }
    });

    // Fire AI Matching actively backward against Lost Items natively
    findMatchesForFoundItem(foundItem);

    res.status(201).json(foundItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getFoundItems = async (req, res) => {
  try {
    const foundItems = await prisma.foundItem.findMany({
      where: { verified: true }, // Only show verified found items
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        description: true,
        locationFound: true,
        dateFound: true,
        verified: true,
        imageUrl: true,
        createdAt: true,
        userId: true,
        user: { select: { name: true, email: true } }
      }
    });

    res.json(foundItems);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getFoundItemById = async (req, res) => {
  try {
    const { id } = req.params;

    const foundItem = await prisma.foundItem.findUnique({
      where: { id },
      include: { 
         user: { select: { name: true, email: true } },
         matches: {
           include: { lostItem: true }
         } 
      }
    });

    if (!foundItem) {
      return res.status(404).json({ error: 'Found item not found' });
    }

    // Logic to hide phone number unless authorized
    let showContact = false;
    const token = req.headers['x-auth-token'];
    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123'); // Fallback matches authController
            const requesterId = decoded.user.id;
            const requesterRole = decoded.user.role;

            // 1. Is Admin?
            if (requesterRole === 'ADMIN') showContact = true;
            // 2. Is Owner?
            if (foundItem.userId === requesterId) showContact = true;
            // 3. Has Approved Claim?
            const approvedClaim = await prisma.claim.findFirst({
                where: {
                    itemId: id,
                    claimerId: requesterId,
                    status: 'APPROVED'
                }
            });
            if (approvedClaim) showContact = true;

        } catch (err) {
            // Invalid token, just proceed as guest
        }
    }

    if (!showContact) {
        foundItem.contactNumber = undefined; // Don't send the phone
    }
    
    res.json(foundItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  createFoundItem,
  getFoundItems,
  getFoundItemById
};
