import { User } from '../../models/user.model';
import { AppError } from '../../utils/AppError';

import type {
  UpdateProfileInput,
} from './profile.validation';

// Get own profile
const getMyProfile = async (userId: string) => {
  const user = await User.findById(userId)
    .select('-password')
    .lean();

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  return user;
};

// Update own profile
const updateMyProfile = async (
  userId: string,
  input: UpdateProfileInput
) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  if (input.name !== undefined) {
    user.name = input.name;
  }

  if (input.interests !== undefined) {
    user.interests = input.interests;
  }

  await user.save();

  const updatedUser = await User.findById(userId)
    .select('-password')
    .lean();

  return updatedUser;
};

// Deactivate own account
const deactivateMyAccount = async (userId: string) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  if (user.status === 'deactivated') {
    throw new AppError(400, 'Account is already deactivated');
  }

  // Protect the last active admin
  if (user.role === 'admin' && user.status === 'active') {
    const activeAdminCount = await User.countDocuments({
      role: 'admin',
      status: 'active',
    });

    if (activeAdminCount <= 1) {
      throw new AppError(
        400,
        'The last active admin cannot deactivate their account'
      );
    }
  }

  user.status = 'deactivated';

  await user.save();
};

export const ProfileService = {
  getMyProfile,
  updateMyProfile,
  deactivateMyAccount,
};