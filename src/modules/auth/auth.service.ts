import { User } from '../../models/user.model';

import {
  hashPassword,
  comparePassword,
} from '../../utils/password';

import { generateAccessToken } from '../../utils/jwt';

import { AppError } from '../../utils/AppError';

import type {
  RegisterInput,
  LoginInput,
} from './auth.validation';

import type {
  IUser,
  UserRole,
  UserStatus,
} from '../../models/user.model';

import type { HydratedDocument } from 'mongoose';

interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  interests: string[];
  status: UserStatus;
}

const toPublicUser = (
  user: HydratedDocument<IUser>
): PublicUser => {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    interests: user.interests,
    status: user.status,
  };
};

const register = async (input: RegisterInput) => {
  const email = input.email.toLowerCase().trim();

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError(409, 'Email is already registered');
  }

  const hashedPassword = await hashPassword(input.password);

  const user = await User.create({
    name: input.name,
    email,
    password: hashedPassword,
    interests: input.interests || [],

    // Never accept the role from public registration.
    role: 'user',

    status: 'active',
  });

  const token = generateAccessToken(user._id.toString());

  return {
    user: toPublicUser(user),
    token,
  };
};

const login = async (input: LoginInput) => {
  const email = input.email.toLowerCase().trim();

  // Password is excluded by default in the User schema.
  // Explicitly include it for password comparison.
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  const isPasswordCorrect = await comparePassword(
    input.password,
    user.password
  );

  if (!isPasswordCorrect) {
    throw new AppError(401, 'Invalid email or password');
  }

  if (user.status !== 'active') {
    throw new AppError(403, 'Your account has been deactivated');
  }

  const token = generateAccessToken(user._id.toString());

  return {
    user: toPublicUser(user),
    token,
  };
};

export const AuthService = {
  register,
  login,
};