import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getPosts } from '../api/posts';
import PostCard from '../components/PostCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorAlert from '../components/ui/ErrorAlert';
import Button from '../components/ui/Button';

export default function MyPostsPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.id) return;

    getPosts({ author: user.id })
      .then(setPosts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <h1 className="text-3xl font-bold">yazılarım</h1>
        <Link to="/posts/new">
          <Button>yeni yazı</Button>
        </Link>
      </div>

      <ErrorAlert message={error} onClose={() => setError('')} />

      {loading ? (
        <LoadingSpinner text="yazılarınız yükleniyor..." />
      ) : posts.length === 0 ? (
        <div className="text-center py-16 border-4 border-brutal-black bg-brutal-white shadow-brutal">
          <p className="text-xl font-bold mb-2">henüz yazınız yok</p>
          <p className="text-gray-600 mb-6">ilk yazınızı paylaşarak başlayın!</p>
          <Link to="/posts/new">
            <Button>ilk yazını yaz</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
