require("dotenv").config(); // ensure .env is loaded
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function summarizeDocument(content) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const prompt = `Summarize in 2-3 sentences:\n\n${content}`;
    const result = await model.generateContent(prompt);

    if (!result || !result.response) {
      console.error("❌ No response from Gemini summarize");
      return "AI summary unavailable";
    }

    const text = result.response.text();
    console.log("✅ Summary generated:", text);
    return text;
  } catch (err) {
    console.error("❌ Error summarizing:", err.message);
    return "AI summary unavailable";
  }
}

async function generateTags(content) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const prompt = `Generate 5 short relevant tags for the following text. Return as a comma-separated list:\n\n${content}`;
    const result = await model.generateContent(prompt);

    if (!result || !result.response) {
      console.error("❌ No response from Gemini tags");
      return [];
    }

    const tags = result.response.text().split(",").map(tag => tag.trim());
    console.log("✅ Tags generated:", tags);
    return tags;
  } catch (err) {
    console.error("❌ Error generating tags:", err.message);
    return [];
  }
}

module.exports = { summarizeDocument, generateTags };

console.log("🔑 GEMINI_API_KEY loaded:", process.env.GEMINI_API_KEY ? "YES" : "NO");
