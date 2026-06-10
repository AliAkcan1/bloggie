require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./db');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');
const { toLowercaseText } = require('../utils/textUtils');

const migrateLowercase = async () => {
  const posts = await Post.find();
  let postCount = 0;
  for (const post of posts) {
    post.title = toLowercaseText(post.title);
    post.content = toLowercaseText(post.content);
    await post.save();
    postCount++;
  }

  const comments = await Comment.find();
  let commentCount = 0;
  for (const comment of comments) {
    comment.text = toLowercaseText(comment.text);
    await comment.save();
    commentCount++;
  }

  const users = await User.find();
  let userCount = 0;
  for (const user of users) {
    user.username = toLowercaseText(user.username);
    if (user.displayName) user.displayName = toLowercaseText(user.displayName);
    if (user.bio) user.bio = toLowercaseText(user.bio);
    await user.save();
    userCount++;
  }

  console.log(
    `Migration tamamlandı: ${postCount} yazı, ${commentCount} yorum, ${userCount} kullanıcı`
  );
};

if (require.main === module) {
  connectDB()
    .then(migrateLowercase)
    .then(() => mongoose.connection.close())
    .catch((err) => {
      console.error('Migration hatası:', err.message);
      process.exit(1);
    });
}

module.exports = migrateLowercase;
