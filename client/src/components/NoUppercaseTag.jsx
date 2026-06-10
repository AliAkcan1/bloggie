export default function NoUppercaseTag({ className = '' }) {
  return (
    <span
      className={`inline-block border-2 border-brutal-black bg-brutal-pink text-brutal-black px-2 py-0.5 text-[10px] md:text-xs font-bold tracking-wider shadow-brutal-sm ${className}`}
    >
      NO UPPERCASE BLOG
    </span>
  );
}
