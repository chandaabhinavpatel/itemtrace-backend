require('dotenv').config({ path: 'C:/ItemTrace/backend/.env' });
const prisma = require('./src/config/prisma');

async function check() {
  const lostItem = await prisma.lostItem.findFirst({
      where: { title: { contains: 'black laptop charger' } },
      include: {
         matches: {
           include: { foundItem: true }
         } 
      }
  });

  console.log(JSON.stringify(lostItem, null, 2));
}

check();
