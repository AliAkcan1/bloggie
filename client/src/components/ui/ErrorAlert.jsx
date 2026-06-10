export default function ErrorAlert({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="flex items-start justify-between gap-4 bg-brutal-pink border-4 border-brutal-black shadow-brutal p-4 mb-4">
      <p className="font-semibold">{message}</p>
      {onClose && (
        <button
          onClick={onClose}
          className="font-bold text-lg leading-none cursor-pointer hover:opacity-70"
          aria-label="Kapat"
        >
          ×
        </button>
      )}
    </div>
  );
}
