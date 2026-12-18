import mongoose from 'mongoose';
import { env } from './env';

let isConnected = false;

export async function connectDB(): Promise<void> {
  if (isConnected || mongoose.connection.readyState === 1) {
    isConnected = true;
    return;
  }

  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI environment variable is not configured.');
  }

  await mongoose.connect(env.mongodbUri, {
    dbName: 'bloomyou',
  });

  isConnected = true;
}
