# 🤖 AI-Powered PDF Chatbot — RAG-based Q&A System

An intelligent chatbot that allows users to ask questions from any PDF document using **Retrieval-Augmented Generation (RAG)**. The system processes PDF data, converts it into vector embeddings, and retrieves relevant context to generate accurate, document-grounded answers using LLMs.

> No hallucinations — answers are strictly based on document content only.

---

## 🏗️ Architecture
PDF Document
|
▼
+------------------+
|  PDF Loader      |  ← LangChain PDF Loader
|  Text Splitter   |  ← Chunk into segments
+------------------+
|
| Generate Embeddings
▼
+------------------+
| Google Generative|
| AI Embeddings    |
+------------------+
|
| Store vectors
▼
+------------------+
|    Pinecone      |  ← Vector Database
|  (Vector Store)  |
+------------------+
↑
| Top-K similarity search
|
+------------------+        +------------------+
|   User Query     |──────▶ |  Express.js API  |
|   (Frontend UI)  |        |  POST /chat      |
+------------------+        +------------------+
|
Query Embedding
|
▼
+------------------+
|   Groq LLM       |
|  (LLaMA 3.1)     |
| Context + Query  |
| → Final Answer   |
+------------------+

---

## 🚀 Features

- ✅ **RAG Pipeline** — Retrieval-Augmented Generation for accurate document Q&A
- ✅ **PDF Processing** — Extracts and chunks PDF content using LangChain
- ✅ **Vector Embeddings** — Google Generative AI Embeddings for semantic search
- ✅ **Pinecone Vector DB** — Fast similarity search across document chunks
- ✅ **LLaMA 3.1 via Groq** — Fast, accurate LLM responses
- ✅ **Chat History** — Context-aware multi-turn conversations
- ✅ **Fallback Handling** — Returns "not found" when answer not in document
- ✅ **Real-time Chat UI** — Loading states, message rendering

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express.js |
| AI Framework | LangChain |
| LLM | LLaMA 3.1 (via Groq API) |
| Embeddings | Google Generative AI Embeddings |
| Vector Database | Pinecone |
| Frontend | HTML, CSS, JavaScript |
| API | REST API |

---

## 🔄 How It Works

PDF uploaded → LangChain PDF Loader reads content
Text split into chunks → LangChain Text Splitter
Each chunk → converted to vector embedding (Google AI)
Embeddings stored in Pinecone vector database
User sends query → converted to embedding
Top-K similar chunks retrieved from Pinecone
Context + Query sent to LLaMA 3.1 (Groq)
LLM generates accurate, context-grounded answer
Answer returned to frontend chat UI


---

## ⚙️ Local Setup

### Prerequisites
- Node.js 18+
- Pinecone account (free tier)
- Groq API key (free)
- Google AI API key

### Step 1 — Clone & Install
```bash
git clone https://github.com/KishanSingh29/DSA-CHAT-BOT.git
cd DSA-CHAT-BOT
npm install
```

### Step 2 — Environment Variables
Create `.env` file:
GROQ_API_KEY=your_groq_api_key
GOOGLE_API_KEY=your_google_ai_api_key
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX=your_index_name

### Step 3 — Run
```bash
node index.js
```

Open `http://localhost:3000` in browser.

---

## 📌 Key Highlights

- **Context-only answering** — LLM strictly uses retrieved document chunks, reducing hallucinations
- **Semantic search** — Vector similarity finds relevant content even with different wording
- **Scalable architecture** — Ingestion, backend, and frontend are fully separated
- **Chat history** — Previous messages included for context-aware follow-up questions

---

## 👨‍💻 Author
**Kishan Singh** — 3rd Year IT Student  
[GitHub](https://github.com/KishanSingh29)
