const { GoogleGenerativeAI } = require('@google/generative-ai');

let modelInstance = null;

const getModel = () => {
  if (modelInstance) return modelInstance;

  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
    return null;
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // Using gemini-pro as a fallback if 1.5 models are not found
    modelInstance = genAI.getGenerativeModel({ model: 'gemini-pro' });
    return modelInstance;
  } catch (error) {
    console.error('Error initializing Gemini model:', error);
    return null;
  }
};

module.exports = { getModel };
