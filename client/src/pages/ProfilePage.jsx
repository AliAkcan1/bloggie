import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../api/users';
import { uploadImage } from '../api/upload';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import ErrorAlert from '../components/ui/ErrorAlert';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { toLowercaseText } from '../utils/text';

const GENDER_OPTIONS = [
  { value: '', label: 'seçiniz' },
  { value: 'Erkek', label: 'erkek' },
  { value: 'Kadın', label: 'kadın' },
  { value: 'Diğer', label: 'diğer' },
  { value: 'Belirtmek_Istemiyorum', label: 'belirtmek istemiyorum' },
];

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      setBio(user.bio || '');
      setAge(user.age ?? '');
      setGender(user.gender || '');
      setProfilePhoto(user.profilePhoto || '');
    }
  }, [user]);

  if (!user) return <LoadingSpinner />;

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const url = await uploadImage(file);
      setProfilePhoto(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const updated = await updateProfile({
        displayName,
        bio,
        age: age === '' ? null : Number(age),
        gender: gender || null,
        profilePhoto,
      });
      updateUser(updated);
      setSuccess('profiliniz güncellendi!');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="bg-brutal-blue border-4 border-brutal-black shadow-brutal p-6 mb-4">
          <h1 className="text-3xl font-bold text-white">profilim</h1>
          <p className="text-white/90 mt-2 font-medium">
            @{user.username} · {user.role === 'admin' ? 'admin' : 'kullanıcı'}
          </p>
        </div>
      </div>

      <ErrorAlert message={error} onClose={() => setError('')} />
      {success && (
        <div className="bg-brutal-green border-4 border-brutal-black shadow-brutal p-4 mb-4 font-semibold">
          {success}
        </div>
      )}

      <Card className="bg-brutal-white">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col items-center gap-4 pb-4 border-b-4 border-brutal-black">
            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt="Profil"
                className="w-24 h-24 rounded-full border-4 border-brutal-black object-cover"
              />
            ) : (
              <div className="w-24 h-24 rounded-full border-4 border-brutal-black bg-brutal-orange flex items-center justify-center text-3xl font-bold text-white">
                {(displayName || user.username).charAt(0).toUpperCase()}
              </div>
            )}
            <div className="w-full">
              <label htmlFor="photo" className="font-bold text-sm tracking-wide block mb-2">
                profil fotoğrafı
              </label>
              <input
                id="photo"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="w-full px-4 py-3 bg-brutal-cream border-4 border-brutal-black shadow-brutal-sm font-medium cursor-pointer"
              />
              {uploading && <p className="text-sm font-semibold mt-1">yükleniyor...</p>}
            </div>
          </div>

          <Input
            id="displayName"
            label="görünen ad"
            value={displayName}
            onChange={(e) => setDisplayName(toLowercaseText(e.target.value, { trim: false }))}
            placeholder="adınız"
            maxLength={50}
          />

          <div className="flex flex-col gap-2">
            <label htmlFor="bio" className="font-bold text-sm tracking-wide">
              hakkımda
            </label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(toLowercaseText(e.target.value, { trim: false }))}
              placeholder="kendinizden bahsedin..."
              rows={4}
              maxLength={300}
              className="w-full px-4 py-3 bg-brutal-cream border-4 border-brutal-black shadow-brutal-sm font-medium outline-none focus:shadow-brutal transition-all resize-y"
            />
          </div>

          <Input
            id="age"
            label="yaş"
            type="number"
            min={13}
            max={120}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="18"
          />

          <div className="flex flex-col gap-2">
            <label htmlFor="gender" className="font-bold text-sm tracking-wide">
              cinsiyet
            </label>
            <select
              id="gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full px-4 py-3 bg-brutal-cream border-4 border-brutal-black shadow-brutal-sm font-medium outline-none focus:shadow-brutal transition-all cursor-pointer"
            >
              {GENDER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <Button type="submit" disabled={loading || uploading}>
            {loading ? 'kaydediliyor...' : 'profili kaydet'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
