export default function SectionCard({ title, children, className = "" }) {
  return (
    <div className={`rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-3xl shadow-[0_8px_32px_rgba(0,0,0,0.15)] ${className}`}>
      <div className="p-6 sm:p-8">
        {title && <h3 className="text-white text-lg font-semibold mb-2">{title}</h3>}
        <div className="text-zinc-300">{children}</div>
      </div>
    </div>
  );
}
