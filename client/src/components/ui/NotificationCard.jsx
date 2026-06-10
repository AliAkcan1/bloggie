import { CloseIcon } from '../icons/Icons';

const typeStyles = {
  warning: 'bg-brutal-yellow text-brutal-black border-brutal-orange',
  error: 'bg-brutal-pink text-brutal-black border-brutal-black',
  info: 'bg-brutal-blue text-white border-brutal-black',
  success: 'bg-brutal-green text-brutal-black border-brutal-black',
};

export default function NotificationCard({ message, type = 'warning', onClose }) {
  return (
    <div
      role="alert"
      className={`pointer-events-auto border-4 shadow-brutal p-4 flex items-start gap-3 animate-[slideIn_0.25s_ease-out] ${typeStyles[type] || typeStyles.warning}`}
    >
      <p className="flex-1 font-semibold text-sm leading-relaxed">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Bildirimi kapat"
        className="shrink-0 p-1 border-2 border-brutal-black bg-brutal-white text-brutal-black hover:shadow-brutal-sm transition-all cursor-pointer"
      >
        <CloseIcon className="w-4 h-4" />
      </button>
    </div>
  );
}
