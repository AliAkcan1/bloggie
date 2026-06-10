import { useState, useEffect } from 'react';
import { listUsers, setBan, setMute } from '../api/adminUsers';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorAlert from '../components/ui/ErrorAlert';
import { formatMuteDate } from '../utils/moderation';

function UserAvatar({ user }) {
  const name = user.displayName || user.username;
  if (user.profilePhoto) {
    return (
      <img
        src={user.profilePhoto}
        alt={name}
        className="w-10 h-10 rounded-full border-2 border-brutal-black object-cover"
      />
    );
  }
  return (
    <div className="w-10 h-10 rounded-full border-2 border-brutal-black bg-brutal-yellow text-brutal-black font-bold flex items-center justify-center text-sm">
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

function StatusBadge({ user }) {
  if (user.isBanned) {
    return (
      <span className="inline-block bg-brutal-pink border-2 border-brutal-black px-2 py-0.5 text-xs font-bold">
        yasaklı
      </span>
    );
  }
  if (user.isMuted) {
    return (
      <span className="inline-block bg-brutal-orange text-white border-2 border-brutal-black px-2 py-0.5 text-xs font-bold">
        susturulmuş
      </span>
    );
  }
  return (
    <span className="inline-block bg-brutal-green border-2 border-brutal-black px-2 py-0.5 text-xs font-bold">
      aktif
    </span>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchUsers = () => {
    setLoading(true);
    listUsers()
      .then(setUsers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const updateUserInList = (updated) => {
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  };

  const handleBan = async (targetUser) => {
    const action = targetUser.isBanned ? 'yasağını kaldırmak' : 'yasaklamak';
    if (!window.confirm(`${targetUser.username} kullanıcısını ${action} istediğinize emin misiniz?`)) {
      return;
    }

    setActionLoading(targetUser.id);
    try {
      const updated = await setBan(targetUser.id, !targetUser.isBanned);
      updateUserInList(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleMute = async (targetUser, duration) => {
    const label =
      duration === null
        ? 'susturmayı kaldırmak'
        : `${duration === '1h' ? '1 saat' : duration === '1d' ? '1 gün' : '7 gün'} susturmak`;

    if (!window.confirm(`${targetUser.username} kullanıcısını ${label} istediğinize emin misiniz?`)) {
      return;
    }

    setActionLoading(targetUser.id);
    try {
      const updated = await setMute(targetUser.id, duration);
      updateUserInList(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">kullanıcılar</h1>

      <ErrorAlert message={error} onClose={() => setError('')} />

      {loading ? (
        <LoadingSpinner text="kullanıcılar yükleniyor..." />
      ) : (
        <div className="flex flex-col gap-4">
          {users.map((u) => {
            const isTargetAdmin = u.role === 'admin';
            const busy = actionLoading === u.id;

            return (
              <Card key={u.id} className="bg-brutal-white">
                <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
                  <div className="flex items-center gap-4 min-w-0">
                    <UserAvatar user={u} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-lg">{u.displayName}</span>
                        <span className="text-sm text-gray-600">@{u.username}</span>
                        {isTargetAdmin && (
                          <span className="text-xs bg-brutal-black text-brutal-yellow px-1.5 py-0.5 font-bold">
                            admin
                          </span>
                        )}
                        <StatusBadge user={u} />
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{u.email}</p>
                      {u.isMuted && u.mutedUntil && (
                        <p className="text-xs font-semibold text-brutal-orange mt-1">
                          susturma bitişi: {formatMuteDate(u.mutedUntil)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Button
                      variant={u.isBanned ? 'secondary' : 'danger'}
                      className="text-xs py-2 px-3"
                      disabled={isTargetAdmin || busy}
                      onClick={() => handleBan(u)}
                    >
                      {u.isBanned ? 'yasağı kaldır' : 'yasakla'}
                    </Button>

                    {!u.isMuted ? (
                      <>
                        <Button
                          variant="ghost"
                          className="text-xs py-2 px-3"
                          disabled={isTargetAdmin || busy || u.isBanned}
                          onClick={() => handleMute(u, '1h')}
                        >
                          1 saat
                        </Button>
                        <Button
                          variant="ghost"
                          className="text-xs py-2 px-3"
                          disabled={isTargetAdmin || busy || u.isBanned}
                          onClick={() => handleMute(u, '1d')}
                        >
                          1 gün
                        </Button>
                        <Button
                          variant="ghost"
                          className="text-xs py-2 px-3"
                          disabled={isTargetAdmin || busy || u.isBanned}
                          onClick={() => handleMute(u, '7d')}
                        >
                          7 gün
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="primary"
                        className="text-xs py-2 px-3"
                        disabled={isTargetAdmin || busy}
                        onClick={() => handleMute(u, null)}
                      >
                        susturmayı kaldır
                      </Button>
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
