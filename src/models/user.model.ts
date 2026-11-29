import { Schema, model } from 'mongoose';

export const USER_ROLES = ['user', 'admin'] as const;

export const ACCOUNT_STATUSES = [
  'active',
  'deactivated',
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type AccountStatus =
  (typeof ACCOUNT_STATUSES)[number];

export interface IUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  interests: string[];
  status: AccountStatus;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: USER_ROLES,
      default: 'user',
      required: true,
    },

    interests: {
      type: [String],
      default: [],
    },

    status: {
      type: String,
      enum: ACCOUNT_STATUSES,
      default: 'active',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Custom index for login and duplicate email prevention.
userSchema.index(
  { email: 1 },
  { unique: true, name: 'user_email_unique' }
);

const User = model<IUser>('User', userSchema);

export default User;