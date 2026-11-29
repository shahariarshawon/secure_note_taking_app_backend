import { Schema, model, Types } from 'mongoose';

export interface INote {
  userId: Types.ObjectId;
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

// Supports personal note filtering and descending ID pagination.
noteSchema.index(
  { userId: 1, _id: -1 },
  { name: 'note_user_id_desc' }
);

const Note = model<INote>('Note', noteSchema);

export default Note;