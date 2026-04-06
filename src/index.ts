import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import path from "path";
dotenv.config();

interface GroqChatResponse {
  choices: {
    message: {
      role: string;
      content: string;
    };
  }[];
}


const app = express();
app.use(express.json());

// Serve static files so index.html can load dist/server.js in the browser.
app.use(express.static(path.join(__dirname, "..")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../index.html"));
});// serve frontend

const GROQ_API_KEY = process.env.GROQ_API_KEY;

// Chat endpoint
app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "You are a helpful assistant give an helpful response. with a friendly tone. a less wordy answer is preferred." },
          { role: "user", content: message },
        ],
      }),
    });

   const data = (await response.json()) as GroqChatResponse;
   const assistantReply = data.choices[0].message.content;

    res.json({ reply: assistantReply });
  } catch (err) {
    res.json({ reply: "❌ Error: Could not reach chatbot." });
  }
});

app.listen(3000, () => console.log("Server running at http://localhost:3000"));