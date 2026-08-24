import { Link } from 'react-router-dom';
import ImageSlot from './ImageSlot';

// The three columns are entirely data-driven (categories + material/occasion
// attributes) so a new top-level line (Bags, Beauty, ...) needs zero template changes.
export default function MegaMenu({ categories, materials, occasions, onClose }) {
  const jewelleryCats = categories.filter(
    (c) => c.status === 'active' && !['bags', 'beauty'].includes(c.slug)
  );

  return (
    <div
      className="absolute left-0 right-0 top-full bg-paper border-b border-line shadow-mega z-40"
      onMouseLeave={onClose}
    >
      <div className="max-w-[1440px] mx-auto px-14 py-8 pb-10 grid grid-cols-[200px_200px_200px_1fr] gap-10">
        <MenuColumn title="Category" onClose={onClose}>
          {jewelleryCats.map((c) => (
            <Link key={c._id} to={`/category/${c.slug}`} className="block text-[14px] hover:text-terracotta transition-shajduar">
              {c.name_en}
            </Link>
          ))}
        </MenuColumn>

        <MenuColumn title="Material" onClose={onClose}>
          {materials.map((m) => (
            <Link
              key={m._id}
              to={`/category/earrings?material=${m.slug}`}
              className="block text-[14px] hover:text-terracotta transition-shajduar"
            >
              {m.name_en}
            </Link>
          ))}
        </MenuColumn>

        <MenuColumn title="Occasion" onClose={onClose}>
          {occasions.map((o) => (
            <Link
              key={o._id}
              to={`/category/earrings?occasion=${o.slug}`}
              className="block text-[14px] hover:text-terracotta transition-shajduar"
            >
              {o.name_en}
            </Link>
          ))}
        </MenuColumn>

        <div className="flex gap-4">
          <PromoTile label="EID EDIT '26" />
          <PromoTile label="BRIDAL LOOKBOOK" />
        </div>
      </div>
    </div>
  );
}

function MenuColumn({ title, children }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="text-[10px] tracking-[0.24em] uppercase text-muted mb-1">{title}</div>
      {children}
    </div>
  );
}

function PromoTile({ label }) {
  return (
    <div className="relative flex-1 h-[190px] overflow-hidden">
      <ImageSlot label={label} className="h-full" />
      <span className="absolute bottom-3 left-3 text-white text-[15px] font-display font-semibold" style={{ textShadow: '0 1px 10px rgba(0,0,0,.55)' }}>
        {label}
      </span>
    </div>
  );
}
