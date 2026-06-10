import { useState, useEffect, useCallback } from 'react';
import {
  getComments,
  createComment,
  deleteComment,
  togglePinComment,
  voteComment,
} from '../api/comments';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { isInteractionBlocked, formatMuteMessage } from '../utils/moderation';
import { toLowercaseText } from '../utils/text';
import Card from './ui/Card';
import Button from './ui/Button';
import LoadingSpinner from './ui/LoadingSpinner';
import ErrorAlert from './ui/ErrorAlert';
import { PinIcon, UpvoteIcon, DownvoteIcon, TrashIcon } from './icons/Icons';

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function Avatar({ user, size = 'md' }) {
  const sizeClass = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
  const name = user?.displayName || user?.username || '?';

  if (user?.profilePhoto) {
    return (
      <img
        src={user.profilePhoto}
        alt={name}
        className={`${sizeClass} rounded-full border-2 border-brutal-black object-cover`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full border-2 border-brutal-black bg-brutal-blue text-white font-bold flex items-center justify-center`}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

function CommentVoteControls({ comment, onVote, interactionBlocked, onBlockedAttempt }) {
  const [score, setScore] = useState(comment.score || 0);
  const [userVote, setUserVote] = useState(comment.userVote || 0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setScore(comment.score || 0);
    setUserVote(comment.userVote || 0);
  }, [comment.score, comment.userVote]);

  const handleVote = async (direction) => {
    if (interactionBlocked) {
      onBlockedAttempt?.();
      return;
    }

    setLoading(true);
    try {
      const result = await voteComment(comment._id, direction);
      setScore(result.score);
      setUserVote(result.userVote);
      onVote?.(comment._id, result);
    } catch (err) {
      if (err.code === 'USER_MUTED') {
        onBlockedAttempt?.(err.mutedUntil);
      }
    } finally {
      setLoading(false);
    }
  };

  const voteBtnClass = (active) =>
    `p-1.5 border-2 border-brutal-black transition-all cursor-pointer hover:scale-110 ${
      interactionBlocked || loading
        ? 'opacity-50 cursor-not-allowed'
        : active === 1
          ? 'hover:bg-brutal-green'
          : active === -1
            ? 'hover:bg-brutal-pink'
            : ''
    } ${
      active === 1
        ? 'bg-brutal-green text-brutal-black shadow-brutal-sm'
        : active === -1
          ? 'bg-brutal-pink text-brutal-black shadow-brutal-sm'
          : 'bg-brutal-white text-brutal-black'
    }`;

  return (
    <div className="flex flex-col items-center gap-1 shrink-0">
      <button
        type="button"
        onClick={() => handleVote('up')}
        aria-disabled={interactionBlocked || loading}
        aria-label="Upvote"
        className={voteBtnClass(userVote === 1 ? 1 : 0)}
      >
        <UpvoteIcon active={userVote === 1} />
      </button>
      <span
        className={`font-bold text-sm tabular-nums min-w-[1.5rem] text-center ${
          score > 0
            ? 'text-brutal-green'
            : score < 0
              ? 'text-brutal-pink'
              : 'text-brutal-black'
        }`}
      >
        {score}
      </span>
      <button
        type="button"
        onClick={() => handleVote('down')}
        aria-disabled={interactionBlocked || loading}
        aria-label="Downvote"
        className={voteBtnClass(userVote === -1 ? -1 : 0)}
      >
        <DownvoteIcon active={userVote === -1} />
      </button>
    </div>
  );
}

export default function CommentSection({ postId }) {
  const { user, isAdmin } = useAuth();
  const { notify } = useNotification();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const interactionBlocked = isInteractionBlocked(user);

  const showMuteNotification = (mutedUntil) => {
    notify({
      message: formatMuteMessage(mutedUntil || user?.mutedUntil),
      type: 'warning',
    });
  };

  const sortComments = useCallback((list) => {
    return [...list].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return b.isPinned ? 1 : -1;
      if ((a.score || 0) !== (b.score || 0)) return (b.score || 0) - (a.score || 0);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, []);

  const fetchComments = () => {
    getComments(postId)
      .then((data) => setComments(sortComments(data)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    if (interactionBlocked) {
      showMuteNotification();
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const comment = await createComment(postId, text);
      setComments((prev) => sortComments([comment, ...prev]));
      setText('');
    } catch (err) {
      if (err.code === 'USER_MUTED') {
        showMuteNotification(err.mutedUntil);
      } else {
        setError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitClick = (e) => {
    if (interactionBlocked) {
      e.preventDefault();
      showMuteNotification();
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Bu yorumu silmek istediğinize emin misiniz?')) return;
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePin = async (commentId) => {
    try {
      const updated = await togglePinComment(commentId);
      setComments((prev) =>
        sortComments(prev.map((c) => (c._id === commentId ? updated : c)))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleVoteUpdate = (commentId, result) => {
    setComments((prev) =>
      sortComments(
        prev.map((c) =>
          c._id === commentId ? { ...c, score: result.score, userVote: result.userVote } : c
        )
      )
    );
  };

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-bold mb-4 border-b-4 border-brutal-orange pb-2 inline-block">
        yorumlar
      </h2>

      <ErrorAlert message={error} onClose={() => setError('')} />

      <Card className="mb-6 bg-brutal-white border-brutal-blue">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label htmlFor="comment" className="font-bold text-sm">
            yorumunuz
          </label>
          <textarea
            id="comment"
            value={text}
            onChange={(e) => setText(toLowercaseText(e.target.value, { trim: false }))}
            readOnly={interactionBlocked}
            placeholder={
              interactionBlocked
                ? 'susturuldunuz, yorum yapamazsınız.'
                : 'düşüncelerinizi paylaşın...'
            }
            rows={3}
            maxLength={500}
            className={`w-full px-4 py-3 bg-brutal-cream border-4 border-brutal-black shadow-brutal-sm font-medium outline-none focus:shadow-brutal transition-all resize-y ${
              interactionBlocked ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          />
          <Button
            type="submit"
            onClick={handleSubmitClick}
            disabled={submitting || !text.trim()}
            aria-disabled={interactionBlocked}
            className={`self-start ${interactionBlocked ? 'opacity-50' : ''}`}
          >
            {submitting ? 'gönderiliyor...' : 'yorum yap'}
          </Button>
        </form>
      </Card>

      {loading ? (
        <LoadingSpinner text="yorumlar yükleniyor..." />
      ) : comments.length === 0 ? (
        <p className="font-semibold text-gray-600 py-4">henüz yorum yok. ilk yorumu siz yapın!</p>
      ) : (
        <div className="flex flex-col gap-4">
          {comments.map((comment) => {
            const canDelete =
              comment.author?._id === user?.id ||
              comment.author?._id === user?._id ||
              isAdmin;

            return (
              <Card
                key={comment._id}
                className={`bg-brutal-white ${
                  comment.isPinned ? 'border-brutal-orange ring-2 ring-brutal-orange' : ''
                }`}
              >
                {comment.isPinned && (
                  <div className="flex items-center gap-1.5 mb-3 text-brutal-orange font-bold text-xs">
                    <PinIcon filled className="w-4 h-4" />
                    sabitlenmiş yorum
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <CommentVoteControls
                    comment={comment}
                    onVote={handleVoteUpdate}
                    interactionBlocked={interactionBlocked}
                    onBlockedAttempt={showMuteNotification}
                  />
                  <Avatar user={comment.author} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-bold">
                        {comment.author?.displayName || comment.author?.username}
                        {comment.author?.role === 'admin' && (
                          <span className="ml-2 text-xs bg-brutal-black text-brutal-yellow px-1.5 py-0.5">
                            admin
                          </span>
                        )}
                      </span>
                      <div className="flex items-center gap-2">
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handlePin(comment._id)}
                            aria-label={comment.isPinned ? 'Sabitlemeyi kaldır' : 'Sabitle'}
                            title={comment.isPinned ? 'Sabitlemeyi kaldır' : 'Sabitle'}
                            className={`p-2 border-2 border-brutal-black transition-all cursor-pointer hover:scale-110 hover:shadow-brutal-sm ${
                              comment.isPinned
                                ? 'bg-brutal-orange text-white'
                                : 'bg-brutal-cream text-brutal-black'
                            }`}
                          >
                            <PinIcon filled={comment.isPinned} />
                          </button>
                        )}
                        <span className="text-xs text-gray-500">
                          {formatDate(comment.createdAt)}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 leading-relaxed whitespace-pre-wrap">{comment.text}</p>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(comment._id)}
                        aria-label="Yorumu sil"
                        className="mt-2 inline-flex items-center gap-1.5 p-2 bg-brutal-pink border-2 border-brutal-black text-brutal-black font-bold text-xs cursor-pointer hover:shadow-brutal-sm transition-all"
                      >
                        <TrashIcon />
                        sil
                      </button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
