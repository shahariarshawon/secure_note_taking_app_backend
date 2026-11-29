import dotenv from 'dotenv';
import mongoose from 'mongoose';

import connectDB from '../config/database';
import { User } from '../models/user.model';
import { hashPassword } from '../utils/password';

dotenv.config();

const seedAdmin = async (): Promise<void> => {
  try {
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error('Admin environment variables are missing');
    }

    await connectDB();

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      console.log('An account with this admin email already exists');
      return;
    }

    const hashedPassword = await hashPassword(password);

    await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin',
      status: 'active',
    });

    console.log('Initial admin account created successfully');
  } catch (error) {
    console.error('Admin seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();