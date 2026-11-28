import UserRepositories from '../repositories/user-repositories.js';

export const createUser = async (req, res) => {
  const { username, password, fullname } = req.validated;
  const isUsernameExist = await UserRepositories.verifyNewUsername(username);

  if (isUsernameExist) {
    return res.status(400).json({
      status: 'failed',
      message: 'Gagal menambahkan user. Username sudah digunakan.',
    });
  }

  const user = await UserRepositories.createUser({ username, password, fullname });

  if (!user) {
    return res.status(400).json({
      status: 'failed',
      message: 'Gagal menambahkan user. Username sudah digunakan.',
    });
  }

  return res.status(201).json({
    status: 'success',
    message: 'User berhasil ditambahkan',
    data: user,
  });
};

export const getUserById = async (req, res) => {
  const user = await UserRepositories.getUserById(req.params.id);

  if (!user) {
    return res.status(404).json({
      status: 'failed',
      message: 'User tidak ditemukan',
    });
  }

  return res.status(200).json({
    status: 'success',
    message: 'User berhasil ditampilkan',
    data: user,
  });
};

export const getUsersByUsername = async (req, res) => {
  const users = await UserRepositories.getUsersByUsername(req.query.username);

  if (users.length === 0) {
    return res.status(404).json({
      status: 'failed',
      message: 'User tidak ditemukan',
    });
  }

  return res.status(200).json({
    status: 'success',
    message: 'User berhasil ditampilkan',
    data: { users },
  });
};