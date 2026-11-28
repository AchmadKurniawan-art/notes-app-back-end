import NoteRepositories from './services/notes/repositories/note-repositories.js';
import AuthorizationError from './exceptions/authorization-error.js';

export const getAllNotes = async (req, res) => {
  const notes = await NoteRepositories.getNotes(req.user.id);

  return res.status(200).json({
    status: 'success',
    data: {
      notes,
    },
  });
};

export const updateNoteById = async (req, res, next) => {
  const { id } = req.params;
  const { title, tags, body } = req.body;
  const ownedNote = await NoteRepositories.verifyNoteAccess(id, req.user.id);

  if (!ownedNote) {
    return next(new AuthorizationError('Anda tidak berhak mengakses resource ini'));
  }

  const note = await NoteRepositories.editNote({
    id,
    title,
    body,
    tags,
  });

  if (!note) {
    return res.status(404).json({
      status: 'fail',
      message: 'Catatan tidak ditemukan',
    });
  }

  return res.status(200).json({
    status: 'success',
    message: 'Catatan berhasil diperbarui',
  });
};

export const deleteNoteById = async (req, res, next) => {
  const ownedNote = await NoteRepositories.verifyNoteOwner(req.params.id, req.user.id);

  if (!ownedNote) {
    return next(new AuthorizationError('Anda tidak berhak mengakses resource ini'));
  }

  const deletedNoteId = await NoteRepositories.deleteNote(req.params.id);

  if (!deletedNoteId) {
    return res.status(404).json({
      status: 'fail',
      message: 'Catatan tidak ditemukan',
    });
  }

  return res.status(200).json({
    status: 'success',
    message: 'Catatan berhasil dihapus',
  });
};

export const getNoteById = async (req, res, next) => {
  const { id } = req.params;
  const ownedNote = await NoteRepositories.verifyNoteAccess(id, req.user.id);

  if (!ownedNote) {
    return next(new AuthorizationError('Anda tidak berhak mengakses resource ini'));
  }

  const note = await NoteRepositories.getNoteById(id);
  if (!note) {
    return res.status(404).json({
      status: 'fail',
      message: 'Catatan tidak ditemukan',
    });
  }

  return res.status(200).json({
    status: 'success',
    data: { note },
  });
};

export const createNote = async (req, res) => {
  const { title = 'untitled', tags, body } = req.body;
  const note = await NoteRepositories.createNote({
    title,
    tags,
    body,
    owner: req.user.id,
  });

  if (!note) {
    return res.status(500).json({
      status: 'fail',
      message: 'Catatan gagal ditambahkan',
    });
  }

  return res.status(201).json({
    status: 'success',
    message: 'Catatan berhasil ditambahkan',
    data: { noteId: note.id },
  });
};
