import mongoose from 'mongoose';

import {User} from '../models/user.model';
import Note from '../models/note.model';
import Post from '../models/post.model';

const connectDB = async (): Promise<void> => {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    throw new Error('MONGODB_URI is not configured');
  }

  try {
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log('MongoDB connected successfully');

    // Ensure schema-defined indexes exist.
    await Promise.all([
      User.createIndexes(),
      Note.createIndexes(),
      Post.createIndexes(),
    ]);

    console.log('Database indexes created successfully');
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    throw error;
  }
};

export default connectDB;