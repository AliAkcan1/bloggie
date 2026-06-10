import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import ErrorAlert from '../components/ui/ErrorAlert';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const banMessage = sessionStorage.getItem('banMessage');
    if (banMessage) {
      setError(banMessage);
      sessionStorage.removeItem('banMessage');
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-12">
      <Card className="w-full max-w-md bg-brutal-white border-brutal-blue">
        <div className="bg-brutal-yellow border-4 border-brutal-black -mx-6 -mt-6 mb-6 px-6 py-4 shadow-brutal-sm">
          <h1 className="text-3xl font-bold">giriş yap</h1>
        </div>
        <p className="text-gray-600 mb-6">
          hesabın yok mu?{' '}
          <Link to="/register" className="font-bold text-brutal-blue underline hover:no-underline">
            kayıt ol
          </Link>
        </p>

        <ErrorAlert message={error} onClose={() => setError('')} />

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Input
            id="email"
            label="e-posta"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@email.com"
            required
          />
          <Input
            id="password"
            label="şifre"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'giriş yapılıyor...' : 'giriş yap'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
