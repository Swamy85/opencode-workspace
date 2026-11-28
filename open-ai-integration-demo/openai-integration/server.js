
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();

app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Message is required"
      });
    }

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: message
    });

    res.json({
      reply: response.output_text
    });

 
} catch (error) {
  console.error("OpenAI error:", error.message);

  if (error.status === 429) {
    return res.status(429).json({
      error: "OpenAI API quota exceeded.",
      message: "Check your API billing and available credits."
    });
  }

  if (error.status === 401) {
    return res.status(401).json({
      error: "Invalid OpenAI API key."
    });
  }

  res.status(500).json({
    error: "Something went wrong while generating AI response."
  });
}

});

app.listen(process.env.PORT || 5000, () => {
  console.log("Server running");
});
