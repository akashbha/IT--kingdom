import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let isConnected = false;
let isConnecting = false;

// In-memory fallback stores for when MONGODB_URI is absent or DB is unreachable
export const memoryStore = {
  users: new Map(),
  bookings: new Map(),
  quotes: new Map(),
  leads: new Map(),
  notifications: new Map(),
  settings: new Map(),
  counters: new Map(),
  auditLogs: [],
};

export async function connectDB() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!uri) {
    console.info('[MongoDB] No MONGODB_URI found in environment. Using in-memory persistent cache.');
    isConnected = false;
    return false;
  }

  if (isConnected || isConnecting) {
    return isConnected;
  }

  isConnecting = true;
  mongoose.set('bufferCommands', false); // Fail fast, do not hang requests if DB drops

  try {
    await mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    isConnected = true;
    isConnecting = false;
    console.info('✅ [MongoDB] Connected successfully to MongoDB Atlas cluster.');
    return true;
  } catch (error) {
    isConnected = false;
    isConnecting = false;
    console.warn('⚠️ [MongoDB] Connection error (using in-memory store):', error.message);
    return false;
  }
}

mongoose.connection.on('disconnected', () => {
  isConnected = false;
  console.warn('⚠️ [MongoDB] Disconnected from database cluster.');
});

mongoose.connection.on('reconnected', () => {
  isConnected = true;
  console.info('✅ [MongoDB] Reconnected to database cluster.');
});

export function isDbConnected() {
  return isConnected && mongoose.connection.readyState === 1;
}
