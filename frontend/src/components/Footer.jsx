import { Link } from 'react-router-dom';
import { useState } from 'react';

export default function Footer() {
  const [email, setEmail] = useState('');

  return (
    <footer className="bg-bone border-t border-line px-6 md:px-14 pt-10 md:pt-[70px] pb-[34px]">
      <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_1fr] gap-8 md:gap-11 pb-8 md:pb-11 border-b border-line-strong">
        <div>
          <div className="font-display font-bold text-[24px] mb-3">SHAJDUAR</div>
          <p className="text-[13px] text-muted-2 leading-relaxed mb-4 max-w-[320px]">
            Get ৳300 off your first order, plus early access to the Eid and bridal drops.
          </p>
          <form
            className="flex border border-ink max-w-[340px]"
            onSubmit={(e) => {
              e.preventDefault();
              setEmail('');
            }}
          >
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="Email address"
              className="flex-1 px-3 py-2 text-[13px] bg-transparent outline-none"
            />
            <button type="submit" className="bg-ink text-bone px-4 text-[12px] tracking-[0.16em] uppercase hover:bg-terracotta transition-shajduar">
              Join
            </button>
          </form>
        </div>

        <FooterCol
          title="Shop"
          links={[
            ['New In', '/category/earrings?sort=new'],
            ['Earrings', '/category/earrings'],
            ['Necklaces', '/category/necklaces'],
            ['Rings', '/category/rings'],
            ['Bridal', '/category/bridal-sets'],
            ['Gift Cards', '/search?q=gift'],
          ]}
        />
        <FooterCol
          title="Help"
          links={[
            ['Size & Care Guide', '/story'],
            ['Delivery Charges', '/story'],
            ['Exchange Policy', '/story'],
            ['Track Order', '/account'],
            ['WhatsApp Support', 'https://wa.me/8801XXXXXXXXX'],
          ]}
        />
        <FooterCol
          title="Studio"
          links={[
            ['Our Story', '/story'],
            ['Gulshan Showroom', '/story'],
            ['Facebook', 'https://facebook.com'],
            ['Instagram', 'https://instagram.com'],
            ['Admin Login', '/admin/login'],
          ]}
        />
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-[22px] text-[12px]">
        <span className="text-muted-2">© 2026 Shajduar Jewellery · Dhaka, Bangladesh</span>
        <div className="flex gap-2">
          {['bKash', 'Nagad', 'Visa', 'Mastercard', 'COD'].map((chip) => (
            <span key={chip} className="border border-border-input rounded px-[10px] py-[5px]">
              {chip}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }) {
  return (
    <div>
      <div className="text-[10px] tracking-[0.2em] uppercase text-muted mb-3">{title}</div>
      <div className="flex flex-col gap-2">
        {links.map(([label, to]) => (
          <Link key={label} to={to} className="text-[13px] text-muted-2 hover:text-terracotta transition-shajduar">
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
