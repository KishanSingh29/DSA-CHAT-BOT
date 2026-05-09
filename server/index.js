import * as dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";

import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { Pinecone } from "@pinecone-database/pinecone";
import Groq from "groq-sdk";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// 🔹 Clients
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const embeddings = new GoogleGenerativeAIEmbeddings({
  model: "text-embedding-004",
});

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

const pineconeIndex = pinecone.Index(
  process.env.PINECONE_INDEX_NAME
);

// ===============================
// CHAT API
// ===============================
app.post("/chat", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ error: "Question is required" });
    }

    // 1️⃣ Embed question
    const queryVector = await embeddings.embedQuery(question);

    // 2️⃣ Retrieve context
    const searchResults = await pineconeIndex.query({
      topK: 10,
      vector: queryVector,
      includeMetadata: true,
    });

    const context = searchResults.matches
      .map((m) => m.metadata.text)
      .join("\n\n---\n\n");

    // 3️⃣ Ask Groq
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: `
You are a Data Structures and Algorithms expert.
Answer ONLY from the provided context.
If the answer is not found, say:
"I could not find the answer in the provided document."

Context:
${context}
          `,
        },
        {
          role: "user",
          content: question,
        },
      ],
    });

    const answer = completion.choices[0].message.content;

    res.json({ answer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// ===============================
// START SERVER
// ===============================
app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});
