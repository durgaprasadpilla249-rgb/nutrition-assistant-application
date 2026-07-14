import mongoose from 'mongoose';

const mongodbUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nutrition-assistant';

export const initDb = async () => {
  try {
    await mongoose.connect(mongodbUri);
    console.log('Connected to MongoDB database successfully.');
  } catch (error) {
    console.error('Error connecting to MongoDB database:', error.message);
    throw error;
  }
};

const db = mongoose.connection;
export default db;
