import { Schema, model, Types } from 'mongoose';

export interface IPost {
  userId: Types.ObjectId;
  title: string;
  content: string;
}

const postSchema = new Schema<IPost>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000,
    },
  },
  {
    timestamps: true,
  }
);

// Supports user-specific post retrieval and lookup operations.
postSchema.index(
  { userId: 1, _id: -1 },
  { name: 'post_user_id_desc' }
);

const Post = model<IPost>('Post', postSchema);

export default Post;