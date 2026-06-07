import mongoose from 'mongoose';

export let mongoConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/bharat-yatra';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    mongoConnected = true;
    console.log('MongoDB connected');
  } catch (err) {
    mongoConnected = false;
    await mongoose.disconnect().catch(() => {});
    console.warn('MongoDB unavailable — using in-memory store (server/data/memory.json)');
    console.warn(err.message);
  }
};

export const isDbReady = () => mongoose.connection.readyState === 1;

export default connectDB;
