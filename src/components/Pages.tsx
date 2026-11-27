import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  Phone, 
  Mail, 
  Facebook, 
  Send,
  ArrowRight,
  ExternalLink
} from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { settings } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => {
      setName('');
      setEmail('');
      setMessage('');
      setSent(false);
    }, 3000);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-3xl mx-auto text-center mb-12">
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
          Style Concierge & Order Support
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-white mt-2">
          Contact {settings.websiteName}
        </h1>
        <p className="text-sm text-slate-400 mt-2">
          Have questions about sizing, fabric care, express courier delivery, or bulk fashion orders? Our customer care team is ready to assist.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        
        {/* Direct Channels */}
        <div className="space-y-4">
          <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 space-y-6">
            <h3 className="text-base font-bold text-white">Direct Communication Channels</h3>

            <a
              href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-4 p-4 rounded-2xl bg-emerald-950/30 border border-emerald-800/40 hover:border-emerald-500/60 transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Phone className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs text-emerald-400 font-mono font-semibold uppercase block">Official WhatsApp Hotline</span>
                <span className="text-base font-bold text-white font-mono group-hover:underline">
                  {settings.whatsappNumber}
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">Instant sizing advice, live order tracking & exchange support.</p>
              </div>
            </a>

            <a
              href={`mailto:${settings.contactEmail}`}
              className="flex items-center gap-4 p-4 rounded-2xl bg-blue-950/30 border border-blue-800/40 hover:border-blue-500/60 transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0">
                <Mail className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs text-blue-400 font-mono font-semibold uppercase block">Official Email</span>
                <span className="text-sm font-bold text-white group-hover:underline truncate block">
                  {settings.contactEmail}
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">Wholesale, corporate gifting, and fashion partnerships.</p>
              </div>
            </a>

            <a
              href={settings.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-4 p-4 rounded-2xl bg-indigo-950/30 border border-indigo-800/40 hover:border-indigo-500/60 transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center shrink-0">
                <Facebook className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs text-indigo-400 font-mono font-semibold uppercase block">Official Facebook Page</span>
                <span className="text-sm font-bold text-white group-hover:underline flex items-center gap-1">
                  <span>YAM Fashion Official</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">New season drops, flash sales, and promo giveaways.</p>
              </div>
            </a>
          </div>
        </div>

        {/* Message Form */}
        <form onSubmit={handleSubmit} className="p-8 bg-slate-900 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white">Send Us a Direct Message</h3>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Your Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Tanvir Rahman"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Your Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tanvir@example.com"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Message / Sizing or Order Inquiry</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us what style or size you are looking for..."
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all"
          >
            <Send className="w-4 h-4" />
            <span>Send Direct Message</span>
          </button>

          {sent && (
            <p className="text-xs text-emerald-400 font-medium text-center">
              Message dispatched! Our style team will respond shortly.
            </p>
          )}
        </form>

      </div>
    </div>
  );
};

export const CategoriesPage: React.FC = () => {
  const { products, setCurrentView, setSelectedCategoryFilter } = useStore();

  const categories = [
    { title: "Men's Streetwear", desc: 'Oversized tees, tactical cargo trousers, puffer jackets, and urban street essentials.' },
    { title: "Women's Ethnic & Western", desc: 'Embroidered silk kurti sets, festive ensembles, and contemporary boutique silhouettes.' },
    { title: 'Sneakers & Footwear', desc: 'Limited-drop chunky runners, street trainers, and cushioned everyday sneakers.' },
    { title: 'Watches & Eyewear', desc: 'Matte stainless steel chronographs and polarized UV400 retro-square sunglasses.' },
    { title: 'Bags & Accessories', desc: 'Quilted leather crossbody flap bags, structured totes, and signature carryalls.' },
    { title: 'Winter Jackets & Hoodies', desc: '480 GSM heavyweight acid-wash fleece hoodies and pebble-leather varsity outerwear.' },
    { title: 'Formal & Blazers', desc: 'Belted merino wool-blend overcoats, tailored suiting layers, and evening outerwear.' },
    { title: 'Unisex Activewear', desc: 'Breathable athletic sets, relaxed track pants, and performance layering pieces.' },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-8">
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
          Curated Collections
        </span>
        <h1 className="text-3xl font-black text-white mt-1">Fashion Categories</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Explore our trending fashion collections organized by style, season, and essentials.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map(cat => {
          const count = products.filter(p => p.category === cat.title).length;
          return (
            <div
              key={cat.title}
              onClick={() => {
                setSelectedCategoryFilter(cat.title);
                setCurrentView('products');
              }}
              className="p-5 bg-slate-900 rounded-2xl border border-slate-800 hover:border-blue-500/50 hover:bg-slate-900/90 cursor-pointer transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
                    {cat.title}
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                    {count} items
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {cat.desc}
                </p>
              </div>

              <div className="pt-4 flex items-center gap-1 text-xs font-semibold text-blue-400 group-hover:translate-x-1 transition-transform">
                <span>Browse Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const { settings } = useStore();

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
          Brand & Craftsmanship
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-white mt-1">About {settings.websiteName}</h1>
        <p className="text-sm text-slate-400 mt-2 leading-relaxed">
          YAM Fashion was created to bring boutique-grade streetwear, handcrafted ethnic wear, limited-drop sneakers, and luxury accessories into one seamless shopping experience with verified fabric quality and rapid nationwide delivery.
        </p>
      </div>

      <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-lg font-bold text-white">Our 4 Core Fashion Promises</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-300">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <strong className="text-white block font-sans text-sm">1. Authentic Boutique Materials</strong>
            <p className="text-slate-400 leading-relaxed">Every garment and accessory undergoes multi-point stitching, fabric GSM, and finish inspection prior to dispatch.</p>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <strong className="text-white block font-sans text-sm">2. 24-48h Express Courier</strong>
            <p className="text-slate-400 leading-relaxed">Confirmed orders via bKash, Nagad, Rocket, or SSLCommerz are packed immediately for rapid doorstep arrival.</p>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <strong className="text-white block font-sans text-sm">3. 7-Day Easy Size Exchange</strong>
            <p className="text-slate-400 leading-relaxed">Ordered the wrong fit? Use your Tracking & Exchange Voucher code to swap sizes effortlessly within 7 days.</p>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <strong className="text-white block font-sans text-sm">4. Dedicated Style Concierge</strong>
            <p className="text-slate-400 leading-relaxed">Direct WhatsApp assistance ({settings.whatsappNumber}) for sizing measurements, order updates, and styling tips.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PolicyPage: React.FC<{ type: 'privacy' | 'terms' }> = ({ type }) => {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 text-xs text-slate-300 leading-relaxed">
      <div>
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">Store Policies</span>
        <h1 className="text-3xl font-black text-white mt-1">
          {type === 'privacy' ? 'Privacy & Data Protection Policy' : 'Terms, Delivery & Exchange Policy'}
        </h1>
        <p className="text-xs text-slate-400 mt-1">Effective Date: November 2026</p>
      </div>

      <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-sm font-bold text-white">1. Product Authenticity & Pricing</h2>
        <p>
          All apparel, footwear, watches, and accessories listed on YAM Fashion are verified authentic stock. Product photography represents true color and texture under studio lighting.
        </p>

        <h2 className="text-sm font-bold text-white">2. Express Shipping & Order Tracking</h2>
        <p>
          Orders confirmed via bKash, Nagad, Rocket, or SSLCommerz are dispatched within 24 hours inside Dhaka Metro and 24-48 hours nationwide with an official tracking voucher code.
        </p>

        <h2 className="text-sm font-bold text-white">3. 7-Day Size Exchange & Return Policy</h2>
        <p>
          Unworn items with original hangtags and packaging intact are eligible for size exchange or replacement within 7 days of delivery using your Tracking Voucher Code.
        </p>

        <h2 className="text-sm font-bold text-white">4. Data Privacy & Payment Integrity</h2>
        <p>
          YAM Fashion never stores private mobile banking PINs or OTPs. All checkout authorizations happen through secure merchant payment channels.
        </p>
      </div>
    </div>
  );
};
