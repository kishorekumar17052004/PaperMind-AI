import { config } from '../config/env.js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import mongoose from 'mongoose';

async function runCheck() {
  console.log('=== PaperMind AI Services Diagnostics ===\n');

  // 1. Check Gemini API Key
  const rawKey = config.geminiApiKey;
  if (!rawKey) {
    console.log('❌ GEMINI_API_KEY: Not set in server/.env');
  } else {
    const masked = rawKey.length > 8 ? `${rawKey.slice(0, 6)}...${rawKey.slice(-4)}` : '***';
    console.log(`✅ GEMINI_API_KEY detected: ${masked}`);

    // Test Gemini Embeddings
    console.log(`\nTesting Gemini Embedding Model (${config.geminiEmbeddingModel})...`);
    try {
      const genAI = new GoogleGenerativeAI(rawKey);
      const embedModel = genAI.getGenerativeModel({ model: config.geminiEmbeddingModel });
      const embedResult = await embedModel.embedContent('Testing PaperMind AI embeddings');
      const values = embedResult.embedding?.values;
      if (Array.isArray(values) && values.length > 0) {
        console.log(`✅ Embedding connection successful! Dimensions: ${values.length}`);
      } else {
        console.log('⚠️ Embedding returned unexpected output format.');
      }
    } catch (err) {
      console.log(`❌ Embedding test failed: ${err.message}`);
    }

    // Test Gemini Text Generation
    console.log(`\nTesting Gemini Generation Model (${config.geminiGenerationModel})...`);
    try {
      const genAI = new GoogleGenerativeAI(rawKey);
      const textModel = genAI.getGenerativeModel({ model: config.geminiGenerationModel });
      const result = await textModel.generateContent('Say "PaperMind AI is online" in 5 words or less.');
      const responseText = result.response.text();
      console.log(`✅ Generation connection successful! Model response: "${responseText.trim()}"`);
    } catch (err) {
      console.log(`❌ Generation test failed: ${err.message}`);
    }
  }

  // 2. Check MongoDB Connection
  console.log(`\nTesting MongoDB Connection (${config.mongoUri.replace(/:[^:]*@/, ':****@')})...`);
  try {
    const conn = await mongoose.connect(config.mongoUri, {
      dbName: config.dbName,
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ MongoDB connection successful: ${conn.connection.host}/${conn.connection.name}`);
    await mongoose.disconnect();
  } catch (err) {
    console.log(`⚠️ MongoDB connection check: ${err.message}`);
  }

  console.log('\n=== Diagnostics Complete ===');
  process.exit(0);
}

runCheck().catch((err) => {
  console.error('Diagnostic error:', err);
  process.exit(1);
});
