import api from './axios';

export const getComments = async (postId) => {
  const { data } = await api.get(`/posts/${postId}/comments`);
  return data.data.comments;
};

export const createComment = async (postId, text) => {
  const { data } = await api.post(`/posts/${postId}/comments`, { text });
  return data.data.comment;
};

export const deleteComment = async (commentId) => {
  await api.delete(`/comments/${commentId}`);
};

export const togglePinComment = async (commentId) => {
  const { data } = await api.patch(`/comments/${commentId}/pin`);
  return data.data.comment;
};

export const voteComment = async (commentId, direction) => {
  const { data } = await api.post(`/comments/${commentId}/vote`, { direction });
  return data.data;
};
