import { Pool } from 'pg';
import { nanoid } from 'nanoid';
import CollaborationRepositories from '../../collaborations/repositories/collaboration-repositories.js';

class NoteRepositories {
  constructor(collaborationRepositories = CollaborationRepositories) {
    this.pool = new Pool();
    this.collaborationRepositories = collaborationRepositories;
  }

  async getNotes(owner) {
    const result = await this.pool.query({
      text: 'SELECT DISTINCT notes.* FROM notes LEFT JOIN collaborations ON notes.id = collaborations.note_id WHERE notes.owner = $1 OR collaborations.user_id = $1',
      values: [owner],
    });
    return result.rows;
  }

  async verifyNoteOwner(id, owner) {
    const result = await this.pool.query({
      text: 'SELECT * FROM notes WHERE id = $1',
      values: [id],
    });

    if (!result.rows.length) {
      return null;
    }

    const note = result.rows[0];
    if (note.owner !== owner) {
      return null;
    }

    return note;
  }

  async verifyNoteAccess(noteId, userId) {
    const ownerResult = await this.verifyNoteOwner(noteId, userId);

    if (ownerResult) {
      return ownerResult;
    }

    return this.collaborationRepositories.verifyCollaborator(noteId, userId);
  }

  async getNoteById(id) {
    const query = {
      text: 'SELECT notes.*, users.username FROM notes LEFT JOIN users ON users.id = notes.owner WHERE notes.id = $1',
      values: [id],
    };
    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async editNote({ id, title, body, tags }) {
    const updatedAt = new Date().toISOString();
    const query = {
      text: 'UPDATE notes SET title = $1, body = $2, tags = $3, updated_at = $4 WHERE id = $5 RETURNING id',
      values: [title, body, tags, updatedAt, id],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async deleteNote(id) {
    const query = {
      text: 'DELETE FROM notes WHERE id = $1 RETURNING id',
      values: [id],
    };

    const result = await this.pool.query(query);
    return result.rows[0]?.id;
  }

  async createNote({ title, body, tags, owner }) {
    const id = nanoid(16);
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;
    const query = {
      text: 'INSERT INTO notes(id, title, body, tags, created_at, updated_at, owner) VALUES($1, $2, $3, $4, $5, $6, $7) RETURNING id, title, body, tags, created_at, updated_at',
      values: [id, title, body, tags, createdAt, updatedAt, owner],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }
}

export default new NoteRepositories();
