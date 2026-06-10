import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import ErrorAlert from '../components/ui/ErrorAlert';
import { toLowercaseText } from '../utils/text';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(username, email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-12">
      <Card className="w-full max-w-md bg-brutal-white border-brutal-orange">
        <div className="bg-brutal-orange text-white border-4 border-brutal-black -mx-6 -mt-6 mb-6 px-6 py-4 shadow-brutal-sm">
          <h1 className="text-3xl font-bold">kayıt ol</h1>
        </div>
        <p className="text-gray-600 mb-6">
          zaten hesabın var mı?{' '}
          <Link to="/login" className="font-bold text-brutal-blue underline hover:no-underline">
            giriş yap
          </Link>
        </p>

        <ErrorAlert message={error} onClose={() => setError('')} />

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Input
            id="username"
            label="kullanıcı adı"
            value={username}
            onChange={(e) => setUsername(toLowercaseText(e.target.value, { trim: false }))}
            placeholder="kullaniciadi"
            minLength={3}
            required
          />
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
            placeholder="en az 6 karakter"
            minLength={6}
            required
          />
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'kaydediliyor...' : 'kayıt ol'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
