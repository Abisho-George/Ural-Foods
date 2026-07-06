/* ============================================================
   URAL FOODS — shared page behaviour
   - renders the pickle product cards (bilingual)
   - reveal-on-scroll animations
   - order form → WhatsApp handoff
   - floating spice particles on the Order page
   ============================================================ */
(() => {
  'use strict';

  /* ------------------------------------------------------------
     Product catalogue (edit names / prices / descriptions here)
     ------------------------------------------------------------ */
  const PRODUCTS = [
    {
      en: 'Chicken Pickle',
      ta: 'கோழி ஊறுகாய்',
      descEn: "Tender chicken slow-simmered in cold-pressed gingelly oil with Amma's secret masala.",
      descTa: 'அம்மாவின் ரகசிய மசாலாவுடன் நல்லெண்ணெயில் மெதுவாக சமைத்த கோழி ஊறுகாய்.',
      price: 299, heat: 3, badge: 'Best Seller',
      jar: ['#d9542b', '#8f2c10'], garnish: '#ffd166',
    },
    {
      en: 'Country Chicken Pickle',
      ta: 'நாட்டுக்கோழி ஊறுகாய்',
      descEn: 'Free-range nattu kozhi — fiery, rustic and full of village-side character.',
      descTa: 'காரமும் மணமும் நிறைந்த நாட்டுக்கோழி ஊறுகாய் — கிராமத்து ருசி.',
      price: 349, heat: 4, badge: 'Signature',
      jar: ['#b23a1e', '#6e1f0a'], garnish: '#ffb347',
    },
    {
      en: 'Mutton Pickle',
      ta: 'மட்டன் ஊறுகாய்',
      descEn: 'Juicy mutton chunks folded into a bold pepper-garlic masala.',
      descTa: 'மிளகு–பூண்டு மசாலாவில் ஊறிய சுவையான மட்டன் துண்டுகள்.',
      price: 449, heat: 3, badge: 'Premium',
      jar: ['#7c3320', '#48160a'], garnish: '#ffd166',
    },
    {
      en: 'Fish Pickle',
      ta: 'மீன் ஊறுகாய்',
      descEn: 'Boneless seer fish in a tangy, spicy gravy — coastal comfort in a jar.',
      descTa: 'முள் நீக்கிய வஞ்சிர மீன் ஊறுகாய் — கடலோரச் சுவை ஒரு ஜாடியில்.',
      price: 329, heat: 3, badge: 'Coastal',
      jar: ['#e0762f', '#9c4413'], garnish: '#fca311',
    },
    {
      en: 'Prawn Pickle',
      ta: 'இறால் ஊறுகாய்',
      descEn: 'Plump prawns tossed with roasted red chilli, garlic and a whisper of tamarind.',
      descTa: 'வறுத்த மிளகாய், பூண்டு, புளியுடன் சேர்ந்த சுவையான இறால் ஊறுகாய்.',
      price: 399, heat: 4, badge: 'Hot Pick', hot: true,
      jar: ['#e2542f', '#93230f'], garnish: '#ffe8a3',
    },
    {
      en: 'Crab Pickle',
      ta: 'நண்டு ஊறுகாய்',
      descEn: 'A rare, rich delicacy made in small seasonal batches — when it’s gone, it’s gone.',
      descTa: 'பருவத்திற்கு ஏற்ப சிறு அளவில் தயாரிக்கப்படும் அரிய நண்டு ஊறுகாய்.',
      price: 499, heat: 3, badge: 'Limited', hot: true,
      jar: ['#c74a24', '#7a260d'], garnish: '#ffd166',
    },
    {
      en: 'Dry Fish (Karuvadu) Pickle',
      ta: 'கருவாடு ஊறுகாய்',
      descEn: 'Sun-dried fish with deep umami and honest, village-style spice.',
      descTa: 'வெயிலில் காயவைத்த கருவாட்டின் ஆழமான சுவை — பாரம்பரிய கிராமிய முறை.',
      price: 279, heat: 4, badge: 'Classic',
      jar: ['#8a5a26', '#4f2f0e'], garnish: '#ffb347',
    },
    {
      en: 'Quail (Kaadai) Pickle',
      ta: 'காடை ஊறுகாய்',
      descEn: 'A delicate delicacy, slow-fried in ghee and gingelly oil till aromatic.',
      descTa: 'நெய்யும் நல்லெண்ணெயும் சேர்த்து வாசனை வரும் வரை வதக்கிய காடை ஊறுகாய்.',
      price: 429, heat: 2, badge: 'Delicacy',
      jar: ['#c98a2e', '#7d4e0f'], garnish: '#ff8c42',
    },
  ];

  /* ------------------------------------------------------------
     SVG pickle-jar illustration
     ------------------------------------------------------------ */
  function jarSVG(top, bottom, garnish, uid) {
    return `
    <svg viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pickle jar">
      <defs>
        <linearGradient id="fill-${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${top}"/>
          <stop offset="100%" stop-color="${bottom}"/>
        </linearGradient>
        <linearGradient id="glass-${uid}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="rgba(255,255,255,0.35)"/>
          <stop offset="35%" stop-color="rgba(255,255,255,0.05)"/>
          <stop offset="100%" stop-color="rgba(255,255,255,0.18)"/>
        </linearGradient>
      </defs>
      <!-- lid -->
      <rect x="26" y="8" width="68" height="18" rx="7" fill="#b8860b"/>
      <rect x="26" y="8" width="68" height="8" rx="4" fill="#d4a017"/>
      <rect x="30" y="24" width="60" height="5" fill="#8a6508"/>
      <!-- jar body -->
      <path d="M32 30 h56 v10 c8 6 10 14 10 24 v62 c0 12 -9 18 -20 18 H42 c-11 0 -20 -6 -20 -18 V64 c0 -10 2 -18 10 -24 z"
            fill="rgba(210,235,255,0.13)" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
      <!-- pickle fill -->
      <path d="M34 52 h52 c6 4 8 8 8 14 v58 c0 9 -7 14 -16 14 H42 c-9 0 -16 -5 -16 -14 V66 c0 -6 2 -10 8 -14 z"
            fill="url(#fill-${uid})"/>
      <!-- chunky bits -->
      <circle cx="45" cy="80" r="7" fill="${bottom}" opacity="0.85"/>
      <circle cx="68" cy="95" r="9" fill="${top}" opacity="0.6"/>
      <circle cx="80" cy="72" r="6" fill="${bottom}" opacity="0.7"/>
      <circle cx="55" cy="112" r="8" fill="${top}" opacity="0.5"/>
      <circle cx="38" cy="100" r="5" fill="${bottom}" opacity="0.8"/>
      <!-- garnish: chilli + curry leaves -->
      <path d="M60 60 q10 -4 16 2 q-8 6 -16 -2" fill="${garnish}"/>
      <path d="M40 65 q-8 -6 -14 0 q7 5 14 0" fill="#3f7d34"/>
      <path d="M74 115 q9 -3 13 3 q-7 5 -13 -3" fill="#3f7d34"/>
      <!-- oil line -->
      <rect x="28" y="56" width="64" height="5" rx="2.5" fill="rgba(255,196,70,0.55)"/>
      <!-- glass shine -->
      <path d="M32 30 h56 v10 c8 6 10 14 10 24 v62 c0 12 -9 18 -20 18 H42 c-11 0 -20 -6 -20 -18 V64 c0 -10 2 -18 10 -24 z"
            fill="url(#glass-${uid})"/>
      <path d="M36 44 q-4 22 -2 78" stroke="rgba(255,255,255,0.5)" stroke-width="4" stroke-linecap="round" fill="none"/>
    </svg>`;
  }

  function heatDots(n) {
    let s = '<div class="heat" title="Spice level">';
    for (let i = 1; i <= 5; i++) s += `<i class="${i <= n ? 'on' : ''}"></i>`;
    return s + '</div>';
  }

  const grid = document.getElementById('productGrid');
  if (grid) {
    grid.innerHTML = PRODUCTS.map((p, i) => `
      <article class="product-card glass reveal delay-${i % 4 === 0 ? '' : (i % 4)}">
        <span class="badge ${p.hot ? 'hot' : ''}">${p.badge}</span>
        <div class="jar-wrap">${jarSVG(p.jar[0], p.jar[1], p.garnish, i)}</div>
        <h3>${p.en}</h3>
        <div class="name-ta ta">${p.ta}</div>
        <p class="desc">${p.descEn}</p>
        <p class="desc-ta ta">${p.descTa}</p>
        ${heatDots(p.heat)}
        <div class="card-foot">
          <span class="price">₹${p.price} <small>/ 250g</small></span>
          <a class="mini-order" href="order.html?pickle=${encodeURIComponent(p.en)}">Order →</a>
        </div>
      </article>
    `).join('');
  }

  // populate the pickle <select> on the order page
  const pickleSelect = document.getElementById('pickleSelect');
  if (pickleSelect) {
    PRODUCTS.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.en;
      opt.textContent = `${p.en} — ${p.ta} (₹${p.price}/250g)`;
      pickleSelect.appendChild(opt);
    });
    const pre = new URLSearchParams(location.search).get('pickle');
    if (pre) pickleSelect.value = pre;
  }

  /* ------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------ */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ------------------------------------------------------------
     Order form → opens WhatsApp with a pre-filled message
     (change WHATSAPP number below to the business number)
     ------------------------------------------------------------ */
  const WHATSAPP = '919876543210'; // TODO: replace with the real number (country code + number, digits only)

  const form = document.getElementById('orderForm');
  if (form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const lines = [
        '🫙 *New order — URAL FOODS*',
        `👤 Name: ${data.get('name')}`,
        `📞 Phone: ${data.get('phone')}`,
        `🥘 Pickle: ${data.get('pickle')}`,
        `⚖️ Quantity: ${data.get('qty')}`,
        `📍 Address: ${data.get('address')}`,
        data.get('message') ? `📝 Note: ${data.get('message')}` : '',
      ].filter(Boolean);
      const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(url, '_blank', 'noopener');
    });
  }

  /* ------------------------------------------------------------
     Floating spice particles on the Order page
     ------------------------------------------------------------ */
  const spiceWrap = document.querySelector('.spices');
  if (spiceWrap) {
    const glyphs = ['🌶️', '🧄', '🍋', '🌿', '🫙', '🧅', '✨'];
    for (let i = 0; i < 16; i++) {
      const s = document.createElement('span');
      s.textContent = glyphs[i % glyphs.length];
      s.style.left = (Math.random() * 100) + 'vw';
      s.style.animationDuration = (14 + Math.random() * 16) + 's';
      s.style.animationDelay = (-Math.random() * 20) + 's';
      s.style.fontSize = (0.9 + Math.random() * 1.1) + 'rem';
      spiceWrap.appendChild(s);
    }
  }
})();
