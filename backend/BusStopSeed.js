require('dotenv').config(); // Load environment variables

const mongoose = require('mongoose');
const BusStop = require('./models/BusStop'); // Adjust the path as necessary

// Connect to your MongoDB database
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Database connected'))
    .catch((err) => console.error('Database connection failed:', err));

const busStops = [
  { stopName: 'Palarivattom', count: 0 },
  { stopName: 'Aluva', count: 0 },
  { stopName: 'Angamaly', count: 0 },
  { stopName: 'Edapally', count: 0 },
  { stopName: 'Kalady', count: 0 },
  { stopName: 'Kalamassery', count: 0 },
  { stopName: 'Perumbavoor', count: 0 },
  { stopName: 'Muvattupuzha', count: 0 },
  { stopName: 'Thodupuzha', count: 0 },
  { stopName: 'Kothamangalam', count: 0 }
];

const seedBusStops = async () => {
  try {
    // Clear existing bus stops
    await BusStop.deleteMany({});

    // Insert new bus stops
    await BusStop.insertMany(busStops);

    console.log('Bus stops seeded successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding bus stops:', error);
    process.exit(1);
  }
};

seedBusStops();