import { useState, useEffect, useCallback } from 'react';
import { getPosts, getCategories } from '../api/posts';
import PostCard from '../components/PostCard';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { CloseIcon } from '../components/icons/Icons';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorAlert from '../components/ui/ErrorAlert';
import NoUppercaseTag from '../components/NoUppercaseTag';

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (debouncedSearch) params.search = debouncedSearch;
      if (selectedCategory) params.category = selectedCategory;
      const data = await getPosts(params);
      setPosts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, selectedCategory]);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  return (
    <div>
      <header className="relative text-brutal-yellow border-b-4 border-brutal-orange py-12 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-brutal-black" aria-hidden="true" />
        <div
          className="absolute -top-24 -left-16 w-80 h-80 rounded-full bg-brutal-pink blur-3xl opacity-70"
          aria-hidden="true"
        />
        <div
          className="absolute top-0 right-0 w-96 h-96 rounded-full bg-brutal-blue blur-3xl opacity-60"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-32 left-1/4 w-72 h-72 rounded-full bg-brutal-orange blur-3xl opacity-55"
          aria-hidden="true"
        />
        <div
          className="absolute top-1/2 right-1/3 w-48 h-48 rounded-full bg-brutal-green blur-2xl opacity-40"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-brutal-black/75 backdrop-blur-md"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              'linear-gradient(#FFE500 1px, transparent 1px), linear-gradient(90deg, #FFE500 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute top-0 right-0 w-32 h-full bg-brutal-yellow opacity-25 skew-x-12 translate-x-8 border-l-4 border-brutal-black"
          aria-hidden="true"
        />
        <div className="max-w-6xl mx-auto relative z-10">
          <NoUppercaseTag className="mb-4" />
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3 drop-shadow-[2px_2px_0_#FF6B2B]">
            bloggie blog
          </h1>
          <p className="text-lg font-medium opacity-90 max-w-xl">
            yazıları oku, beğen ve yorum yap.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col gap-4">
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <Input
                id="search"
                placeholder="yazılarda ara..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button
              variant="ghost"
              className="shrink-0 mb-0 p-3"
              disabled={!search}
              onClick={() => setSearch('')}
              aria-label="İptal"
              title="İptal"
            >
              <CloseIcon />
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-4 py-2 font-bold text-sm border-4 border-brutal-black transition-all cursor-pointer ${
                selectedCategory === ''
                  ? 'bg-brutal-black text-brutal-yellow shadow-brutal'
                  : 'bg-brutal-white text-brutal-black shadow-brutal-sm hover:shadow-brutal hover:bg-brutal-yellow'
              }`}
            >
              tümü
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 font-bold text-sm border-4 border-brutal-black transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-brutal-black text-brutal-yellow shadow-brutal'
                    : 'bg-brutal-white shadow-brutal-sm hover:shadow-brutal'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <ErrorAlert message={error} onClose={() => setError('')} />

        {loading ? (
          <LoadingSpinner text="yazılar yükleniyor..." />
        ) : posts.length === 0 ? (
          <div className="text-center py-16 border-4 border-brutal-black bg-brutal-white shadow-brutal">
            <p className="text-xl font-bold">henüz yazı bulunamadı</p>
            <p className="mt-2 text-gray-600">
              {search || selectedCategory
                ? 'farklı bir arama veya kategori deneyin.'
                : 'henüz paylaşılmış bir yazı yok.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
