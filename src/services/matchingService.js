const { GoogleGenAI } = require('@google/genai');
const prisma = require('../config/prisma');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function findMatchesForLostItem(lostItem) {
  console.log(`Starting AI match for lost item: ${lostItem.title}`);
  try {
    // We check all found items, regardless of verifcation so the demo instantly works
    const foundItems = await prisma.foundItem.findMany();

    if (foundItems.length === 0) return;
    
    const foundItemsData = foundItems.map(f => ({
      id: f.id,
      title: f.title,
      description: f.description,
      locationFound: f.locationFound,
      dateFound: f.dateFound
    }));

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are an AI matching system for a Lost and Found application.
        A user has reported the following lost item:
        Title: "${lostItem.title}"
        Category: "${lostItem.category}"
        Description: "${lostItem.description}"
        Location Lost: "${lostItem.locationLost}"
        Date Lost: "${lostItem.dateLost}"

        Here is a list of found items currently in the system:
        ${JSON.stringify(foundItemsData, null, 2)}

        Analyze the lost item against each found item. Determine the similarity/confidence score (0 to 100) that they are the same item. 
        Factors to consider: highly matching descriptive titles and colors (high priority), same location (high priority), similar dates (found date should ideally be on or after the lost date).
        
        Return ONLY a valid JSON array of objects representing matches with a confidence score > 60.
        Format MUST be exactly like this, no markdown formatting block, no other text:
        [
          { "foundItemId": "string_id_here", "confidence": number_score }
        ]
        If no items match > 60 confidence, return an empty array: []
        `
    });

    let resultText = response.text || '';
    console.log(`AI Raw Response:`, resultText);
    resultText = resultText.replace(/```json/gi, '').replace(/```/g, '').trim();
    console.log(`Parsed JSON text:`, resultText);

    const matches = JSON.parse(resultText);

    if (Array.isArray(matches) && matches.length > 0) {
      for (const match of matches) {
        if (match.foundItemId && match.confidence) {
             // Create match in DB
             await prisma.match.create({
                 data: {
                     lostItemId: lostItem.id,
                     foundItemId: match.foundItemId,
                     confidence: match.confidence
                 }
             });
        }
      }
    }
  } catch (error) {
    console.error("AI Matching failed:", error);
  }
}

async function findMatchesForFoundItem(foundItem) {
  console.log(`Starting AI match for found item: ${foundItem.title}`);
  try {
    // Check against active lost items
    const lostItems = await prisma.lostItem.findMany();

    if (lostItems.length === 0) return;

    const lostItemsData = lostItems.map(l => ({
      id: l.id,
      title: l.title,
      description: l.description,
      locationLost: l.locationLost,
      dateLost: l.dateLost
    }));

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are an AI matching system for a Lost and Found application.
        A user has reported the following found item:
        Title: "${foundItem.title}"
        Category: "${foundItem.category}"
        Description: "${foundItem.description}"
        Location Found: "${foundItem.locationFound}"
        Date Found: "${foundItem.dateFound}"

        Here is a list of lost items currently in the system:
        ${JSON.stringify(lostItemsData, null, 2)}

        Analyze the found item against each lost item. Determine the similarity/confidence score (0 to 100) that they are the same item. 
        Factors to consider: highly matching descriptive titles and colors (high priority), same location (high priority), similar dates.
        
        Return ONLY a valid JSON array of objects representing matches with a confidence score > 60.
        Format MUST be exactly like this, no markdown formatting block, no other text:
        [
          { "lostItemId": "string_id_here", "confidence": number_score }
        ]
        If no items match > 60 confidence, return an empty array: []
        `
    });

    let resultText = response.text || '';
    console.log(`AI Raw Response:`, resultText);
    resultText = resultText.replace(/```json/gi, '').replace(/```/g, '').trim();
    console.log(`Parsed JSON text:`, resultText);

    const matches = JSON.parse(resultText);

    if (Array.isArray(matches) && matches.length > 0) {
      for (const match of matches) {
        if (match.lostItemId && match.confidence) {
             // Create match in DB
             await prisma.match.create({
                 data: {
                     lostItemId: match.lostItemId,
                     foundItemId: foundItem.id,
                     confidence: match.confidence
                 }
             });
        }
      }
    }
  } catch (error) {
    console.error("AI Matching failed:", error);
  }
}

module.exports = {
  findMatchesForLostItem,
  findMatchesForFoundItem
};
