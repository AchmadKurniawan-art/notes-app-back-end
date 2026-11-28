import { Pool } from 'pg';
import { nanoid } from 'nanoid';
import bcrypt from 'bcrypt';

class UserRepositories {
  constructor() {
    this.pool = new Pool();
  }

  async verifyNewUsername(username) {
    const result = await this.pool.query({
      text: 'SELECT id FROM users WHERE username = $1',
      values: [username],
    });

    return result.rowCount > 0;
  }

  async verifyUserCredential(username, password) {
    const result = await this.pool.query({
      text: 'SELECT id, password FROM users WHERE username = $1',
      values: [username],
    });

    if (!result.rows.length) {
      return null;
    }

    const { id, password: hashedPassword } = result.rows[0];
    const isPasswordMatch = await bcrypt.compare(password, hashedPassword);

    if (!isPasswordMatch) {
      return null;
    }

    return id;
  }

  async createUser({ username, password, fullname }) {
    const id = nanoid(16);
    const hashedPassword = await bcrypt.hash(password, 10);
    const createdAt = new Date().toISOString();
    const result = await this.pool.query({
      text: 'INSERT INTO users (id, username, password, fullname, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (username) DO NOTHING RETURNING id',
      values: [id, username, hashedPassword, fullname, createdAt, createdAt],
    });

    return result.rows[0] || null;
  }

  async getUserById(id) {
    const result = await this.pool.query({
      text: 'SELECT id, username, fullname, created_at, updated_at FROM users WHERE id = $1',
      values: [id],
    });

    return result.rows[0] || null;
  }

  async getUsersByUsername(username) {
    const result = await this.pool.query({
      text: 'SELECT id, username, fullname FROM users WHERE username LIKE $1',
      values: [`%${username}%`],
    });

    return result.rows;
  }
}

export default new UserRepositories();