import { useState } from 'react';
import { toggleLike } from '../api/likes';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { isInteractionBlocked, formatMuteMessage } from '../utils/moderation';
import { HeartIcon } from './icons/Icons';

export default function LikeButton({ postId, initialLiked, initialCount, onUpdate, compact = false }) {
  const { user } = useAuth();
  const { notify } = useNotification();
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);
  const [animating, setAnimating] = useState(false);

  const blocked = isInteractionBlocked(user);

  const handleBlocked = () => {
    notify({ message: formatMuteMessage(user.mutedUntil), type: 'warning' });
  };

  const handleToggle = async () => {
    if (blocked) {
      handleBlocked();
      return;
    }

    setLoading(true);
    setAnimating(true);
    try {
      const result = await toggleLike(postId);
      setIsLiked(result.isLiked);
      setLikeCount(result.likeCount);
      onUpdate?.(result);
    } catch (err) {
      if (err.code === 'USER_MUTED') {
        notify({
          message: formatMuteMessage(err.mutedUntil || user?.mutedUntil),
          type: 'warning',
        });
      }
    } finally {
      setLoading(false);
      setTimeout(() => setAnimating(false), 400);
    }
  };

  const btnSize = compact ? 'w-9 h-9 border-2' : 'w-12 h-12 border-4';
  const iconSize = compact ? 'w-4 h-4' : 'w-6 h-6';
  const countSize = compact ? 'text-sm' : 'text-lg';

  return (
    <div className={`flex items-center gap-2 ${compact ? '' : 'gap-3'}`}>
      <button
        type="button"
        onClick={handleToggle}
        aria-disabled={blocked || loading}
        aria-label={isLiked ? 'Beğeniyi kaldır' : 'Beğen'}
        title={blocked ? formatMuteMessage(user.mutedUntil) : undefined}
        className={`group inline-flex items-center justify-center ${btnSize} border-brutal-black shadow-brutal-sm transition-all cursor-pointer hover:shadow-brutal hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 ${
          blocked || loading ? 'opacity-50 cursor-not-allowed' : ''
        } ${
          isLiked
            ? 'bg-brutal-green text-brutal-black'
            : 'bg-brutal-white text-brutal-black'
        } ${animating ? 'scale-110' : 'scale-100'}`}
      >
        <HeartIcon
          filled={isLiked}
          className={`${iconSize} ${isLiked ? 'text-brutal-black' : 'text-brutal-pink'} ${
            animating ? 'animate-[pulse_0.4s_ease-in-out]' : ''
          } group-hover:scale-110 transition-transform`}
        />
      </button>
      <span className={`font-bold tabular-nums ${countSize}`}>
        {likeCount}
      </span>
    </div>
  );
}
