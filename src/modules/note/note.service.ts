import mongoose from 'mongoose';

import Note from '../../models/note.model';

import { AppError } from '../../utils/AppError';

import type {
  CreateNoteInput,
  UpdateNoteInput,
} from './note.validation';

const createNote = async (
  userId: string,
  input: CreateNoteInput
) => {
  const note = await Note.create({
    userId,
    title: input.title,
    content: input.content,
  });

  return note;
};

const getMyNotes = async (
  userId: string,
  page: number,
  limit: number
) => {
  const skip = (page - 1) * limit;

  const [notes, totalNotes] = await Promise.all([
    Note.find({ userId })
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Note.countDocuments({ userId }),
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

const getNoteById = async (
  userId: string,
  noteId: string
) => {
  const note = await Note.findOne({
    _id: noteId,
    userId,
  });

  if (!note) {
    throw new AppError(404, 'Note not found');
  }

  return note;
};

const updateNote = async (
  userId: string,
  noteId: string,
  input: UpdateNoteInput
) => {
  const note = await Note.findOneAndUpdate(
    {
      _id: noteId,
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

  if (!note) {
    throw new AppError(404, 'Note not found');
  }

  return note;
};

const deleteNote = async (
  userId: string,
  noteId: string
) => {
  const note = await Note.findOneAndDelete({
    _id: noteId,
    userId,
  });

  if (!note) {
    throw new AppError(404, 'Note not found');
  }
};

export const NoteService = {
  createNote,
  getMyNotes,
  getNoteById,
  updateNote,
  deleteNote,
};