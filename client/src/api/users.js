import api from './axios';

export const getMe = async () => {
  const { data } = await api.get('/users/me');
  return data.data.user;
};

export const updateProfile = async (profileData) => {
  const { data } = await api.put('/users/me', profileData);
  return data.data.user;
};

export const getUserById = async (id) => {
  const { data } = await api.get(`/users/${id}`);
  return data.data.user;
};
