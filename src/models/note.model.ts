import mongoose, { Schema } from 'mongoose';

export interface INote {
  userId: mongoose.Types.ObjectId;
  title: string;
  content: string;
}

const noteSchema = new Schema<INote>(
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

// Helps retrieve a user's notes in descending order.
noteSchema.index(
  { userId: 1, _id: -1 },
  { name: 'note_user_id_desc' }
);

const Note = mongoose.model<INote>('Note', noteSchema);

export default Note;