import api from './axios';

export const getPosts = async (params = {}) => {
  const { data } = await api.get('/posts', { params });
  return data.data.posts;
};

export const getPost = async (id) => {
  const { data } = await api.get(`/posts/${id}`);
  return data.data.post;
};

export const createPost = async (postData) => {
  const { data } = await api.post('/posts', postData);
  return data.data.post;
};

export const updatePost = async (id, postData) => {
  const { data } = await api.put(`/posts/${id}`, postData);
  return data.data.post;
};

export const deletePost = async (id) => {
  await api.delete(`/posts/${id}`);
};

export const getCategories = async () => {
  const { data } = await api.get('/posts/categories');
  return data.data.categories;
};
