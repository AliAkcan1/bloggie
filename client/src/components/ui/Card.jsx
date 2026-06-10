export default function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`bg-brutal-white border-4 border-brutal-black shadow-brutal p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
