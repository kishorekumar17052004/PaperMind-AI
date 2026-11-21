import mongoose from 'mongoose';
import { config } from './env.js';

let isConnected = false;

export async function connectDB() {
  if (isConnected) {
    return mongoose.connection;
  }

  // Set mongoose options
  mongoose.set('strictQuery', true);
  mongoose.set('bufferCommands', false);

  try {
    const conn = await mongoose.connect(config.mongoUri, {
      dbName: config.dbName,
      serverSelectionTimeoutMS: 5000,
    });

    isConnected = true;
    console.log(`[Database] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn.connection;
  } catch (error) {
    console.error(`[Database] Connection error: ${error.message}`);
    // In test or initial dev environments, don't crash immediately so tests can run memory fallbacks if needed
    if (config.isProd) {
      process.exit(1);
    }
    return null;
  }
}

export async function disconnectDB() {
  if (isConnected) {
    await mongoose.disconnect();
    isConnected = false;
    console.log('[Database] MongoDB disconnected.');
  }
}
