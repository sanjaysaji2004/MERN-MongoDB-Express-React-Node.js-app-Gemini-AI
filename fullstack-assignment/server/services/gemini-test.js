require("dotenv").config({ path: "../.env" });  // 👈 point to parent folder
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function runTest() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent("Say hello in one short sentence");
    
    console.log("✅ Gemini response:", result.response.text());
  } catch (err) {
    console.error("❌ Gemini Test Error:", err);
  }
}

console.log("🔑 GEMINI_API_KEY loaded:", process.env.GEMINI_API_KEY ? "YES" : "NO");
runTest();
