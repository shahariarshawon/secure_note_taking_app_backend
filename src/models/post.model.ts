import mongoose, { Schema } from 'mongoose';

export interface IPost {
  userId: mongoose.Types.ObjectId;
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
      minlength: 1,
      maxlength: 150,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 10000,
    },
  },
  {
    timestamps: true,
  }
);

postSchema.index(
  { userId: 1, _id: -1 },
  { name: 'post_user_id_desc' }
);

const Post = mongoose.model<IPost>('Post', postSchema);

export default Post;