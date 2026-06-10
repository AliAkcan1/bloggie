const User = require('../models/User');

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const username = process.env.ADMIN_USERNAME || 'admin';

  if (!email || !password) {
    console.log('Admin seed atlandı: ADMIN_EMAIL veya ADMIN_PASSWORD tanımlı değil');
    return;
  }

  try {
    let admin = await User.findOne({ email });

    if (!admin) {
      admin = await User.create({
        username,
        email,
        password,
        role: 'admin',
        displayName: 'Admin',
      });
      console.log(`Admin kullanıcı oluşturuldu: ${email}`);
      return;
    }

    if (admin.role !== 'admin') {
      admin.role = 'admin';
      await admin.save();
      console.log(`Mevcut kullanıcı admin yapıldı: ${email}`);
    }
  } catch (error) {
    console.error(`Admin seed hatası: ${error.message}`);
  }
};

module.exports = seedAdmin;
