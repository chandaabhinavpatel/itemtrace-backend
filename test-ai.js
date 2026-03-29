require('dotenv').config({ path: 'C:/ItemTrace/backend/.env' });
const prisma = require('./src/config/prisma');
const { findMatchesForFoundItem } = require('./src/services/matchingService');

async function testMatch() {
  const foundItem = await prisma.foundItem.findFirst({
     where: { title: { contains: 'black laptop charger' } }
  });
  
  if (foundItem) {
     console.log("Found found item, running match...");
     await findMatchesForFoundItem(foundItem);
     console.log("Match routine finished");
  } else {
     console.log("Found item not found in DB");
  }
}

testMatch();
