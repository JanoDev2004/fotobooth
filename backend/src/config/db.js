import 'dotenv/config';
import mongoose from 'mongoose';

/**
 * Connects to MongoDB database using Mongoose.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('⚠️  MONGODB_URI is not defined in environment variables. MongoDB connection skipped.');
    return null;
  }

  try {
    const conn = await mongoose.connect(uri, {
      autoIndex: true
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // Do not exit process in dev if DB is temporarily offline
    return null;
  }
}
