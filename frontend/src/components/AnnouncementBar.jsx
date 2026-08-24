export default function AnnouncementBar() {
  const messages = [
    'Free delivery inside Dhaka over ৳3,000',
    'bKash · Nagad · Cash on delivery',
    'Hallmarked 22K & 18K',
  ];

  return (
    <div className="bg-espresso text-bone h-[38px] hidden md:flex items-center justify-center gap-7 text-[12px] tracking-[0.14em] uppercase">
      {messages.map((m, i) => (
        <span key={m} className="flex items-center gap-7">
          {i > 0 && <span className="opacity-40">/</span>}
          {m}
        </span>
      ))}
    </div>
  );
}

export function AnnouncementBarMobile() {
  return (
    <div className="bg-espresso text-bone flex md:hidden items-center justify-center h-[34px] text-[10px] tracking-[0.1em] uppercase text-center px-4">
      Free delivery inside Dhaka over ৳3,000
    </div>
  );
}
