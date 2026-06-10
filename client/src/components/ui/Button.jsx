const variants = {
  primary:
    'bg-brutal-yellow text-brutal-black border-4 border-brutal-black shadow-brutal hover:shadow-brutal-lg hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-brutal-sm',
  secondary:
    'bg-brutal-cream text-brutal-black border-4 border-brutal-black shadow-brutal hover:shadow-brutal-lg hover:-translate-x-0.5 hover:-translate-y-0.5',
  danger:
    'bg-brutal-pink text-brutal-black border-4 border-brutal-black shadow-brutal hover:shadow-brutal-lg hover:-translate-x-0.5 hover:-translate-y-0.5',
  ghost:
    'bg-brutal-white text-brutal-black border-4 border-brutal-black shadow-brutal-sm hover:shadow-brutal hover:bg-brutal-yellow',
  outline:
    'bg-brutal-white text-brutal-black border-4 border-brutal-black shadow-brutal hover:bg-brutal-blue hover:text-white hover:shadow-brutal-lg hover:-translate-x-0.5 hover:-translate-y-0.5',
};

export default function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center px-5 py-2.5 font-bold text-sm tracking-wide transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-brutal ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
