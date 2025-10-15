import dotenv from "dotenv";
dotenv.config();

import fs from "fs";
import OpenAI from "openai";
import Review from "../models/reviewModel.js";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Controller function
export const reviewCode = async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Read uploaded file
    const code = fs.readFileSync(file.path, "utf-8");

    // Prompt for structured JSON output
    const prompt = `
You are a code review assistant.
Review the given code and respond in strict JSON format with three keys:
"summary", "issues", and "recommendations".

For example:
{
  "summary": "Short paragraph summarizing the code",
  "issues": ["Issue 1", "Issue 2", ...],
  "recommendations": ["Tip 1", "Tip 2", ...]
}

Now review this code:
${code}
`;

    // Call the OpenAI model
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini", // use gpt-4o or groq model
      messages: [{ role: "user", content: prompt }],
    });

    let reviewText = response.choices[0].message.content;
    let formatted;

    // Parse LLM output safely
    try {
      formatted = JSON.parse(reviewText);
    } catch {
      formatted = { summary: reviewText, issues: [], recommendations: [] };
    }

    // Save to MongoDB
    await Review.create({ filename: file.originalname, review: formatted });

    // Send response to frontend
    res.json({
      success: true,
      filename: file.originalname,
      review: formatted,
    });

  } catch (err) {
    console.error("❌ Review Error:", err.message);
    res.status(500).json({
      error: "Review failed",
      details: err.message,
    });
  }
};
