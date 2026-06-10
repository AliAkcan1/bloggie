const Like = require('../models/Like');

const enrichPostsWithLikes = async (posts, userId) => {
  const postIds = posts.map((p) => p._id);
  const likeCounts = await Like.aggregate([
    { $match: { post: { $in: postIds } } },
    { $group: { _id: '$post', count: { $sum: 1 } } },
  ]);

  const countMap = Object.fromEntries(
    likeCounts.map((l) => [l._id.toString(), l.count])
  );

  let userLikes = [];
  if (userId) {
    userLikes = await Like.find({ post: { $in: postIds }, user: userId }).select(
      'post'
    );
  }

  const likedSet = new Set(userLikes.map((l) => l.post.toString()));

  return posts.map((post) => {
    const obj = post.toObject ? post.toObject() : { ...post };
    obj.likeCount = countMap[post._id.toString()] || 0;
    obj.isLiked = likedSet.has(post._id.toString());
    return obj;
  });
};

const enrichPostWithLikes = async (post, userId) => {
  const [enriched] = await enrichPostsWithLikes([post], userId);
  return enriched;
};

module.exports = { enrichPostsWithLikes, enrichPostWithLikes };
