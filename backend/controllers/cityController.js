const City = require('../models/City');

const DEFAULT_CITIES = [
  {
    id: 'shivamogga',
    name: 'Shivamogga',
    district: 'Shivamogga',
    popularAreas: [
      'All Shivamogga',
      'Gandhi Bazaar',
      'Durgigudi',
      'Vinoba Nagara',
      'Tilak Nagar',
      'Kuvempu Road',
      'Savanur Road',
      'Gopala',
      'Kashipura',
      'NT Road',
      'Sagar Road',
      'BH Road',
    ],
  },
  {
    id: 'bhadravathi',
    name: 'Bhadravathi',
    district: 'Shivamogga',
    popularAreas: [
      'All Bhadravathi',
      'Old Town',
      'New Town',
      'VISL Township',
      'MPM Colony',
      'Halappa Circle',
      'Jannapura',
      'B.H. Road',
    ],
  },
  {
    id: 'sagar',
    name: 'Sagar',
    district: 'Shivamogga',
    popularAreas: [
      'All Sagar',
      'Gandhi Chowk',
      'Subhash Nagar',
      'Jog Road',
      'B.H. Road',
      'Nehru Nagar',
    ],
  },
  {
    id: 'bengaluru',
    name: 'Bengaluru',
    district: 'Bengaluru Urban',
    popularAreas: [
      'All Bengaluru',
      'Koramangala',
      'Indiranagar',
      'Jayanagar',
      'Whitefield',
      'HSR Layout',
      'Malleshwaram',
      'Electronic City',
      'Rajajinagar',
      'Hebbal',
      'Yelahanka',
    ],
  },
  {
    id: 'mysuru',
    name: 'Mysuru',
    district: 'Mysuru',
    popularAreas: [
      'All Mysuru',
      'Gokulam',
      'Jayalakshmipuram',
      'Kuvempunagar',
      'Vijayanagar',
      'Saraswathipuram',
      'Devaraja Mohalla',
      'Hebbal',
    ],
  },
  {
    id: 'mangaluru',
    name: 'Mangaluru',
    district: 'Dakshina Kannada',
    popularAreas: [
      'All Mangaluru',
      'Hampankatta',
      'Kadri',
      'Kankanady',
      'Bejai',
      'Surathkal',
      'Lalbagh',
      'Falnir',
    ],
  },
  {
    id: 'hubballi-dharwad',
    name: 'Hubballi-Dharwad',
    district: 'Dharwad',
    popularAreas: [
      'All Hubballi-Dharwad',
      'Vidyanagar',
      'Keshwapur',
      'Gokul Road',
      'Navanagar',
      'Line Bazaar',
      'Saptapur',
    ],
  },
  {
    id: 'davangere',
    name: 'Davangere',
    district: 'Davangere',
    popularAreas: [
      'All Davangere',
      'MCC A Block',
      'MCC B Block',
      'PJ Extension',
      'Vidyanagar',
      'Mandipet',
      'Hadadi Road',
    ],
  },
  {
    id: 'udupi-manipal',
    name: 'Udupi-Manipal',
    district: 'Udupi',
    popularAreas: [
      'All Udupi-Manipal',
      'Manipal',
      'Car Street',
      'Kalsanka',
      'Santhekatte',
      'Malpe',
      'Ambagilu',
    ],
  },
  {
    id: 'belagavi',
    name: 'Belagavi',
    district: 'Belagavi',
    popularAreas: [
      'All Belagavi',
      'Tilakwadi',
      'Camp',
      'Khanapur Road',
      'Shahapur',
      'Udyambag',
    ],
  },
  {
    id: 'tumakuru',
    name: 'Tumakuru',
    district: 'Tumakuru',
    popularAreas: [
      'All Tumakuru',
      'Batawadi',
      'SS Puram',
      'Ashok Nagar',
      'Kyatsandra',
      'Gubbi Gate',
    ],
  },
  {
    id: 'hassan',
    name: 'Hassan',
    district: 'Hassan',
    popularAreas: [
      'All Hassan',
      'BM Road',
      'Channapatna',
      'Vidyanagar',
      'Hassan Extension',
    ],
  },
];

async function ensureDefaultCities() {
  const count = await City.countDocuments();
  if (count === 0) {
    await City.insertMany(
      DEFAULT_CITIES.map((city, idx) => ({
        ...city,
        order: idx,
        isActive: true,
      }))
    );
  }
}

// @desc    Get all active cities
// @route   GET /api/cities
// @access  Public
exports.getCities = async (req, res) => {
  try {
    const cities = await City.find({ isActive: true }).sort({ name: 1 });
    cities.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
    res.status(200).json({ success: true, count: cities.length, data: cities });
  } catch (err) {
    console.error('Get cities error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching cities' });
  }
};

exports.ensureDefaultCities = ensureDefaultCities;
