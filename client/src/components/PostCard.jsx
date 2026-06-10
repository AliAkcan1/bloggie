import { Link } from 'react-router-dom';
import Card from './ui/Card';
import { toLowercaseText } from '../utils/text';

const CATEGORY_COLORS = {
  Teknoloji: 'bg-brutal-blue text-white',
  Yaşam: 'bg-brutal-green text-white',
  Seyahat: 'bg-brutal-orange text-white',
  Eğitim: 'bg-brutal-pink text-brutal-black',
  Diğer: 'bg-brutal-yellow text-brutal-black',
};

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function PostCard({ post }) {
  const excerpt =
    post.content.length > 150
      ? post.content.slice(0, 150) + '...'
      : post.content;

  const categoryClass = CATEGORY_COLORS[post.category] || CATEGORY_COLORS.Diğer;

  return (
    <Card className="bg-brutal-cream hover:shadow-brutal-lg hover:-translate-x-1 hover:-translate-y-1 transition-all border-brutal-black">
      {post.imageUrl && (
        <img
          src={post.imageUrl}
          alt={post.title}
          className="w-full h-48 object-cover border-4 border-brutal-black mb-4 -mx-6 -mt-6 max-w-[calc(100%+3rem)]"
        />
      )}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className={`inline-block border-2 border-brutal-black px-2 py-0.5 text-xs font-bold ${categoryClass}`}>
          {toLowercaseText(post.category)}
        </span>
        <span className="text-sm font-medium text-gray-600">
          {formatDate(post.createdAt)}
        </span>
        {post.likeCount > 0 && (
          <span className="text-sm font-bold text-brutal-green">
            {post.likeCount} beğeni
          </span>
        )}
      </div>
      <h2 className="text-xl font-bold mb-2 leading-tight">
        <Link to={`/posts/${post._id}`} className="hover:text-brutal-blue transition-colors">
          {post.title}
        </Link>
      </h2>
      <p className="text-gray-700 mb-4 leading-relaxed">{excerpt}</p>
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">
          {post.author?.displayName || post.author?.username || 'anonim'}
        </span>
        <Link
          to={`/posts/${post._id}`}
          className="font-bold text-sm text-brutal-blue hover:underline"
        >
          devamını oku →
        </Link>
      </div>
    </Card>
  );
}
