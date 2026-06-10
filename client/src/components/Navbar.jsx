import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from './ui/Button';
import ProfileAvatar from './ProfileAvatar';
import { LogOutIcon } from './icons/Icons';
import NoUppercaseTag from './NoUppercaseTag';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayName = user?.displayName || user?.username;

  return (
    <nav className="bg-brutal-black text-brutal-yellow border-b-4 border-brutal-orange">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 flex-wrap">
          <Link
            to="/"
            className="text-2xl font-bold tracking-tight hover:opacity-80 transition-opacity"
          >
            bloggie
          </Link>
          <NoUppercaseTag />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {isAuthenticated ? (
            <>
              <span className="font-semibold hidden md:inline text-brutal-yellow">
                merhaba, {displayName}!
              </span>
              {isAdmin && (
                <>
                  <Link to="/posts/new">
                    <Button variant="primary" className="text-xs py-2 px-3">
                      yeni yazı
                    </Button>
                  </Link>
                  <Link to="/my-posts">
                    <Button variant="secondary" className="text-xs py-2 px-3">
                      yazılarım
                    </Button>
                  </Link>
                  <Link to="/users">
                    <Button variant="outline" className="text-xs py-2 px-3 bg-brutal-white">
                      kullanıcılar
                    </Button>
                  </Link>
                </>
              )}
              <ProfileAvatar user={user} size="sm" />
              <Button
                variant="danger"
                className="p-2.5 hidden sm:inline-flex"
                onClick={handleLogout}
                aria-label="Çıkış"
                title="Çıkış"
              >
                <LogOutIcon />
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="outline" className="text-xs py-2 px-3 bg-brutal-white">
                  giriş
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" className="text-xs py-2 px-3">
                  kayıt ol
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
