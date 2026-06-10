import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getPost, deletePost } from '../api/posts';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorAlert from '../components/ui/ErrorAlert';
import LikeButton from '../components/LikeButton';
import CommentSection from '../components/CommentSection';
import { toLowercaseText } from '../utils/text';

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function PostDetailPage() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getPost(id)
      .then(setPost)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const canManage =
    post &&
    user &&
    (isAdmin ||
      post.author?._id === user.id ||
      post.author?._id === user._id);

  const handleDelete = async () => {
    if (!window.confirm('Bu yazıyı silmek istediğinize emin misiniz?')) return;

    setDeleting(true);
    try {
      await deletePost(id);
      navigate('/');
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  const handleLikeUpdate = (result) => {
    setPost((prev) =>
      prev ? { ...prev, isLiked: result.isLiked, likeCount: result.likeCount } : prev
    );
  };

  if (loading) return <LoadingSpinner text="yazı yükleniyor..." />;

  if (error && !post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <ErrorAlert message={error} />
        <Link to="/" className="font-bold underline">
          ← ana sayfaya dön
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to="/" className="inline-block font-bold text-sm mb-6 text-brutal-blue hover:underline">
        ← geri
      </Link>

      <ErrorAlert message={error} onClose={() => setError('')} />

      <Card className="bg-brutal-white relative pb-14">
        {post.imageUrl && (
          <img
            src={post.imageUrl}
            alt={post.title}
            className="w-full max-h-96 object-cover border-4 border-brutal-black mb-6 -mx-6 -mt-6 max-w-[calc(100%+3rem)]"
          />
        )}

        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <span className="inline-block bg-brutal-orange text-white border-2 border-brutal-black px-3 py-1 text-xs font-bold">
            {toLowercaseText(post.category)}
          </span>
          <span className="text-sm font-medium text-gray-600">
            {formatDate(post.createdAt)}
          </span>
          <span className="text-sm font-semibold">
            {post.author?.displayName || post.author?.username}
          </span>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold mb-6 leading-tight">
          {post.title}
        </h1>

        <div className="prose max-w-none leading-relaxed whitespace-pre-wrap text-gray-800">
          {post.content}
        </div>

        {!isAdmin && (
          <div className="absolute bottom-4 right-4">
            <LikeButton
              postId={id}
              initialLiked={post.isLiked}
              initialCount={post.likeCount || 0}
              onUpdate={handleLikeUpdate}
              compact
            />
          </div>
        )}

        {canManage && (
          <div className="flex gap-3 mt-8 pt-6 border-t-4 border-brutal-black flex-wrap">
            <Link to={`/posts/${id}/edit`}>
              <Button variant="primary">düzenle</Button>
            </Link>
            <Button variant="danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'siliniyor...' : 'sil'}
            </Button>
          </div>
        )}
      </Card>

      <CommentSection postId={id} />
    </div>
  );
}
