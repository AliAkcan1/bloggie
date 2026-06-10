import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCategories } from '../api/posts';
import { uploadImage } from '../api/upload';
import Input from './ui/Input';
import Button from './ui/Button';
import Card from './ui/Card';
import ErrorAlert from './ui/ErrorAlert';
import { toLowercaseText } from '../utils/text';

export default function PostForm({ initialData = null, onSubmit, submitLabel = 'yayınla' }) {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [title, setTitle] = useState(initialData?.title || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [category, setCategory] = useState(initialData?.category || '');
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || '');
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories(['Teknoloji', 'Yaşam', 'Seyahat', 'Eğitim', 'Diğer']));
  }, []);

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const url = await uploadImage(file);
      setImageUrl(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await onSubmit({ title, content, category, imageUrl });
      navigate(initialData ? `/posts/${initialData._id}` : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isOwner =
    initialData &&
    user &&
    (initialData.author?.id === user.id ||
      initialData.author?._id === user.id ||
      initialData.author?._id === user._id);

  if (initialData && !isAdmin && !isOwner) {
    return <ErrorAlert message="bu yazıyı düzenleme yetkiniz yok." />;
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">
        {initialData ? 'yazıyı düzenle' : 'yeni yazı'}
      </h1>

      <ErrorAlert message={error} onClose={() => setError('')} />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input
          id="title"
          label="başlık"
          value={title}
          onChange={(e) => setTitle(toLowercaseText(e.target.value, { trim: false }))}
          placeholder="yazı başlığını girin"
          required
        />

        <div className="flex flex-col gap-2">
          <label htmlFor="category" className="font-bold text-sm tracking-wide">
            kategori
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            className="w-full px-4 py-3 bg-brutal-white border-4 border-brutal-black shadow-brutal-sm font-medium outline-none focus:shadow-brutal transition-all cursor-pointer"
          >
            <option value="">kategori seçin</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="content" className="font-bold text-sm tracking-wide">
            içerik
          </label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(toLowercaseText(e.target.value, { trim: false }))}
            placeholder="yazınızı buraya yazın..."
            required
            rows={10}
            className="w-full px-4 py-3 bg-brutal-white border-4 border-brutal-black shadow-brutal-sm font-medium outline-none focus:shadow-brutal focus:-translate-x-0.5 focus:-translate-y-0.5 transition-all resize-y"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="image" className="font-bold text-sm tracking-wide">
            kapak görseli (opsiyonel)
          </label>
          <input
            id="image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full px-4 py-3 bg-brutal-white border-4 border-brutal-black shadow-brutal-sm font-medium cursor-pointer"
          />
          {uploading && (
            <p className="text-sm font-semibold">görsel yükleniyor...</p>
          )}
          {imageUrl && (
            <img
              src={imageUrl}
              alt="Önizleme"
              className="w-full max-h-48 object-cover border-4 border-brutal-black mt-2"
            />
          )}
        </div>

        <div className="flex gap-3 flex-wrap">
          <Button type="submit" disabled={loading || uploading}>
            {loading ? 'kaydediliyor...' : submitLabel}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            iptal
          </Button>
        </div>
      </form>
    </Card>
  );
}
