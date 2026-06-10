import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import PostForm from '../components/PostForm';
import { getPost, updatePost } from '../api/posts';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorAlert from '../components/ui/ErrorAlert';

export default function EditPostPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getPost(id)
      .then(setPost)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner text="yazı yükleniyor..." />;

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <ErrorAlert message={error} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <PostForm
        initialData={post}
        onSubmit={(data) => updatePost(id, data)}
        submitLabel="güncelle"
      />
    </div>
  );
}
