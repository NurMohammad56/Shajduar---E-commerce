// Mirrors the prototype's <image-slot>: a labeled placeholder with a binding
// aspect ratio. Renders the real photo once `src` is provided.
export default function ImageSlot({ src, alt = '', label, ratio, height, className = '', bg = 'shell' }) {
  const bgClass = bg === 'clay' ? 'bg-clay' : 'bg-shell';

  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className={`w-full h-full object-cover ${className}`}
        style={ratio ? { aspectRatio: ratio } : height ? { height } : undefined}
      />
    );
  }

  return (
    <div
      className={`${bgClass} flex items-center justify-center text-center relative overflow-hidden ${className}`}
      style={ratio ? { aspectRatio: ratio } : height ? { height } : undefined}
    >
      <span className="text-[11px] uppercase tracking-[0.14em] text-muted px-4 leading-relaxed">
        {label || 'Product photo'}
      </span>
    </div>
  );
}
