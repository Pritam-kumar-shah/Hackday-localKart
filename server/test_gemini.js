const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = 'AIzaSyBLG98lMcJ91LilLE0UarmBqdCEcsBeu24';
const genAI = new GoogleGenerativeAI(apiKey);

async function testModel(modelName) {
  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent('Hi');
    console.log(`✅ ${modelName} works:`, result.response.text().slice(0, 50));
  } catch (error) {
    console.error(`❌ ${modelName} failed:`, error.message);
  }
}

async function run() {
  await testModel('gemini-1.5-flash');
  await testModel('gemini-1.5-pro');
  await testModel('gemini-pro');
}

run();
