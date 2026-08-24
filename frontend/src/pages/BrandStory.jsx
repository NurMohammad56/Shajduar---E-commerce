import ImageSlot from '../components/ImageSlot';

export default function BrandStory() {
  return (
    <div>
      <div className="relative h-[320px] md:h-[520px]">
        <ImageSlot label="Atelier wide shot" className="w-full h-full" bg="clay" />
        <div
          className="absolute inset-0 flex flex-col justify-end p-6 md:p-14"
          style={{ background: 'linear-gradient(180deg, rgba(30,26,23,0), rgba(30,26,23,.6))' }}
        >
          <span className="text-white text-[11px] tracking-[0.2em] uppercase opacity-80 mb-2">
            Since 2024 · Gulshan, Dhaka
          </span>
          <h1 className="text-white font-display font-semibold text-[32px] md:text-[66px] leading-[1.02] max-w-[760px]">
            Six karigars,
            <br />
            one bench
          </h1>
        </div>
      </div>

      <section className="px-6 md:px-14 py-14 md:py-20 grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-[60px]">
        <div>
          <h2 className="font-display font-semibold text-[26px] mb-4">Why we started</h2>
          <p className="text-[15px] text-muted-3 leading-[1.85] mb-4">
            Every gold piece in Bangladesh carries a making charge, but few shops explain what it covers.
            We started Shajduar to make that number honest — quoted upfront, printed on the weight slip, no
            surprises at the counter.
          </p>
          <p className="text-[15px] text-muted-3 leading-[1.85]">
            Everything is made in-house, on one bench in Gulshan, by six karigars whose combined experience
            spans over eighty years of Dhaka's jewellery trade.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <ImageSlot label="Karigar hands" height="230px" />
          <ImageSlot label="Tools" height="230px" className="mt-[34px]" />
          <ImageSlot label="Polishing" height="230px" />
          <ImageSlot label="Finished set in box" height="230px" className="mt-[34px]" />
        </div>
      </section>

      <section className="bg-espresso text-white px-6 md:px-14 py-12 md:py-16 grid grid-cols-2 md:grid-cols-4 gap-8">
        {[
          ['240', 'Pieces made in-house'],
          ['6', 'Karigars on the bench'],
          ['3,100+', 'Orders across 48 districts'],
          ['4.9', 'Average customer rating'],
        ].map(([figure, caption]) => (
          <div key={caption}>
            <div className="font-display font-semibold text-[32px] md:text-[46px] tracking-[-0.03em]">{figure}</div>
            <div className="text-[13px] opacity-70 mt-1">{caption}</div>
          </div>
        ))}
      </section>

      <section className="px-6 md:px-14 py-14 md:py-20 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h3 className="font-display font-semibold text-[22px] mb-2">Visit the studio</h3>
          <p className="text-[14px] text-muted-2 max-w-md">
            Road 11, Banani, Dhaka 1213. Open Saturday to Thursday, 11am–8pm. Private bridal consultations by
            appointment.
          </p>
        </div>
        <div className="flex gap-3 flex-shrink-0">
          <button className="bg-ink text-white px-6 py-3 text-[12px] tracking-[0.16em] uppercase hover:bg-terracotta transition-shajduar">
            Book appointment
          </button>
          <a
            href="/category/earrings"
            className="border border-ink px-6 py-3 text-[12px] tracking-[0.16em] uppercase hover:bg-ink hover:text-white transition-shajduar"
          >
            Shop the collection
          </a>
        </div>
      </section>
    </div>
  );
}
