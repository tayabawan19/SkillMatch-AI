// Script: makes ONE real Gemini call so you can check your API key works.  Run: npm run ai:test
const { askGeminiJson } = require('../services/gemini');

// Sends a tiny prompt and prints the JSON answer.
async function main() {
  console.log(`Model: ${process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'}`);
  try {
    const answer = await askGeminiJson('Return this JSON exactly: {"ok": true, "message": "Gemini is working"}');
    console.log('Success:', answer);
  } catch (err) {
    console.error('Failed:', err.message, err.cause ? `(${err.cause.message})` : '');
    process.exit(1);
  }
}

main();
