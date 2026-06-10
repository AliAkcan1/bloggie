import { Link } from 'react-router-dom';

export default function ProfileAvatar({ user, size = 'md', className = '' }) {
  const name = user?.displayName || user?.username || '?';
  const sizeClass =
    size === 'sm' ? 'w-9 h-9 text-sm border-2' : 'w-10 h-10 text-sm border-2';
  const label = `${name} profili`;

  const inner = user?.profilePhoto ? (
    <img
      src={user.profilePhoto}
      alt={label}
      className={`${sizeClass} rounded-full border-brutal-black object-cover`}
    />
  ) : (
    <div
      className={`${sizeClass} rounded-full border-brutal-black bg-brutal-yellow text-brutal-black font-bold flex items-center justify-center`}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );

  return (
    <Link
      to="/profile"
      title="profilim"
      aria-label={label}
      className={`inline-flex shrink-0 rounded-full transition-transform hover:scale-105 hover:shadow-brutal-sm ${className}`}
    >
      {inner}
    </Link>
  );
}
