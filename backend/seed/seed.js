require('dotenv').config();
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Business = require('../models/Business');
const Review = require('../models/Review');
const Lead = require('../models/Lead');
const VisitLog = require('../models/VisitLog');
const City = require('../models/City');
const Banner = require('../models/Banner');
const LocalBrand = require('../models/LocalBrand');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const { ensureDefaultCities } = require('../controllers/cityController');

async function seedData() {
  try {
    const conn = await connectDB();
    console.log('Connected to DB for seeding:', conn.name);

    // Clear existing collections
    console.log('Clearing existing data for a fresh start...');
    await User.deleteMany({});
    await Category.deleteMany({});
    await Business.deleteMany({});
    await Review.deleteMany({});
    await Lead.deleteMany({});
    await VisitLog.deleteMany({});
    await City.deleteMany({});
    await Banner.deleteMany({});
    await LocalBrand.deleteMany({});
    await SubscriptionPlan.deleteMany({});
    await ensureDefaultCities();

    // 1. Create Default Users
    console.log('Creating Admin, Business Owners, and User accounts...');
    const admin = await User.create({
      name: 'Shimoga Service Admin',
      email: 'admin@shimogaservice.com',
      password: 'admin123',
      role: 'admin',
      phone: '+91 94481 00001',
    });

    const user1 = await User.create({
      name: 'Ramesh Kumar',
      email: 'user@gmail.com',
      password: 'user123',
      role: 'user',
      phone: '+91 98451 23456',
    });

    const ownerManipal = await User.create({
      name: 'Dr. Suresh Rao (Manipal Admin)',
      email: 'owner@manipal.com',
      password: 'owner123',
      role: 'business',
      phone: '+91 81822 55500',
    });

    const ownerMeenakshi = await User.create({
      name: 'Naveen Hegde (Meenakshi Bhavan)',
      email: 'owner@meenakshi.com',
      password: 'owner123',
      role: 'business',
      phone: '+91 81822 77700',
    });

    const ownerSahyadriSpa = await User.create({
      name: 'Ananya Bhat (Sahyadri Spa)',
      email: 'owner@sahyadrispa.com',
      password: 'owner123',
      role: 'business',
      phone: '+91 97412 88899',
    });

    const ownerExpressAuto = await User.create({
      name: 'Kiran Gowda (Express Auto)',
      email: 'owner@expressauto.com',
      password: 'owner123',
      role: 'business',
      phone: '+91 94811 44433',
      isActive: false,
    });

    const ownerHomeCleaning = await User.create({
      name: 'Prakash Rao (Namma Cleaners)',
      email: 'owner@nammacleaners.com',
      password: 'owner123',
      role: 'business',
      phone: '+91 81822 99911',
    });

    // 2. Create Categories (all 17 directory categories synced with mega menu & admin portal)
    console.log('Creating Shimoga Business Categories...');
    const categoriesData = [
      {
        name: 'Hospitality & Tourism',
        slug: 'hospitality-tourism',
        emoji: '',
        icon: 'Hotel',
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
        description: 'Verified luxury lodges, Malnad nature homestays, tour operators, and banquet destinations.',
        subcategories: [
          'Luxury & Budget Lodges',
          'Homestays & Resorts in Malnad',
          'Travel & Tour Operators',
          'Cab & Taxi Rentals',
          'Sightseeing & Jog Falls Packages',
          'Banquet & Conference Rooms',
          'Boarding & Lodging',
          'Eco Tourism & Trekking Guides',
        ],
        order: 1,
      },
      {
        name: 'Health & Medical',
        slug: 'health-medical',
        emoji: '',
        icon: 'HeartPulse',
        image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80',
        description: 'Multi-specialty hospitals, emergency casualty, diagnostic scans, and verified doctor clinics.',
        subcategories: [
          'Multi-Specialty Hospitals',
          'Diagnostic Labs & Blood Banks',
          '24/7 Pharmacies & Medical Stores',
          'Dental Clinics',
          'Eye Hospitals & Optical Showrooms',
          'Ayurvedic & Homeopathy Clinics',
          'Orthopedic & Physio Centers',
          'Pediatricians & Child Clinics',
          'Skin & Dermatology Centers',
          'Ambulance Services',
        ],
        order: 2,
      },
      {
        name: 'Food & Beverage',
        slug: 'food-beverage',
        emoji: '',
        icon: 'Utensils',
        image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
        description: 'Iconic South Indian breakfast, authentic Malnad thalis, pure veg restaurants, and family halls.',
        subcategories: [
          'Pure Veg Family Restaurants',
          'Authentic Malnad & South Indian',
          'North Indian & Biryani Centers',
          'Bakeries & Cake Shops',
          'Cafes & Tea Points',
          'Fast Food & Chaat Centers',
          'Sweet Stalls & Condiments',
          'Ice Cream Parlours',
          'Juice & Shake Bars',
          'Organic Food Stores',
        ],
        order: 3,
      },
      {
        name: 'Automotive & Vehicles',
        slug: 'automotive-vehicles',
        emoji: '',
        icon: 'Car',
        image: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=800&q=80',
        description: 'Authorised car repair workshops, two-wheeler mechanics, tyres, battery, and towing services.',
        subcategories: [
          'Auto Parts Shops',
          'Car & Bike Washing Services',
          'Car Accessories & Decor',
          'Car Bazaar',
          'Car Dealers',
          'Car Garage',
          'E Rikshaw Dealers',
          'Two Wheeler Dealers',
          'Two Wheeler Repair & Services',
          'Tyre Shops',
          'Battery & Electrical Works',
          'Towing Services',
        ],
        order: 4,
      },
      {
        name: 'Services & Repairs',
        slug: 'services-repairs',
        emoji: '',
        icon: 'Wrench',
        image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80',
        description: 'Licensed electricians, plumbing specialists, AC technicians, house painters, and deep cleaners.',
        subcategories: [
          'Electricians',
          'Plumbers',
          'Carpenters',
          'Washing Machine & Microwave Repair',
          'Water Purifier (RO) Servicing',
          'Pest Control Services',
          'House Painters',
          'Deep House Cleaning',
          'Sewing Machine Repair',
          'Locksmith & Key Makers',
        ],
        order: 5,
      },
      {
        name: 'Education & Training',
        slug: 'education-training',
        emoji: '',
        icon: 'GraduationCap',
        image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80',
        description: 'Colleges, competitive exam academies (NEET/CET/UPSC), IT institutes, and schools.',
        subcategories: [
          'PU & Degree Colleges',
          'Competitive Exam Coaching (NEET/CET/UPSC)',
          'Schools & Daycare',
          'Computer & IT Training Institutes',
          'Spoken English & Foreign Languages',
          'Driving Schools',
          'Music & Dance Classes',
          'Tuition & Coaching Centers',
          'Abacus & Vedic Maths',
          'Skill Development Centers',
        ],
        order: 6,
      },
      {
        name: 'Beauty, Salon & Spa',
        slug: 'beauty-salon-spa',
        emoji: '',
        icon: 'Scissors',
        image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
        description: 'Bridal makeup, unisex luxury salons, skin care clinics & authentic Ayurvedic wellness spas.',
        subcategories: [
          'Unisex Salons & Hair Studios',
          'Bridal Makeup Artists',
          'Ayurvedic Wellness & Massage Spas',
          'Skin Care & Beauty Parlours',
        ],
        order: 7,
      },
      {
        name: 'Construction & Building',
        slug: 'construction-building',
        emoji: '',
        icon: 'Building2',
        image: 'https://images.unsplash.com/photo-1541888946425-d0fbb186156f?auto=format&fit=crop&w=800&q=80',
        description: 'Civil builders, interior designers, steel and cement suppliers, tiles, and sanitaryware.',
        subcategories: [
          'Civil Contractors',
          'Cement & Steel Suppliers',
          'Architectural & Interior Designers',
          'Tiles & Sanitaryware',
          'Building Materials',
          'Painting Contractors',
          'Electrical & Plumbing Contractors',
          'Waterproofing Experts',
          'Borewell Drilling',
          'Roofing & Fabrication',
        ],
        order: 8,
      },
      {
        name: 'Clothing & Apparel',
        slug: 'clothing-apparel',
        emoji: '',
        icon: 'Shirt',
        image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80',
        description: "Traditional silk sarees, bridal wear, men's suiting, designer boutiques, and textile showrooms.",
        subcategories: [
          'Silk Sarees & Dhotis',
          "Men's Wear & Suiting",
          "Women's Boutiques & Kurtis",
          'Kids & Baby Wear',
          'Tailors & Designers',
          'Readymade Garments',
          'Traditional Bridal Wear',
          'Fabric & Textile Stores',
          'Uniform & Workwear',
          'Embroidery Works',
        ],
        order: 9,
      },
      {
        name: 'Electronics & Electrical',
        slug: 'electronics-electrical',
        emoji: '',
        icon: 'Smartphone',
        image: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=800&q=80',
        description: 'Smartphones, home appliances, laptop repairs, CCTV security, and solar power setups.',
        subcategories: [
          'Mobile Phone Sales & Repair',
          'TV & Home Appliances',
          'Laptop & Computer Repairs',
          'CCTV & Security Systems',
          'AC & Refrigerator Servicing',
          'Electrical Goods & Lighting',
          'Inverters & Solar Panels',
          'Sound & Home Theatre Systems',
          'DTH & Cable Services',
          'Electronic Spare Parts',
        ],
        order: 10,
      },
      {
        name: 'Events & Entertainment',
        slug: 'events-entertainment',
        emoji: '',
        icon: 'Camera',
        image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
        description: 'Marriage convention halls, event decorators, wedding photography, and premium catering.',
        subcategories: [
          'Marriage Convention Halls (Kalyana Mantapa)',
          'Event Organizers & Decors',
          'Catering Services',
          'Photography & Videography',
          'DJ & Sound Systems',
          'Tent & Stage Decorators',
          'Flower & Garland Decor',
          'Party Halls & Venues',
          'Magic & Entertainment Shows',
          'Balloon Decorators',
        ],
        order: 11,
      },
      {
        name: 'Furniture & Home Decor',
        slug: 'furniture-home-decor',
        emoji: '',
        icon: 'Armchair',
        image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
        description: 'Teakwood & modular furniture, luxury sofas, custom kitchens, mattresses, and interior decor.',
        subcategories: [
          'Wooden & Modular Furniture',
          'Sofa & Mattress Showrooms',
          'Curtains & Furnishings',
          'Modular Kitchen Designers',
          'Home Decor & Artifacts',
          'Glass & Plywood Merchants',
          'Hardware & Fitting Shops',
          'Office Furniture',
          'Antique Furniture',
          'Cane & Bamboo Products',
        ],
        order: 12,
      },
      {
        name: 'Finance & Legal',
        slug: 'finance-legal',
        emoji: '',
        icon: 'Landmark',
        image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80',
        description: 'Chartered Accountants, advocates, GST consultants, insurance advisors, and loan agencies.',
        subcategories: [
          'Chartered Accountants (CA)',
          'Advocates & Legal Advisors',
          'Insurance Agents (Life & Vehicle)',
          'Mutual Funds & Wealth Advisors',
          'Loan Agents & Mortgage',
          'Tax Consultants & GST Filing',
          'Notary & Stamp Vendors',
          'Gold Loan Services',
          'Stock Broking Centers',
          'Document Registration Help',
        ],
        order: 13,
      },
      {
        name: 'Printing & Media',
        slug: 'printing-media',
        emoji: '',
        icon: 'Printer',
        image: 'https://images.unsplash.com/photo-1562654501-a0ccc0fc3fb1?auto=format&fit=crop&w=800&q=80',
        description: 'Flex banners, wedding invitation cards, offset printing, and LED glow signboards.',
        subcategories: [
          'Flex & Banner Printing',
          'Wedding Invitation Cards',
          'Digital Xerox & Offset Printing',
          'Signboards & LED Glow Boards',
          'Pamphlet & Flyer Distribution',
          'Graphic Design Studios',
          'T-Shirt & Mug Printing',
          'Rubber Stamp Makers',
        ],
        order: 14,
      },
      {
        name: 'Professional Services',
        slug: 'professional-services',
        emoji: '',
        icon: 'Briefcase',
        image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
        description: 'Packers and movers, security agencies, courier hubs, manpower, and logistics.',
        subcategories: [
          'Security Guard Agencies',
          'Courier & Parcel Logistics',
          'Packers & Movers',
          'Manpower & Placement Agencies',
          'Real Estate Brokers & Agents',
          'Translators & DTP Centers',
          'Detective & Verification Agencies',
          'Valuers & Surveyors',
        ],
        order: 15,
      },
      {
        name: 'Retail & General Stores',
        slug: 'retail-general-stores',
        emoji: '',
        icon: 'ShoppingBag',
        image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=800&q=80',
        description: 'Supermarkets, jewellery showrooms, gift shops, stationery, and footwear stores.',
        subcategories: [
          'Supermarkets & Provision Stores',
          'Jewelry Showrooms & Gold Smiths',
          'Footwear & Bags',
          'Bookstores & Stationery',
          'Watch Sales & Repair',
          'Optical & Sunglasses',
          'Gift & Toy Stores',
          'Cosmetics & Perfumes',
          'Sports Goods & Fitness Equipment',
          'Departmental Stores',
        ],
        order: 16,
      },
      {
        name: 'Technology & IT',
        slug: 'technology-it',
        emoji: '',
        icon: 'Laptop',
        image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
        description: 'Website development, custom billing software, POS systems, and digital marketing.',
        subcategories: [
          'Web Design & Development',
          'Software & Billing Solutions',
          'Computer Hardware & Networking',
          'Digital Marketing & SEO',
          'Data Recovery & IT Support',
          'POS Machine Solutions',
          'Domain & Hosting Providers',
          'App Development Services',
        ],
        order: 17,
      },
    ];

    const categories = await Category.insertMany(categoriesData);
    const catMap = {};
    categories.forEach((c) => (catMap[c.slug] = c));

    // 3. Create Sample Businesses (Active, Expiring Soon, and Expired for complete admin testing!)
    console.log('Seeding Businesses with SEO metadata and metrics...');
    const now = new Date();

    // 1 Year Plan (Active)
    const expiry1Year = new Date();
    expiry1Year.setFullYear(now.getFullYear() + 1);

    // 6 Months Plan (Active)
    const expiry6Months = new Date();
    expiry6Months.setMonth(now.getMonth() + 6);

    // Expiring Soon (5 days left)
    const expirySoon = new Date();
    expirySoon.setDate(now.getDate() + 5);

    // Expired (10 days ago)
    const expiryPast = new Date();
    expiryPast.setDate(now.getDate() - 10);

    const businessesData = [
      {
        owner: ownerManipal._id,
        name: 'Manipal Super Specialty Hospital',
        slug: 'manipal-super-specialty-hospital-shimoga',
        tagline: 'Leading 24/7 Multi-Specialty Healthcare with Advanced ICU in Malnad',
        description:
          'Manipal Super Specialty Hospital in Shimoga provides cutting-edge medical treatments, cardiology, neurology, orthopedics, pediatric care, and round-the-clock emergency trauma response with certified specialists.',
        category: catMap['health-medical']._id,
        categoryName: catMap['health-medical'].name,
        categorySlug: catMap['health-medical'].slug,
        subcategory: 'Multi-Specialty Hospitals',
        contact: {
          phone: '+91 81822 55500',
          whatsapp: '918182255500',
          email: 'care@manipalshimoga.com',
          website: 'https://manipalhospitals.com/shimoga',
        },
        location: {
          address: 'Kuvempu Road, Near Sahyadri College',
          area: 'Kuvempu Road',
          city: 'Shivamogga',
          state: 'Karnataka',
          pincode: '577203',
          googleMapUrl: 'https://maps.google.com/?q=Shimoga+Hospital',
        },
        media: {
          logo: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=400&q=80',
          coverImage: 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=1200&q=80',
          gallery: [
            'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
          ],
        },
        workingHours: [
          { day: 'All Days', openTime: '12:00 AM', closeTime: '11:59 PM', isClosed: false },
        ],
        services: ['24/7 Emergency & ICU', 'Cardiology & Angioplasty', 'Orthopedic Surgeries', 'Diagnostics & MRI', 'Pharmacy'],
        amenities: ['Emergency Ambulance', 'Wheelchair Access', 'Parking Lot', 'Insurance Cashless', 'Cafeteria'],
        tags: ['hospital', 'emergency', 'icu', 'doctor', 'cardiology', 'shimoga best hospital'],
        seo: {
          metaTitle: 'Manipal Super Specialty Hospital Shimoga | Top 24/7 Multi-Specialty Care',
          metaDescription: 'Consult leading doctors at Manipal Hospital Shimoga. 24/7 Emergency, Cardiology, Orthopedics & advanced diagnostic services.',
          metaKeywords: ['shimoga hospital', 'best hospital shimoga', 'emergency clinic kuvempu road'],
        },
        subscription: {
          planDuration: '1 year',
          amount: 8999,
          registeredDate: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000),
          startDate: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000),
          expiryDate: expiry1Year,
          status: 'active',
          paymentStatus: 'paid',
        },
        metrics: {
          totalViews: 1420,
          callClicks: 312,
          whatsappClicks: 185,
          websiteClicks: 210,
          directionsClicks: 430,
          leadsCount: 28,
        },
        isFeatured: true,
        isVerified: true,
        priorityScore: 100,
        rating: 4.9,
        reviewsCount: 148,
        status: 'approved',
      },
      {
        owner: ownerMeenakshi._id,
        name: 'Meenakshi Pure Veg Family Restaurant',
        slug: 'meenakshi-pure-veg-restaurant-shimoga',
        tagline: 'Legendary South Indian Breakfast, Filter Coffee & North Indian Delicacies',
        description:
          'Located in the heart of Durgigudi, Meenakshi Pure Veg is Shimoga’s favorite dining spot famous for crispy Masala Dosa, hot Filter Kaapi, authentic Malnad thalis, and spacious AC family hall.',
        category: catMap['food-beverage']._id,
        categoryName: catMap['food-beverage'].name,
        categorySlug: catMap['food-beverage'].slug,
        subcategory: 'Pure Veg Family Restaurants',
        contact: {
          phone: '+91 81822 77700',
          whatsapp: '918182277700',
          email: 'hello@meenakshibhavan.in',
          website: 'https://meenakshibhavan.in',
        },
        location: {
          address: 'Opp. Old Bus Stand, Durgigudi Main Road',
          area: 'Durgigudi',
          city: 'Shivamogga',
          state: 'Karnataka',
          pincode: '577201',
          googleMapUrl: 'https://maps.google.com/?q=Durgigudi+Shimoga',
        },
        media: {
          logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80',
          coverImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
          gallery: [
            'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
          ],
        },
        workingHours: [
          { day: 'All Days', openTime: '06:30 AM', closeTime: '10:30 PM', isClosed: false },
        ],
        services: ['South Indian Breakfast', 'North Indian Curries', 'Malnad Traditional Meals', 'Party Hall Booking', 'Home Delivery'],
        amenities: ['Air Conditioned Dining', 'Valet Parking', 'Pure Vegetarian', 'UPI & Card Accepted', 'Family Seating'],
        tags: ['restaurant', 'veg food', 'dosa', 'breakfast', 'durgigudi', 'shimoga cafe'],
        seo: {
          metaTitle: 'Meenakshi Pure Veg Restaurant | Best Family Dining in Shimoga',
          metaDescription: 'Taste the best Masala Dosa, Meals and filter coffee in Shimoga at Meenakshi Pure Veg, Durgigudi.',
          metaKeywords: ['best veg restaurant shimoga', 'meenakshi bhavan shimoga', 'durgigudi food'],
        },
        subscription: {
          planDuration: '6 months',
          amount: 4999,
          registeredDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          startDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          expiryDate: expiry6Months,
          status: 'active',
          paymentStatus: 'paid',
        },
        metrics: {
          totalViews: 980,
          callClicks: 145,
          whatsappClicks: 95,
          websiteClicks: 65,
          directionsClicks: 320,
          leadsCount: 16,
        },
        isFeatured: true,
        isVerified: true,
        priorityScore: 95,
        rating: 4.8,
        reviewsCount: 92,
        status: 'approved',
      },
      {
        owner: ownerHomeCleaning._id,
        name: 'Namma Cleaners & Facility Services',
        slug: 'namma-cleaners-home-services-shimoga',
        tagline: 'Professional Deep Home Cleaning, Sofa Sanitization & Pest Control',
        description:
          'Shimoga’s highest rated home upkeep professionals. We provide deep bathroom scrubbing, kitchen de-greasing, sofa shampooing, water tank cleaning and eco-friendly pest control at transparent fixed rates.',
        category: catMap['services-repairs']._id,
        categoryName: catMap['services-repairs'].name,
        categorySlug: catMap['services-repairs'].slug,
        subcategory: 'Deep House Cleaning',
        contact: {
          phone: '+91 81822 99911',
          whatsapp: '918182299911',
          email: 'support@nammacleaners.com',
          website: 'https://nammacleaners.com',
        },
        location: {
          address: 'Shop 14, Commercial Complex, Vinoba Nagara',
          area: 'Vinoba Nagara',
          city: 'Shivamogga',
          state: 'Karnataka',
          pincode: '577204',
          googleMapUrl: 'https://maps.google.com/?q=Vinoba+Nagara+Shimoga',
        },
        media: {
          logo: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=400&q=80',
          coverImage: 'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&w=1200&q=80',
          gallery: [
            'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80',
          ],
        },
        workingHours: [
          { day: 'Mon - Sun', openTime: '08:00 AM', closeTime: '07:00 PM', isClosed: false },
        ],
        services: ['Full House Deep Cleaning', 'Bathroom Scrubbing', 'Sofa & Carpet Shampooing', 'Water Tank Cleaning', 'Pest Control'],
        amenities: ['Verified Staff', 'Same Day Service', 'Eco Friendly Chemicals', 'Online Booking'],
        tags: ['cleaning', 'home service', 'pest control', 'vinoba nagara', 'housekeeping'],
        seo: {
          metaTitle: 'Namma Cleaners Shimoga | #1 Professional Home Cleaning & Pest Control',
          metaDescription: 'Book reliable deep home cleaning, water tank disinfection and pest control in Shimoga at affordable rates.',
          metaKeywords: ['home cleaning shimoga', 'sofa cleaning vinoba nagar', 'pest control shimoga'],
        },
        subscription: {
          planDuration: '1 year',
          amount: 8999,
          registeredDate: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000),
          startDate: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000),
          expiryDate: expiry1Year,
          status: 'active',
          paymentStatus: 'paid',
        },
        metrics: {
          totalViews: 640,
          callClicks: 110,
          whatsappClicks: 140,
          websiteClicks: 48,
          directionsClicks: 75,
          leadsCount: 34,
        },
        isFeatured: true,
        isVerified: true,
        priorityScore: 92,
        rating: 4.7,
        reviewsCount: 56,
        status: 'approved',
      },
      // Expiring Soon Example (for Admin alert demo!)
      {
        owner: ownerSahyadriSpa._id,
        name: 'Sahyadri Ayurvedic Spa & Luxury Unisex Salon',
        slug: 'sahyadri-ayurvedic-spa-salon-shimoga',
        tagline: 'Authentic Kerala Panchakarma, Herbal Body Massages & Bridal Styling',
        description:
          'Experience tranquil rejuvenation in Shimoga with ancient herbal therapies, stress-relief massages, steam baths, and modern unisex hair & beauty treatments by expert stylists.',
        category: catMap['beauty-salon-spa']._id,
        categoryName: catMap['beauty-salon-spa'].name,
        categorySlug: catMap['beauty-salon-spa'].slug,
        subcategory: 'Ayurvedic Wellness & Massage Spas',
        contact: {
          phone: '+91 97412 88899',
          whatsapp: '919741288899',
          email: 'ananya@sahyadrispa.com',
          website: 'https://sahyadrispa.in',
        },
        location: {
          address: '2nd Floor, Gold Plaza, Tilak Nagar Main Road',
          area: 'Tilak Nagar',
          city: 'Shivamogga',
          state: 'Karnataka',
          pincode: '577201',
          googleMapUrl: 'https://maps.google.com/?q=Tilak+Nagar+Shimoga',
        },
        media: {
          logo: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=400&q=80',
          coverImage: 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?auto=format&fit=crop&w=1200&q=80',
          gallery: [
            'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=800&q=80',
          ],
        },
        workingHours: [
          { day: 'Tue - Sun', openTime: '09:30 AM', closeTime: '08:30 PM', isClosed: false },
          { day: 'Monday', openTime: '', closeTime: '', isClosed: true },
        ],
        services: ['Abhyanga Oil Massage', 'Herbal Steam & Shirodhara', 'Bridal Makeup', 'Hair Spa & Keratin', 'Facials'],
        amenities: ['Private Therapy Rooms', 'Steam Bath', 'Card Payment', 'Herbal Green Tea'],
        tags: ['spa', 'massage', 'ayurveda', 'salon', 'tilak nagar', 'bridal styling'],
        seo: {
          metaTitle: 'Sahyadri Ayurvedic Spa Shimoga | Authentic Panchakarma & Bridal Salon',
          metaDescription: 'Rejuvenate your body and mind at Sahyadri Ayurvedic Spa & Unisex Salon in Tilak Nagar, Shimoga.',
          metaKeywords: ['spa in shimoga', 'ayurvedic massage shimoga', 'bridal makeup tilak nagar'],
        },
        subscription: {
          planDuration: '1 month',
          amount: 999,
          registeredDate: new Date(now.getTime() - 25 * 24 * 60 * 60 * 1000),
          startDate: new Date(now.getTime() - 25 * 24 * 60 * 60 * 1000),
          expiryDate: expirySoon, // 5 days left!
          status: 'expiring_soon',
          paymentStatus: 'paid',
        },
        metrics: {
          totalViews: 410,
          callClicks: 52,
          whatsappClicks: 78,
          websiteClicks: 32,
          directionsClicks: 120,
          leadsCount: 11,
        },
        isFeatured: true,
        isVerified: true,
        priorityScore: 88,
        rating: 4.6,
        reviewsCount: 38,
        status: 'approved',
      },
      // Out of Subscription (Expired) Example (for Admin alert demo!)
      {
        owner: ownerExpressAuto._id,
        name: 'Express Auto Spa & Multi-Brand Service Garage',
        slug: 'express-auto-spa-garage-shimoga',
        tagline: 'High Pressure Foam Wash, Engine Diagnostics & Periodic Maintenance',
        description:
          'Expert 4-wheeler and 2-wheeler periodic car care, ceramic coating, wheel alignment, brake overhaul, and computer diagnostics with genuine OEM spare parts.',
        category: catMap['automotive-vehicles']._id,
        categoryName: catMap['automotive-vehicles'].name,
        categorySlug: catMap['automotive-vehicles'].slug,
        subcategory: 'Car Garage',
        contact: {
          phone: '+91 94811 44433',
          whatsapp: '919481144433',
          email: 'kiran@expressauto.in',
          website: '',
        },
        location: {
          address: 'Near Old Toll Gate, Savanur Road',
          area: 'Savanur Road',
          city: 'Shivamogga',
          state: 'Karnataka',
          pincode: '577202',
          googleMapUrl: 'https://maps.google.com/?q=Savanur+Road+Shimoga',
        },
        media: {
          logo: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=400&q=80',
          coverImage: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=1200&q=80',
          gallery: [],
        },
        workingHours: [
          { day: 'Mon - Sat', openTime: '08:30 AM', closeTime: '08:00 PM', isClosed: false },
          { day: 'Sunday', openTime: '09:00 AM', closeTime: '01:00 PM', isClosed: false },
        ],
        services: ['Foam Car Wash', 'Engine Tuning', 'Wheel Balancing', 'Teflon & Ceramic Coating', 'AC Repair'],
        amenities: ['Customer Lounge with WiFi', 'Complimentary Tea', 'Hydraulic Lift Bay'],
        tags: ['car wash', 'garage', 'mechanic', 'car service', 'savanur road', 'shimoga auto'],
        seo: {
          metaTitle: 'Express Auto Spa & Car Service | Top Garage in Shimoga',
          metaDescription: 'Trusted car wash, wheel alignment and periodic servicing on Savanur Road, Shimoga.',
          metaKeywords: ['car service shimoga', 'car wash savanur road', 'best mechanic shimoga'],
        },
        subscription: {
          planDuration: '1 month',
          amount: 999,
          registeredDate: new Date(now.getTime() - 40 * 24 * 60 * 60 * 1000),
          startDate: new Date(now.getTime() - 40 * 24 * 60 * 60 * 1000),
          expiryDate: expiryPast, // Expired 10 days ago!
          status: 'expired',
          paymentStatus: 'paid',
        },
        metrics: {
          totalViews: 215,
          callClicks: 28,
          whatsappClicks: 14,
          websiteClicks: 10,
          directionsClicks: 55,
          leadsCount: 4,
        },
        isFeatured: false, // Expired businesses lose featured badge and rank below
        isVerified: true,
        priorityScore: 10, // Deprioritized
        rating: 4.4,
        reviewsCount: 19,
        status: 'approved',
      },
    ];

    const insertedBusinesses = await Business.insertMany(businessesData);
    console.log(`Seeded ${insertedBusinesses.length} businesses.`);

    // 4. Seed Reviews for Manipal & Meenakshi
    console.log('Seeding customer reviews...');
    await Review.create([
      {
        business: insertedBusinesses[0]._id,
        user: user1._id,
        name: 'Ganesh Murthy',
        rating: 5,
        comment: 'Outstanding care and immediate response during emergency. The doctors in Shimoga Manipal are truly professional and compassionate.',
      },
      {
        business: insertedBusinesses[0]._id,
        name: 'Deepa Srinivas',
        rating: 5,
        comment: 'Clean facilities and cashless insurance process was seamless. Highly recommended in Malnad region.',
      },
      {
        business: insertedBusinesses[1]._id,
        user: user1._id,
        name: 'Venkatesh Prasad',
        rating: 5,
        comment: 'Best Masala Dosa in all of Shimoga. The coconut chutney and hot filter coffee is an unmatched morning ritual!',
      },
      {
        business: insertedBusinesses[1]._id,
        name: 'Pooja Bhat',
        rating: 4,
        comment: 'Very tasty food and fast service even during heavy Sunday rush. Good family environment.',
      },
    ]);

    // 5. Seed Leads for Business Owners
    console.log('Seeding direct leads and customer inquiries...');
    await Lead.create([
      {
        business: insertedBusinesses[0]._id,
        customerName: 'Shankar Rao',
        customerPhone: '+91 94481 77722',
        customerEmail: 'shankar@gmail.com',
        serviceNeeded: 'Cardiology Consultation',
        message: 'Looking to book an appointment with Senior Cardiologist this Friday morning.',
      },
      {
        business: insertedBusinesses[2]._id,
        customerName: 'Sumanth K',
        customerPhone: '+91 98862 33441',
        customerEmail: 'sumanth@yahoo.com',
        serviceNeeded: 'Full House Deep Cleaning',
        message: 'Need full deep cleaning for 3BHK house in Vinoba Nagar before house warming function.',
      },
    ]);

    // 6. Seed Hero Slider Banners
    console.log('Seeding homepage hero slider banners...');
    await Banner.insertMany([
      {
        title: 'Find Trusted Local Services',
        subtitle: 'Direct 1-tap phone & WhatsApp access across Karnataka',
        badgeText: 'Vishwaas Verified',
        image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1000&q=80',
        accentColor: '#044324',
        linkUrl: '/services?category=health-medical',
        order: 0,
        isActive: true,
      },
      {
        title: 'B2B & Wholesale',
        subtitle: 'Quick Quotes',
        badgeText: 'Vishwaas Verified',
        image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80',
        accentColor: '#065f46',
        linkUrl: '/services?category=construction-building',
        order: 1,
        isActive: true,
      },
      {
        title: 'Repairs & Services',
        subtitle: 'Get Nearest Vendor',
        badgeText: 'Vishwaas Verified',
        image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80',
        accentColor: '#047857',
        linkUrl: '/services?category=services-repairs',
        order: 2,
        isActive: true,
      },
      {
        title: 'Real Estate',
        subtitle: 'Finest Agents',
        badgeText: 'Vishwaas Verified',
        image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80',
        accentColor: '#14532d',
        linkUrl: '/services?category=construction-building',
        order: 3,
        isActive: true,
      },
      {
        title: 'Doctors',
        subtitle: '24x7 Care',
        badgeText: 'Vishwaas Verified',
        image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80',
        accentColor: '#15803d',
        linkUrl: '/services?category=health-medical',
        order: 4,
        isActive: true,
      },
    ]);

    // 7. Seed Default Dynamic Subscription Plans
    console.log('Seeding subscription plans...');
    await SubscriptionPlan.create([
      { durationValue: 1, durationUnit: 'month', price: 999, order: 0 },
      { durationValue: 6, durationUnit: 'month', price: 4999, order: 1 },
      { durationValue: 1, durationUnit: 'year', price: 8999, order: 2 },
    ]);

    // 8. Seed Local Brands Marquee
    console.log('Seeding local brands...');
    await LocalBrand.insertMany(
      insertedBusinesses.map((biz, idx) => ({
        name: biz.name,
        logo: biz.media?.logo || 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=400&q=80',
        linkUrl: `/business/${biz.slug}`,
        cities: [biz.location?.city || 'Shivamogga'],
        order: idx,
        isActive: true,
      }))
    );

    console.log('===========================================================');
    console.log(' SEEDING COMPLETE SUCCESSFULLY!');
    console.log(' Admin Login:     admin@shimogaservice.com  / admin123');
    console.log(' Business Owner:  owner@manipal.com         / owner123');
    console.log(' Normal User:     user@gmail.com            / user123');
    console.log(' Total Revenue:   ₹24,995 (from seeded subscriptions)');
    console.log(' Active: 3 | Expiring Soon (<15d): 1 | Expired: 1');
    console.log('===========================================================');

    if (require.main === module) {
      process.exit(0);
    }
  } catch (err) {
    console.error('Seeding error:', err);
    if (require.main === module) {
      process.exit(1);
    }
  }
}

if (require.main === module) {
  seedData();
}

module.exports = { seedData };

