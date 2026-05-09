import * as dotenv from "dotenv";
dotenv.config();

import readlineSync from "readline-sync";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai"; 
import { Pinecone } from "@pinecone-database/pinecone";
import Groq from "groq-sdk";

// ===============================
// 🔹 IN-MEMORY CHAT HISTORY
// ===============================
const history = [];

// ✅ Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// ===============================
// MAIN CHAT FUNCTION
// ===============================
async function chatting(question) {

  // 🔹 0️⃣ Add USER question to history
  history.push({
    role: "user",
    content: question,
  });

  // 1️⃣ Embedding (Google – already working)
  const embeddings = new GoogleGenerativeAIEmbeddings({
    model: "text-embedding-004",
  });

  const queryVector = await embeddings.embedQuery(question);

  // 2️⃣ Pinecone search
  const pinecone = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
  });

  const pineconeIndex = pinecone.Index(
    process.env.PINECONE_INDEX_NAME
  );

  const searchResults = await pineconeIndex.query({
    topK: 10,
    vector: queryVector,
    includeMetadata: true,
  });

  // 3️⃣ Build context from PDF
  const context = searchResults.matches
    .map((m) => m.metadata.text)
    .join("\n\n---\n\n");

  // 4️⃣ Ask Groq LLM (WITH HISTORY ✅)
  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",

    messages: [
      {
        role: "system",
        content: `
You are a Data Structures and Algorithms expert.
Answer the user's question using ONLY the provided context.
If the answer is not found, say:
"I could not find the answer in the provided document."

Context:
${context}
        `,
      },
      ...history, // 🔥 HISTORY INJECTED HERE
    ],
  });

  const answer = completion.choices[0].message.content;

  // 🔹 Add ASSISTANT answer to history
  history.push({
    role: "assistant",
    content: answer,
  });

  // 🔹 Optional: limit history size (last 5 turns)
  if (history.length > 10) {
    history.splice(0, 2); // remove oldest user+assistant pair
  }

  console.log("\n");
  console.log(answer);
}

// ===============================
// CLI LOOP
// ===============================
async function main() {
  const question = readlineSync.question("Ask me anything --> ");
  await chatting(question);
  main();
}

main();
