# Bloggie — Full Stack Blog Platformu

Modern web teknolojileri ile geliştirilmiş, neobrutalist tasarıma sahip full stack blog platformu.

**Yıl:** 2025-2026

## Özellikler

- Giriş zorunlu ana ekran (JWT oturum yönetimi)
- Admin/user rol ayrımı — yalnızca admin yazı paylaşabilir
- Kullanıcı profilleri (görünen ad, foto, bio, yaş, cinsiyet)
- Like ve yorum sistemi (admin hariç tüm kullanıcılar)
- Arama ve kategori filtreleme
- Cloudinary ile görsel yükleme
- Neobrutalist çok katmanlı tasarım (sarı, siyah, turuncu, mavi, yeşil)

## Rol Tablosu

| Yetki | Admin | Kullanıcı |
|-------|-------|-----------|
| Giriş / kayıt | Evet | Evet |
| Yazı okuma | Evet | Evet |
| Yazı oluşturma | Evet | Hayır |
| Yazı düzenleme/silme | Tüm yazılar | Hayır |
| Like atma | Hayır | Evet |
| Yorum yapma | Hayır | Evet |
| Profil düzenleme | Evet | Evet |

## Teknoloji Yığını

| Katman | Teknolojiler |
|--------|-------------|
| Backend | Node.js, Express, Mongoose, MongoDB Atlas, Docker |
| Frontend | React, Vite, Tailwind CSS, React Router, Context API |
| Auth | bcryptjs, jsonwebtoken |
| Medya | Cloudinary, Multer |

## Proje Yapısı

```
bloggie/
├── server/           # REST API
├── client/           # React arayüzü
├── docker-compose.yml
└── README.md
```

## Gereksinimler

- Node.js 18+
- Docker Desktop (backend için önerilen)
- MongoDB Atlas hesabı
- Cloudinary hesabı (ücretsiz tier yeterli)

## Kurulum

### 1. Backend (Docker — Önerilen)

macOS'ta port **5000** AirPlay Receiver tarafından kullanıldığından backend Docker ile **5001** portunda çalışır.

```bash
cd server
cp .env.example .env
```

`.env` dosyasını doldurun:

```env
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=...
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@bloggie.com
ADMIN_PASSWORD=guclu-admin-sifresi
ADMIN_USERNAME=admin
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CLIENT_URL=http://localhost:5173
```

Proje kökünden container'ı başlatın:

```bash
docker compose up --build
```

API: `http://localhost:5001`

Sunucu ilk çalıştığında `ADMIN_EMAIL` / `ADMIN_PASSWORD` ile admin hesabı otomatik oluşturulur.

Sağlık kontrolü:

```bash
curl http://localhost:5001/api/health
```

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Uygulama: `http://localhost:5173`

Giriş yapmadan ana sayfa görünmez — `/login` veya `/register` ile başlayın.

## API Uç Noktaları

### Public

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/api/health` | Sağlık kontrolü |
| POST | `/api/auth/register` | Kayıt |
| POST | `/api/auth/login` | Giriş |

### JWT Gerekli

| Method | Endpoint | Yetki | Açıklama |
|--------|----------|-------|----------|
| GET | `/api/auth/me` | — | Oturumdaki kullanıcı |
| GET | `/api/users/me` | — | Profil |
| PUT | `/api/users/me` | — | Profil güncelle |
| GET | `/api/users/:id` | — | Kullanıcı profili |
| GET | `/api/posts` | — | Liste (`?search=&category=&author=`) |
| GET | `/api/posts/categories` | — | Kategoriler |
| GET | `/api/posts/:id` | — | Tekil yazı (+ likeCount, isLiked) |
| POST | `/api/posts` | Admin | Yeni yazı |
| PUT | `/api/posts/:id` | Admin/owner | Güncelle |
| DELETE | `/api/posts/:id` | Admin/owner | Sil |
| POST | `/api/posts/:id/like` | User (not admin) | Like toggle |
| GET | `/api/posts/:id/comments` | — | Yorum listesi |
| POST | `/api/posts/:id/comments` | User (not admin) | Yorum ekle |
| DELETE | `/api/comments/:id` | Yorum sahibi/admin | Yorum sil |
| POST | `/api/upload` | — | Görsel yükle |

## Kategoriler

`Teknoloji`, `Yaşam`, `Seyahat`, `Eğitim`, `Diğer`

## Manuel Güvenlik Test Checklist

- [ ] Giriş yapmadan `/` → `/login` yönlendirmesi
- [ ] Kayıt ol — geçerli bilgilerle token alınır
- [ ] Admin seed ile admin hesabı oluşur
- [ ] Normal kullanıcı POST `/api/posts` → 403
- [ ] Admin POST `/api/posts` → 201
- [ ] Normal kullanıcı like/yorum yapabilir
- [ ] Admin like/yorum → 403
- [ ] Profil güncelleme kalıcı
- [ ] Token olmadan GET `/api/posts` → 401
- [ ] Geçersiz token → 401
- [ ] Şifre API yanıtlarında asla görünmez

## Lisans

Bu proje eğitim amaçlı geliştirilmiştir.
