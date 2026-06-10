import PostForm from '../components/PostForm';
import { createPost } from '../api/posts';

export default function CreatePostPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <PostForm onSubmit={createPost} submitLabel="yayınla" />
    </div>
  );
}
