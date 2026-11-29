import mongoose from 'mongoose';

import { User } from '../../models/user.model';
import Note from '../../models/note.model';
import Post from '../../models/post.model';

import { AppError } from '../../utils/AppError';

import type { UpdateUserInput } from './admin.validation';

// Get all users with pagination
const getAllUsers = async (
  page: number,
  limit: number
) => {
  const skip = (page - 1) * limit;

  const [users, totalUsers] = await Promise.all([
    User.find()
      .select('-password')
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    User.countDocuments(),
  ]);

  return {
    users,
    pagination: {
      currentPage: page,
      limit,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limit),
    },
  };
};

// Get one user
const getUserById = async (userId: string) => {
  const user = await User.findById(userId)
    .select('-password')
    .lean();

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  return user;
};

// Update user role or account status
const updateUser = async (
  userId: string,
  input: UpdateUserInput
) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  const isCurrentlyActiveAdmin =
    user.role === 'admin' && user.status === 'active';

  const willDeactivate =
    input.status === 'deactivated';

  const willDemote =
    input.role === 'user';

  // Protect the last active admin
  if (
    isCurrentlyActiveAdmin &&
    (willDeactivate || willDemote)
  ) {
    const activeAdminCount = await User.countDocuments({
      role: 'admin',
      status: 'active',
    });

    if (activeAdminCount <= 1) {
      throw new AppError(
        400,
        'The last active admin cannot be deactivated or demoted'
      );
    }
  }

  if (input.status !== undefined) {
    user.status = input.status;
  }

  if (input.role !== undefined) {
    user.role = input.role;
  }

  await user.save();

  // Never return the password
  const updatedUser = await User.findById(userId)
    .select('-password')
    .lean();

  return updatedUser;
};

// Get all notes with pagination
const getAllNotes = async (
  page: number,
  limit: number
) => {
  const skip = (page - 1) * limit;

  const [notes, totalNotes] = await Promise.all([
    Note.find()
      .populate('userId', 'name email')
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Note.countDocuments(),
  ]);

  return {
    notes,
    pagination: {
      currentPage: page,
      limit,
      totalNotes,
      totalPages: Math.ceil(totalNotes / limit),
    },
  };
};

// Get all posts with pagination
const getAllPosts = async (
  page: number,
  limit: number
) => {
  const skip = (page - 1) * limit;

  const [posts, totalPosts] = await Promise.all([
    Post.find()
      .populate('userId', 'name email')
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Post.countDocuments(),
  ]);

  return {
    posts,
    pagination: {
      currentPage: page,
      limit,
      totalPosts,
      totalPages: Math.ceil(totalPosts / limit),
    },
  };
};

// Group active users by interests
// One User.aggregate() call only
const getUsersGroupedByInterests = async (
  page: number,
  limit: number
) => {
  const skip = (page - 1) * limit;

  const result = await User.aggregate([
    {
      $match: {
        status: 'active',
      },
    },

    {
      $unwind: '$interests',
    },

    {
      $group: {
        _id: '$interests',
        totalUsers: {
          $sum: 1,
        },
        users: {
          $push: {
            _id: '$_id',
            name: '$name',
            email: '$email',
          },
        },
      },
    },

    {
      $sort: {
        _id: 1,
      },
    },

    {
      $facet: {
        interests: [
          { $skip: skip },
          { $limit: limit },
          {
            $project: {
              _id: 0,
              interest: '$_id',
              totalUsers: 1,
              users: 1,
            },
          },
        ],

        totalCount: [
          { $count: 'total' },
        ],
      },
    },
  ]);

  const interests = result[0]?.interests ?? [];
  const totalGroups = result[0]?.totalCount[0]?.total ?? 0;

  return {
    interests,
    pagination: {
      currentPage: page,
      limit,
      totalGroups,
      totalPages: Math.ceil(totalGroups / limit),
    },
  };
};

export const AdminService = {
  getAllUsers,
  getUserById,
  updateUser,
  getAllNotes,
  getAllPosts,
  getUsersGroupedByInterests,
};