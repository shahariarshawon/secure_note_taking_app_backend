import mongoose from 'mongoose';

import Post from '../../models/post.model';
import { AppError } from '../../utils/AppError';

import type {
  CreatePostInput,
  UpdatePostInput,
} from './post.validation';

// Create a post
const createPost = async (
  userId: string,
  input: CreatePostInput
) => {
  const post = await Post.create({
    userId,
    title: input.title,
    content: input.content,
  });

  return post;
};

// Get all public posts with pagination
const getAllPosts = async (
  page: number,
  limit: number
) => {
  const skip = (page - 1) * limit;

  const [posts, totalPosts] = await Promise.all([
    Post.find()
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'name')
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

// Get one public post
const getPostById = async (postId: string) => {
  const post = await Post.findById(postId)
    .populate('userId', 'name');

  if (!post) {
    throw new AppError(404, 'Post not found');
  }

  return post;
};

// Get posts belonging to a particular user
// Uses one aggregation pipeline with $lookup
const getPostsByUser = async (
  userId: string,
  page: number,
  limit: number
) => {
  const skip = (page - 1) * limit;

  const result = await Post.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
      },
    },

    {
      $sort: {
        _id: -1,
      },
    },

    {
      $lookup: {
        from: 'users',
        localField: 'userId',
        foreignField: '_id',
        as: 'author',
      },
    },

    {
      $unwind: '$author',
    },

    {
      $project: {
        title: 1,
        content: 1,
        createdAt: 1,
        updatedAt: 1,
        userId: 1,
        author: {
          _id: '$author._id',
          name: '$author.name',
        },
      },
    },

    {
      $facet: {
        posts: [
          { $skip: skip },
          { $limit: limit },
        ],

        totalCount: [
          { $count: 'total' },
        ],
      },
    },
  ]);

  const posts = result[0]?.posts ?? [];
  const totalPosts = result[0]?.totalCount[0]?.total ?? 0;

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

// Update only the owner's post
const updatePost = async (
  userId: string,
  postId: string,
  input: UpdatePostInput
) => {
  const post = await Post.findOneAndUpdate(
    {
      _id: postId,
      userId,
    },
    {
      $set: input,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!post) {
    throw new AppError(404, 'Post not found');
  }

  return post;
};

// Delete only the owner's post
const deletePost = async (
  userId: string,
  postId: string
) => {
  const post = await Post.findOneAndDelete({
    _id: postId,
    userId,
  });

  if (!post) {
    throw new AppError(404, 'Post not found');
  }
};

export const PostService = {
  createPost,
  getAllPosts,
  getPostById,
  getPostsByUser,
  updatePost,
  deletePost,
};