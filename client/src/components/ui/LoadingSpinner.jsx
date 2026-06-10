export default function LoadingSpinner({ text = 'yükleniyor...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="w-12 h-12 border-4 border-brutal-black border-t-brutal-yellow animate-spin" />
      <p className="font-bold tracking-wide">{text}</p>
    </div>
  );
}
