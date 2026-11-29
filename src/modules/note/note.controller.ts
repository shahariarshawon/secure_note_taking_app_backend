import type {
  Request,
  Response,
} from 'express';

import { NoteService } from './note.service';

import type {
  CreateNoteInput,
  UpdateNoteInput,
} from './note.validation';

export const createNote = async (
  req: Request,
  res: Response
): Promise<void> => {
  const note = await NoteService.createNote(
    req.user!.id,
    req.body as CreateNoteInput
  );

  res.status(201).json({
    success: true,
    message: 'Note created successfully',
    data: {
      note,
    },
  });
};

export const getMyNotes = async (
  req: Request,
  res: Response
): Promise<void> => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const result = await NoteService.getMyNotes(
    req.user!.id,
    page,
    limit
  );

  res.status(200).json({
    success: true,
    message: 'Notes retrieved successfully',
    data: result,
  });
};

export const getNoteById = async (
  req: Request,
  res: Response
): Promise<void> => {
  const note = await NoteService.getNoteById(
    req.user!.id,
    String(req.params.id)
  );

  res.status(200).json({
    success: true,
    message: 'Note retrieved successfully',
    data: {
      note,
    },
  });
};

export const updateNote = async (
  req: Request,
  res: Response
): Promise<void> => {
  const note = await NoteService.updateNote(
    req.user!.id,
    String(req.params.id),
    req.body as UpdateNoteInput
  );

  res.status(200).json({
    success: true,
    message: 'Note updated successfully',
    data: {
      note,
    },
  });
};

export const deleteNote = async (
  req: Request,
  res: Response
): Promise<void> => {
  await NoteService.deleteNote(
    req.user!.id,
    String(req.params.id)
  );

  res.status(200).json({
    success: true,
    message: 'Note deleted successfully',
  });
};