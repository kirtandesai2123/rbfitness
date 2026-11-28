import useReveal from '../hooks/useReveal';

export default function StatsCard({ icon, value, label, highlight }) {
  const ref = useReveal();

  return (
    <div
      ref={ref}
      className="reveal flex flex-col items-center text-center px-4 py-4 sm:py-5"
    >
      <div className="w-10 h-10 rounded-xl bg-lemon/20 flex items-center justify-center text-lemon mb-2">
        <span className="text-xl">{icon}</span>
      </div>
      <span className="font-heading font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
        {value}
      </span>
      <span className="text-glacier-200 text-xs font-heading font-bold uppercase tracking-wider mt-1">
        {label}
      </span>
      {highlight && (
        <span className="text-[10px] text-lemon font-semibold mt-0.5">
          {highlight}
        </span>
      )}
    </div>
  );
}
