import db from '../models/index.js';

const {
  user: User,
  category: Category,
  product: Product,
  policy: Policy,
  homepageSection: HomepageSection,
  brandNote: BrandNote,
  shipping: Shipping,
  setting: Setting,
} = db;

export const seedInitialData = async () => {
  try {
    // 1. Seed default Admin user
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@modst.in').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
    const adminExists = await User.findOne({ email: adminEmail });
    if (!adminExists) {
      await User.create({
        name: 'MODST Owner',
        email: adminEmail,
        password: adminPassword,
        role: 'owner',
        isActive: true,
      });
      console.log(`[Seeder] Admin user seeded: ${adminEmail}`);
    }

    // 2. Seed default Categories
    if ((await Category.countDocuments()) === 0) {
      await Category.insertMany([
        {
          name: 'Parfum',
          slug: 'parfum',
          description: 'Explore personal fragrance, made for everyday expression.',
          mediaUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
          mediaType: 'image',
          sortOrder: 1,
        },
        {
          name: 'Solid Stick Perfume',
          slug: 'solid-stick-perfume',
          description: 'A pocket-sized ritual, made to move with you.',
          mediaUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=80',
          mediaType: 'image',
          sortOrder: 2,
        },
        {
          name: 'Candle',
          slug: 'candle',
          description: 'Small rituals for slower evenings and softer mornings.',
          mediaUrl: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80',
          mediaType: 'image',
          sortOrder: 3,
        },
      ]);
      console.log('[Seeder] Default categories seeded.');
    }

    // 3. Seed default Products (matching MODST storefront catalogue)
    if ((await Product.countDocuments()) === 0) {
      const cats = await Category.find({});
      const catByName = Object.fromEntries(cats.map((c) => [c.name, c._id]));
      await Product.insertMany([
        {
          name: 'Cocoa Hour',
          slug: 'cocoa-hour',
          sku: 'MOD-PF-001',
          category: catByName['Parfum'],
          categoryName: 'Parfum',
          fragranceFamily: 'Gourmand',
          price: 999,
          stockQuantity: 30,
          status: 'active',
          isFeatured: true,
          description: 'A warm, edible-feeling gourmand that wraps the day in soft sweetness. A little indulgence, whenever you need it.',
          wearTime: 'Pulse points',
          lastingHours: '6–8 hours',
          productType: 'Eau de Parfum',
          specifications: ['Vegan', 'Skin friendly', 'All Day Wear', 'Fragrance Family'],
          primaryImage: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80',
          images: [
            'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
          ],
          notes: [
            { name: 'Cocoa', desc: 'A deep, velvety warmth with a softly bittersweet edge.', img: 'https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=400&q=80' },
            { name: 'Vanilla', desc: 'Creamy sweetness that rounds the fragrance beautifully.', img: 'https://images.unsplash.com/photo-1599909533730-f9d5c9c8e5b4?auto=format&fit=crop&w=400&q=80' },
            { name: 'Soft Musk', desc: 'A clean, close-to-skin finish that feels comforting.', img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80' },
          ],
          sortOrder: 1,
        },
        {
          name: 'Sugar Veil',
          slug: 'sugar-veil',
          sku: 'MOD-PF-002',
          category: catByName['Parfum'],
          categoryName: 'Parfum',
          fragranceFamily: 'Gourmand',
          price: 999,
          stockQuantity: 25,
          status: 'active',
          isFeatured: true,
          description: 'Sweet, smooth and quietly addictive. Made for little moments of everyday pleasure.',
          wearTime: 'Pulse points',
          lastingHours: '6–8 hours',
          productType: 'Eau de Parfum',
          specifications: ['Vegan', 'Skin friendly', 'Fragrance Family'],
          primaryImage: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=80',
          images: ['https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=80'],
          notes: [
            { name: 'Praline', desc: 'Toasty, nutty sweetness with a delicious warmth.', img: 'https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=400&q=80' },
            { name: 'Vanilla', desc: 'A creamy note that softens the blend.', img: 'https://images.unsplash.com/photo-1599909533730-f9d5c9c8e5b4?auto=format&fit=crop&w=400&q=80' },
            { name: 'Amber', desc: 'A warm, resinous base that adds depth.', img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80' },
          ],
          sortOrder: 2,
        },
        {
          name: 'Blue Hour',
          slug: 'blue-hour',
          sku: 'MOD-PF-003',
          category: catByName['Parfum'],
          categoryName: 'Parfum',
          fragranceFamily: 'Fresh',
          price: 999,
          stockQuantity: 28,
          status: 'active',
          isFeatured: true,
          description: 'Airy citrus and a crisp, clean finish inspired by the calm just after sunrise.',
          wearTime: 'Pulse points',
          lastingHours: '6–8 hours',
          productType: 'Eau de Parfum',
          specifications: ['Vegan', 'Skin friendly', 'All Day Wear', 'Fragrance Family'],
          primaryImage: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=80',
          images: ['https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=80'],
          notes: [
            { name: 'Bergamot', desc: 'Bright citrus with a subtle green sparkle.', img: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=400&q=80' },
            { name: 'Green Leaves', desc: 'A fresh, breezy green character.', img: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=400&q=80' },
            { name: 'Clean Musk', desc: 'Soft, transparent and quietly comforting.', img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80' },
          ],
          sortOrder: 3,
        },
        {
          name: 'Petal Theory',
          slug: 'petal-theory',
          sku: 'MOD-PF-004',
          category: catByName['Parfum'],
          categoryName: 'Parfum',
          fragranceFamily: 'Floral',
          price: 999,
          stockQuantity: 20,
          status: 'active',
          isFeatured: true,
          description: 'Petals in soft light: delicate florals balanced with a tender, musky dry-down.',
          wearTime: 'Pulse points',
          lastingHours: '6–8 hours',
          productType: 'Eau de Parfum',
          specifications: ['Vegan', 'Skin friendly', 'Fragrance Family'],
          primaryImage: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80',
          images: ['https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80'],
          notes: [
            { name: 'Jasmine', desc: 'A luminous floral note with a gentle, creamy feel.', img: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=400&q=80' },
            { name: 'Rose Petals', desc: 'Soft, fresh petals with a romantic character.', img: 'https://images.unsplash.com/photo-1494972308805-463bc619d34e?auto=format&fit=crop&w=400&q=80' },
            { name: 'White Musk', desc: 'A sheer base that keeps the floral feeling modern.', img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80' },
          ],
          sortOrder: 4,
        },
        {
          name: 'Pepper Coast',
          slug: 'pepper-coast',
          sku: 'MOD-PF-005',
          category: catByName['Parfum'],
          categoryName: 'Parfum',
          fragranceFamily: 'Spicy',
          price: 999,
          stockQuantity: 22,
          status: 'active',
          isFeatured: true,
          description: 'A brisk opening with a peppery edge, settling into warm woods and skin-close softness.',
          wearTime: 'Pulse points',
          lastingHours: '6–8 hours',
          productType: 'Eau de Parfum',
          specifications: ['Vegan', 'All Day Wear', 'Fragrance Family'],
          primaryImage: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
          images: ['https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80'],
          notes: [
            { name: 'Pink Pepper', desc: 'Sparkling spice that brings energy to the opening.', img: 'https://images.unsplash.com/photo-1599909533730-f9d5c9c8e5b4?auto=format&fit=crop&w=400&q=80' },
            { name: 'Cedarwood', desc: 'Dry, elegant woods with a grounded character.', img: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=400&q=80' },
            { name: 'Amber Woods', desc: 'A warm base that leaves a soft trail.', img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80' },
          ],
          sortOrder: 5,
        },
        {
          name: 'Ember Skin',
          slug: 'ember-skin',
          sku: 'MOD-PF-006',
          category: catByName['Parfum'],
          categoryName: 'Parfum',
          fragranceFamily: 'Spicy',
          price: 999,
          stockQuantity: 18,
          status: 'active',
          description: 'Comforting spice, soft woods and a warm, understated finish.',
          wearTime: 'Pulse points',
          lastingHours: '6–8 hours',
          productType: 'Eau de Parfum',
          specifications: ['Vegan', 'Skin friendly', 'Fragrance Family'],
          primaryImage: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=80',
          images: ['https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=80'],
          notes: [
            { name: 'Cardamom', desc: 'Aromatic spice with a smooth, fresh lift.', img: 'https://images.unsplash.com/photo-1599909533730-f9d5c9c8e5b4?auto=format&fit=crop&w=400&q=80' },
            { name: 'Sandalwood', desc: 'Creamy woods that feel warm and polished.', img: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=400&q=80' },
            { name: 'Musk', desc: 'A soft, intimate finish that sits close to skin.', img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80' },
          ],
          sortOrder: 6,
        },
        {
          name: 'Cloud Pocket',
          slug: 'cloud-pocket',
          sku: 'MOD-SS-001',
          category: catByName['Solid Stick Perfume'],
          categoryName: 'Solid Stick Perfume',
          fragranceFamily: 'Musky',
          price: 699,
          stockQuantity: 35,
          status: 'active',
          description: 'A soft skin scent in a pocket-sized solid stick. Swipe onto pulse points or collarbones for an easy refresh.',
          wearTime: 'Pulse points & collarbones',
          lastingHours: '4–6 hours',
          productType: 'Solid Stick Perfume',
          specifications: ['Vegan', 'Skin friendly', 'Travel Friendly', 'Fragrance Family'],
          primaryImage: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=80',
          images: ['https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=80'],
          notes: [
            { name: 'Cotton Musk', desc: 'Clean, airy softness with a just-washed feeling.', img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80' },
            { name: 'Iris', desc: 'Powdery elegance with a gentle, cool touch.', img: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=400&q=80' },
            { name: 'Soft Woods', desc: 'A quiet woody base that feels close to skin.', img: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=400&q=80' },
          ],
          sortOrder: 7,
        },
        {
          name: 'Spiced Linen',
          slug: 'spiced-linen',
          sku: 'MOD-SS-002',
          category: catByName['Solid Stick Perfume'],
          categoryName: 'Solid Stick Perfume',
          fragranceFamily: 'Musky',
          price: 699,
          stockQuantity: 30,
          status: 'active',
          description: 'Fresh linen meets gentle spice in a portable, skin-friendly fragrance ritual.',
          wearTime: 'Pulse points & collarbones',
          lastingHours: '4–6 hours',
          productType: 'Solid Stick Perfume',
          specifications: ['Vegan', 'Skin friendly', 'Travel Friendly', 'Fragrance Family'],
          primaryImage: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=80',
          images: ['https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=80'],
          notes: [
            { name: 'Linen Accord', desc: 'Crisp, clean and light, like freshly aired fabric.', img: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=400&q=80' },
            { name: 'Black Pepper', desc: 'A fine spark of spice to brighten the scent.', img: 'https://images.unsplash.com/photo-1599909533730-f9d5c9c8e5b4?auto=format&fit=crop&w=400&q=80' },
            { name: 'White Musk', desc: 'A soft, airy base with a comforting finish.', img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80' },
          ],
          sortOrder: 8,
        },
        {
          name: 'Silent Rituals',
          slug: 'silent-rituals',
          sku: 'MOD-CD-001',
          category: catByName['Candle'],
          categoryName: 'Candle',
          fragranceFamily: 'Silent Rituals',
          price: 799,
          stockQuantity: 24,
          status: 'active',
          markAsFragile: true,
          fragileHandlingFee: 35,
          weightGrams: 350,
          description: 'A gentle glow for the moments when you want the world to quieten down.',
          wearTime: 'At home',
          lastingHours: 'Approx. 30–40 hours',
          productType: 'Scented Candle',
          specifications: ['Vegan', 'Fragrance Family'],
          primaryImage: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80',
          images: ['https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80'],
          notes: [
            { name: 'Soft Woods', desc: 'A grounding woody atmosphere.', img: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=400&q=80' },
            { name: 'Amber', desc: 'Warm, glowing depth for slow evenings.', img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80' },
            { name: 'Vanilla', desc: 'A smooth note that brings a feeling of comfort.', img: 'https://images.unsplash.com/photo-1599909533730-f9d5c9c8e5b4?auto=format&fit=crop&w=400&q=80' },
          ],
          sortOrder: 9,
        },
        {
          name: 'Meditation Rituals',
          slug: 'meditation-rituals',
          sku: 'MOD-CD-002',
          category: catByName['Candle'],
          categoryName: 'Candle',
          fragranceFamily: 'Meditation Rituals',
          price: 799,
          stockQuantity: 24,
          status: 'active',
          markAsFragile: true,
          fragileHandlingFee: 35,
          weightGrams: 350,
          description: 'A considered candle for breathwork, reflection and unhurried pauses.',
          wearTime: 'At home',
          lastingHours: 'Approx. 30–40 hours',
          productType: 'Scented Candle',
          specifications: ['Vegan', 'Fragrance Family'],
          primaryImage: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=900&q=80',
          images: ['https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=900&q=80'],
          notes: [
            { name: 'Sandalwood', desc: 'Creamy woods with a meditative calm.', img: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=400&q=80' },
            { name: 'Herbal Greens', desc: 'A green, gently aromatic atmosphere.', img: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=400&q=80' },
            { name: 'Musk', desc: 'Softness that settles into the room.', img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80' },
          ],
          sortOrder: 10,
        },
      ]);
      console.log('[Seeder] Default MODST products seeded.');
    }

    // 4. Seed default Policies
    if ((await Policy.countDocuments()) === 0) {
      await Policy.insertMany([
        {
          policyKey: 'terms',
          title: 'Terms & Conditions',
          content: 'These Terms & Conditions govern your use of the modst website and purchases made through it. Please review product details, pricing, and order information carefully before placing an order. Orders are subject to availability and confirmation. For questions, contact hello@modst.in.',
          isPublished: true,
        },
        {
          policyKey: 'refund',
          title: 'Refund Policies',
          content: 'Please contact modst support at hello@modst.in if your order arrives damaged, incorrect, or has another eligible issue. Share your order number and clear photos where relevant. Approved refunds are processed through the original payment method when possible.',
          isPublished: true,
        },
        {
          policyKey: 'shipping',
          title: 'Shipping Policies',
          content: 'Orders are processed after confirmation, subject to product availability. Estimated delivery is typically 3–7 business days after dispatch, depending on location and courier service. Tracking details are shared once dispatched.',
          isPublished: true,
        },
        {
          policyKey: 'privacy',
          title: 'Privacy Policy',
          content: 'modst uses the information you provide, such as your name, contact details, delivery address, and order information, to process purchases, provide customer support, and share relevant order updates. For privacy requests, contact hello@modst.in.',
          isPublished: true,
        },
      ]);
      console.log('[Seeder] Default policies seeded.');
    }

    // 5. Seed default Homepage sections
    if ((await HomepageSection.countDocuments()) === 0) {
      await HomepageSection.insertMany([
        {
          sectionKey: 'hero',
          eyebrow: 'A quieter kind of everyday',
          title: 'Find your\nown atmosphere.',
          body: 'Fragrance for the moments that make a day yours. Thoughtfully made for skin, space, and everything in between.',
          mediaUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=85',
          mediaType: 'image',
          sortOrder: 1,
          isPublished: true,
        },
        {
          sectionKey: 'spotlight',
          eyebrow: 'the modst signatures',
          title: 'Find your kind of scent.',
          mediaUrl: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=2200&q=85',
          mediaType: 'image',
          sortOrder: 2,
          isPublished: true,
        },
        {
          sectionKey: 'compare',
          eyebrow: '01 / A closer look',
          title: 'The product, in focus.',
          body: 'Drag the handle across the image to reveal more.',
          mediaUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1600&q=85',
          secondaryMediaUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1600&q=85',
          meta: { leftLabel: 'The details', rightLabel: 'The ritual' },
          sortOrder: 3,
          isPublished: true,
        },
        {
          sectionKey: 'feature',
          title: 'Make space for your senses.',
          mediaUrl: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=2000&q=85',
          mediaType: 'image',
          sortOrder: 4,
          isPublished: true,
        },
        {
          sectionKey: 'skinritual',
          eyebrow: 'skin, scent & ritual',
          title: 'A little care, close to skin.',
          body: 'Thoughtful fragrance rituals made for the everyday.',
          meta: {
            rows: [
              { label: 'Designed for', value: 'Everyday skin rituals' },
              { label: 'The feeling', value: 'Soft, personal, close' },
            ],
          },
          sortOrder: 5,
          isPublished: true,
        },
      ]);
      console.log('[Seeder] Default homepage sections seeded.');
    }

    // Ensure collection hero banner sections exist for existing databases too
    const collectionBannerSections = [
      {
        sectionKey: 'find_your_format',
        eyebrow: 'Shop by format',
        title: 'Find your format',
        subtitle: 'Choose the ritual that fits your day.',
        body: 'Choose the ritual that fits your day.',
        mediaUrl: '',
        mediaType: 'image',
        sortOrder: 6,
        isPublished: true,
      },
      {
        sectionKey: 'find_your_scent',
        eyebrow: 'Shop by scent',
        title: 'Find your scent',
        subtitle: 'Follow the notes you love.',
        body: 'Follow the notes you love.',
        mediaUrl: '',
        mediaType: 'image',
        sortOrder: 7,
        isPublished: true,
      },
    ];
    for (const sec of collectionBannerSections) {
      await HomepageSection.findOneAndUpdate(
        { sectionKey: sec.sectionKey },
        { $setOnInsert: sec },
        { upsert: true }
      );
    }

    // 6. Seed default Brand Note
    if ((await BrandNote.countDocuments()) === 0) {
      await BrandNote.create({
        eyebrow: '03 / Notes & nuances',
        title: 'A closer story in every note.',
        description: 'Explore the textures, ingredients and little details that make a fragrance feel personal.',
        topNotes: 'The first impression',
        heartNotes: 'The heart of the fragrance',
        baseNotes: 'The lasting signature',
        imageOneUrl: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1000&q=85',
        imageTwoUrl: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1000&q=85',
        sortOrder: 1,
        isPublished: true,
      });
      console.log('[Seeder] Default brand note seeded.');
    }

    // 7. Seed default Shipping config
    if ((await Shipping.countDocuments()) === 0) {
      await Shipping.create({});
      console.log('[Seeder] Default shipping config seeded.');
    }

    // 8. Seed default Store Settings
    if ((await Setting.countDocuments()) === 0) {
      await Setting.insertMany([
        {
          key: 'brand_info',
          group: 'brand',
          isPublic: true,
          value: {
            about: 'modst is built around the belief that fragrance belongs in everyday life: on your skin, in your space, and in the little rituals that bring you back to yourself. We explore scent through parfum, solid stick perfume, and candles, with an emphasis on considered experiences and approachable design.',
            office: 'modst Studio\nIndia\nEmail: hello@modst.in\nOffice hours: Monday–Friday, 10:00 AM–6:00 PM IST',
            email: 'hello@modst.in',
            hours: 'Monday–Friday, 10 AM–6 PM IST',
          },
        },
        {
          key: 'media_layout',
          group: 'appearance',
          isPublic: true,
          value: { mediaRatio: '4/5', mediaFit: 'cover' },
        },
      ]);
      console.log('[Seeder] Default store settings seeded.');
    }
  } catch (error) {
    console.error(`[Seeder] Error: ${error.message}`);
  }
};
