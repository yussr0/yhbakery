/* ==========================================================================
   YH Bakery — data layer (all products, copy and config live here)
   Source: https://yhbakery.vercel.app  (content read from the live site)
   Items marked "ASSUMED" were not visible on the live site — edit them here.
   ========================================================================== */
(function () {
  var REMOTE = 'https://yhbakery.vercel.app';

  var config = {
    phone: '0555 12 34 56',
    phoneHref: 'tel:+213555123456',
    email: 'hello@yhbakery.dz',
    instagram: '@yhbakery',
    freeDeliveryOver: 4000,   // "Free delivery over 4,000 DA in December"
    deliveryFee: 400,         // ASSUMED — live site fee not visible
    boxNineDiscount: 0.10,    // "10% off every box of nine through December 31"
    promoEnds: 'December 31',
    cateringNoticeHours: 48,
    supportHours: 'Saturday to Thursday, 09:00 to 19:00',
    timeSlots: ['10:00 – 12:00', '12:00 – 14:00', '14:00 – 16:00', '16:00 – 18:00'] // ASSUMED
  };

  var categories = [
    { id: 'all', label: 'Everything' },
    { id: 'brownies', label: 'Brownies' },
    { id: 'cookies', label: 'Cookies' },
    { id: 'cakes', label: 'Cakes' },
    { id: 'drinks', label: 'Drinks' },
    { id: 'cups', label: 'Cups & jars' }
  ];

  var DEFAULT_ALLERGENS = 'Made in a home kitchen that handles peanuts and tree nuts. Ask us about ingredients before you order.';

  var products = [
    { slug: 'classic-fudge', name: 'Classic Fudge', price: 250, category: 'brownies', badge: 'Bestseller', desc: '70% dark chocolate, crackly top, gooey middle', image: 'classic.png', nuts: false,
      long: 'A brownie made with 70% dark chocolate, brown sugar, and a lot of butter. It comes out of the oven a minute early so the middle stays dense and fudgy under a thin crackle.',
      allergens: 'Contains wheat, eggs, and dairy. Nut-free kitchen line.' },
    { slug: 'salted-caramel', name: 'Salted Caramel', price: 300, category: 'brownies', badge: '', desc: 'Brown-sugar caramel with flaky sea salt', image: 'caramel.png', nuts: false },
    { slug: 'peanut-butter-swirl', name: 'Peanut Butter Swirl', price: 300, category: 'brownies', badge: '', desc: 'Roasted peanut butter marbled through fudge', image: 'peanut.png', nuts: true, allergens: 'Contains peanuts. ' + DEFAULT_ALLERGENS },
    { slug: 'raspberry-cheesecake', name: 'Raspberry Cheesecake', price: 350, category: 'brownies', badge: '', desc: 'Tangy cream cheese swirl with fresh berries', image: 'raspberry.png', nuts: false },
    { slug: 'espresso-ganache', name: 'Espresso Ganache', price: 300, category: 'brownies', badge: '', desc: 'Extra-dark base, silky ganache, cocoa dust', image: 'espresso.png', nuts: false },
    { slug: 'brown-butter-blondie', name: 'Brown Butter Blondie', price: 280, category: 'brownies', badge: '', desc: 'White chocolate and almonds', image: 'blondie.png', nuts: true, allergens: 'Contains almonds. ' + DEFAULT_ALLERGENS },
    { slug: 'chunk-and-salt', name: 'Chunk & Salt Cookie', price: 220, category: 'cookies', badge: 'Bestseller', desc: 'Pools of dark chocolate with flaky sea salt', image: 'chunk-cookie.png', nuts: false },
    { slug: 'triple-chocolate', name: 'Triple Chocolate Cookie', price: 250, category: 'cookies', badge: '', desc: 'Cocoa dough with dark, milk, and white chunks', image: 'triple-cookie.png', nuts: false },
    { slug: 'birthday-cake-cookie', name: 'Birthday Cake Cookie', price: 220, category: 'cookies', badge: 'New', desc: 'Vanilla, white chocolate, and lots of sprinkles', image: 'birthday-cookie.png', nuts: false },
    { slug: 'fudge-layer-cake', name: 'Fudge Layer Cake', price: 450, category: 'cakes', badge: '', desc: 'Four layers of dark chocolate and ganache', image: 'fudge-cake.png', nuts: false },
    { slug: 'pink-velvet-cake', name: 'Pink Velvet Cake', price: 450, category: 'cakes', badge: '', desc: 'Raspberry sponge with cream cheese frosting', image: 'pink-velvet.png', nuts: false },
    { slug: 'cold-brew', name: 'House Cold Brew', price: 300, category: 'drinks', badge: '', desc: '18-hour steep, chocolatey and low acid', image: 'cold-brew.png', nuts: false },
    { slug: 'hot-chocolate', name: 'Torched Hot Chocolate', price: 350, category: 'drinks', badge: '', desc: 'Melted dark chocolate with toasted marshmallow', image: 'hot-chocolate.png', nuts: false },
    { slug: 'brownie-sundae-cup', name: 'Brownie Sundae Cup', price: 500, category: 'cups', badge: '', desc: 'Warm brownie chunks, vanilla, hot fudge', image: 'brownie-sundae.png', nuts: false },
    { slug: 'chocolate-mousse-jar', name: 'Chocolate Mousse Jar', price: 400, category: 'cups', badge: '', desc: 'Dark mousse, cream, shavings', image: 'mousse-jar.png', nuts: false }
  ];

  // Weekly menu (Dec 1–7) — the eight items on the homepage
  var weekly = ['classic-fudge', 'salted-caramel', 'raspberry-cheesecake', 'chunk-and-salt', 'birthday-cake-cookie', 'fudge-layer-cake', 'cold-brew', 'brownie-sundae-cup'];

  /* Option groups.  Classic Fudge: "How many" (4-pack +700, Half dozen +1,100) and "Serve it".
     ASSUMED: the same groups apply to every brownie / cookie. Other categories have none. */
  var HOW_MANY = { id: 'howmany', label: 'How many', choices: [
    { label: 'Single', add: 0 }, { label: '4-pack', add: 700 }, { label: 'Half dozen', add: 1100 } ] };
  var SERVE_IT = { id: 'serve', label: 'Serve it', choices: [
    { label: 'Room temp', add: 0 }, { label: 'Warmed up', add: 0 } ] };
  var optionsByCategory = {
    brownies: [HOW_MANY, SERVE_IT], cookies: [HOW_MANY, SERVE_IT], cakes: [], drinks: [], cups: []
  };

  // Box builder — "Loaded" filter membership is ASSUMED (flavors with add-ins)
  var boxFlavors = ['classic-fudge', 'salted-caramel', 'peanut-butter-swirl', 'raspberry-cheesecake', 'espresso-ganache', 'brown-butter-blondie'];
  var boxLoaded = ['salted-caramel', 'peanut-butter-swirl', 'raspberry-cheesecake', 'brown-butter-blondie'];

  var reviews = [
    { name: 'Amina B.', city: 'Algiers', date: 'November 2026', item: 'Box of 9', text: 'Ordered a box of nine for my sister’s engagement and it sold out in ten minutes. The salted caramel was excellent and the packing was good.' },
    { name: 'Yacine M.', city: 'Blida', date: 'November 2026', item: 'Classic Fudge 6-pack', text: 'The best brownies I’ve had, gooey in the middle. Delivery was on time and the rider called ahead.' },
    { name: 'Sarah K.', city: 'Oran', date: 'October 2026', item: 'Fudge Layer Cake, whole', text: 'Rich and moist, and a hit at the birthday. A bit too sweet for my mother, but the kids wanted seconds.' },
    { name: 'Karim D.', city: 'Algiers', date: 'October 2026', item: 'Office catering box', text: 'We order weekly for the office. Always fresh and consistently good. The chunk & salt cookie is my favourite.' },
    { name: 'Lina H.', city: 'Tipaza', date: 'September 2026', item: 'Raspberry Cheesecake 4-pack', text: 'So kind and quick to reply on Instagram, and they added a birthday note without being asked.' },
    { name: 'Nadir S.', city: 'Boumerdès', date: 'September 2026', item: 'Pink Velvet Cake slices', text: 'Good taste and fair prices for homemade, and pickup was easy. I wish there were more cake flavours, but I loved the pink velvet.' }
  ];
  var rating = { average: 4.7, count: 6 };

  // FAQ — questions are from the live site; ANSWERS were not extractable, so they are written
  // from facts stated elsewhere on the site. Replace with your original answers if different.
  var faq = [
    { q: 'How fresh are the brownies?', a: 'Every pan is baked the morning it goes out, and we never sell yesterday’s batch.' },
    { q: 'How does delivery work?', a: 'We deliver to your door and the rider calls ahead. Delivery is free on orders over 4,000 DA all December. Order 24 hours ahead.' },
    { q: 'Can I order for pickup?', a: 'Yes. Choose pickup at checkout and collect from our kitchen at the time you pick.' },
    { q: 'Do you have gluten-free, vegan or nut-free options?', a: 'Use the “Nut-free only” filter on the menu to see nut-free items. Our home kitchen handles peanuts and tree nuts, so message us before ordering if you have an allergy. Ask us about gluten-free and vegan options.' },
    { q: 'How long do brownies keep?', a: 'They are best the day they are baked. Message us if you need storage tips for a larger order.' },
    { q: 'How much notice do you need for catering?', a: 'We need 48 hours’ notice. A coordinator sends your quote within one business day.' }
  ];

  var catering = [
    { id: 'office-box', name: 'The Office Box', pieces: '24 pieces', serves: 'serves 12–20', price: 6500,
      items: ['24 brownies and cookies, cut in half', 'Allergy labels on every flavor', 'Napkins and serving tongs'] },
    { id: 'party-spread', name: 'The Party Spread', pieces: '48 pieces', serves: 'serves 25–40', price: 12500,
      items: ['48 pieces across 6 flavors', 'One whole 20 cm cake', 'Free delivery within 15 km'] },
    { id: 'celebration-table', name: 'The Celebration Table', pieces: '100+ pieces', serves: 'serves 60–120', price: 25000,
      items: ['Custom flavor mix with ribbons', 'Two whole cakes', 'A styled table setup', 'A dedicated event coordinator'] }
  ];

  var timeline = [
    { year: '2019', text: 'One pan and one home oven made brownies for family birthdays. Every tray sold out.' },
    { year: '2020', text: 'Neighbors and friends began ordering, and home delivery started.' },
    { year: '2022', text: 'Orders moved to Instagram, and the Build-a-Box was created after a customer request.' },
    { year: '2024', text: 'Catering for weddings, engagements, and Eid gatherings passed 300 events.' }
  ];
  var values = [
    { title: 'Baked this morning', text: 'Every pan is baked before doors open, never from the previous day’s batch.' },
    { title: 'Real ingredients', text: 'Real butter, fresh farm eggs, and good dark chocolate.' },
    { title: 'Every piece is a corner', text: 'Pans are scored so each brownie has a crisp edge and a gooey middle.' }
  ];
  var giftAmounts = [2000, 5000, 10000];
  var topics = ['An order I placed', 'Catering or events', 'Allergies & ingredients', 'Gift cards & rewards', 'Press or partnerships', 'Something else'];

  // ----- helpers -----
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' DA'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function bySlug(slug) { return products.filter(function (p) { return p.slug === slug; })[0]; }
  function catLabel(id) { var c = categories.filter(function (x) { return x.id === id; })[0]; return c ? c.label : id; }
  function optionsFor(p) { return optionsByCategory[p.category] || []; }
  // Local copy first (assets/…); falls back to the live site if the file is not downloaded yet.
  function assetPath(rel) { return rel.indexOf('products/') === 0 ? 'assets/' + rel : 'assets/images/' + rel; }
  function remotePath(rel) { return REMOTE + '/images/' + rel; }
  function img(rel, alt, cls, extra) {
    return '<img class="' + (cls || '') + '" src="' + assetPath(rel) + '" alt="' + esc(alt) + '" loading="lazy" ' + (extra || '') +
      ' onerror="this.onerror=null;this.src=\'' + remotePath(rel) + '\'">';
  }
  function imgNow(rel, alt, cls, extra) { return img(rel, alt, cls, 'fetchpriority="high" ' + (extra || '')).replace('loading="lazy"', 'loading="eager"'); }
  function productImg(p) { return 'products/' + p.image; }

  window.YH = { config: config, categories: categories, products: products, weekly: weekly, optionsFor: optionsFor,
    boxFlavors: boxFlavors, boxLoaded: boxLoaded, reviews: reviews, rating: rating, faq: faq, catering: catering,
    timeline: timeline, values: values, giftAmounts: giftAmounts, topics: topics,
    fmt: fmt, esc: esc, bySlug: bySlug, catLabel: catLabel, img: img, imgNow: imgNow, productImg: productImg, remote: REMOTE };
})();
