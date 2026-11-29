import { Schema, model } from 'mongoose';

export type UserRole = 'user' | 'admin';

export type UserStatus = 'active' | 'deactivated';

export interface IUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  interests: string[];
  status: UserStatus;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
      required: true,
    },

    interests: {
      type: [String],
      default: [],
    },

    status: {
      type: String,
      enum: ['active', 'deactivated'],
      default: 'active',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index(
  { email: 1 },
  { unique: true, name: 'email_1' }
);

export const User = model<IUser>('User', userSchema);