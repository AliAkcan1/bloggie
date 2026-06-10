export default function Input({
  label,
  id,
  error,
  className = '',
  ...props
}) {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label htmlFor={id} className="font-bold text-sm tracking-wide">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full px-4 py-3 bg-brutal-cream border-4 border-brutal-black shadow-brutal-sm font-medium outline-none focus:shadow-brutal focus:-translate-x-0.5 focus:-translate-y-0.5 transition-all placeholder:text-gray-500 ${className}`}
        {...props}
      />
      {error && <p className="text-sm font-semibold text-red-700">{error}</p>}
    </div>
  );
}
