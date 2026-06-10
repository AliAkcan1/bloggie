import api from './axios';

export const listUsers = async () => {
  const { data } = await api.get('/users');
  return data.data.users;
};

export const setBan = async (userId, banned) => {
  const { data } = await api.patch(`/users/${userId}/ban`, { banned });
  return data.data.user;
};

export const setMute = async (userId, duration) => {
  const { data } = await api.patch(`/users/${userId}/mute`, { duration });
  return data.data.user;
};
