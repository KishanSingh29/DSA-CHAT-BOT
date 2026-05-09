import * as dotenv from 'dotenv';
dotenv.config();

import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { Pinecone } from '@pinecone-database/pinecone';
import { PineconeStore } from '@langchain/pinecone';

async function indexDocument() {
  try {
    // 1️⃣ Load PDF
    const PDF_PATH = './data/dsa.pdf';
    const pdfLoader = new PDFLoader(PDF_PATH);
    const rawDocs = await pdfLoader.load();
    console.log('✅ PDF loaded');

    // 2️⃣ Chunking
    const textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });
    const chunkedDocs = await textSplitter.splitDocuments(rawDocs);
    console.log('✅ Chunking completed');

    // 3️⃣ Embedding model
    const embeddings = new GoogleGenerativeAIEmbeddings({
      model: 'text-embedding-004',
    });
    console.log('✅ Embedding model ready');

    // 4️⃣ Pinecone setup
    const pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
    });
    const pineconeIndex = pinecone.Index(
      process.env.PINECONE_INDEX_NAME
    );
    console.log('✅ Pinecone connected');

    // 5️⃣ Store vectors
    await PineconeStore.fromDocuments(chunkedDocs, embeddings, {
      pineconeIndex,
      maxConcurrency: 5,
    });
    const testVector = await embeddings.embedQuery("test");
    console.log("Embedding length:", testVector.length);


    console.log('🎉 PDF data stored successfully in Pinecone');
  } catch (error) {
    console.error('❌ Error while indexing PDF:', error);
  }
}

indexDocument();
