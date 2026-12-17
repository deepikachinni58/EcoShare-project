const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { rateLimit } = require('express-rate-limit');
const User = require('./models/User');
const CampusBike = require('./models/Bike');
const app = express();
const frontendDist = path.resolve(__dirname, '../../StarterPack/StarterPack/client/dist');
const pharmacyCoordinates = [14.2268315, 79.1372134];
const busStationCoordinates = [14.2000507, 79.1550117];
const campusBikeStations = [
  "Annamacharya University Main Gate bicycle stand",
  "University Library bicycle stand",
  "Engineering Block bicycle stand",
  "Annamacharya College of Pharmacy",
  "College of Agriculture Main Entrance",
  "Boys Hostel Main Gate",
  "Girls Hostel Main Gate"
];
const campusLocationOptions = [
  "Annamacharya University Main Gate",
  "Annamacharya University Main Gate bicycle stand",
  "AU Auditorium",
  "AU Auditorium Main Entrance",
  "University Library",
  "University Library Main Entrance",
  "University Library bicycle stand",
  "Engineering Block",
  "Engineering Block Main Entrance",
  "Engineering Block bicycle stand",
  "Boys Hostel",
  "Boys Hostel Main Gate",
  "Girls Hostel",
  "Girls Hostel Main Gate",
  "Annamacharya College of Pharmacy",
  "Pharmacy College Main Entrance",
  "College of Agriculture",
  "College of Agriculture Main Entrance",
  "Annamacharya University Road, Boyanapalli",
  "Boyanapalli Village Centre",
  "APSRTC Bus Station, Rajampeta",
  "Rajampeta Old Bus Stand",
  "Rajampeta Railway Station",
  "Rajampeta Market"
];
const seedBikes = [
  {
    id: 1,
    name: "Hero Cycle - 1",
    type: "Cycle",
    price: 50,
    available: true,
    location: "Annamacharya University Main Gate bicycle stand",
    returnLocations: campusBikeStations
  },
  {
    id: 2,
    name: "Honda Activa",
    type: "Bike",
    price: 200,
    available: true,
    location: "Annamacharya College of Pharmacy",
    coordinates: pharmacyCoordinates,
    returnLocations: campusBikeStations
  },
  {
    id: 3,
    name: "TVS Jupiter",
    type: "Bike",
    price: 180,
    available: true,
    location: "University Library bicycle stand",
    returnLocations: campusBikeStations
  },
  {
    id: 4,
    name: "Hero Cycle - 2",
    type: "Cycle",
    price: 50,
    available: true,
    location: "Engineering Block bicycle stand",
    returnLocations: campusBikeStations
  },
  {
    id: 5,
    name: "Campus Electric Bike - 1",
    type: "Electric bike",
    price: 160,
    available: true,
    location: "Girls Hostel",
    returnLocations: campusBikeStations
  },
  {
    id: 6,
    name: "TVS Jupiter - 2",
    type: "Bike",
    price: 180,
    available: true,
    location: "Boys Hostel",
    returnLocations: campusBikeStations
  }
];
app.use(cors());
app.use(express.json());
app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication requests. Please try again later.' }
}));

let databaseReady = false;
let bikeInventoryReady = false;
let databaseInitialization;

if (process.env.MONGODB_URI) {
  databaseInitialization = mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
      databaseReady = true;
      await CampusBike.updateMany(
        { available: false, reservedBy: { $exists: false } },
        { $set: { available: true }, $unset: { reservedAt: 1 } }
      );
      await CampusBike.updateMany({}, {
        $addToSet: { returnLocations: { $each: campusBikeStations } }
      });
      const existingBikeIds = new Set(await CampusBike.distinct('id'));
      const bikesToSeed = seedBikes.filter((bike) => !existingBikeIds.has(bike.id));
      if (bikesToSeed.length) {
        await CampusBike.insertMany(bikesToSeed);
      }
      bikeInventoryReady = true;
      console.log('MongoDB connected');
    })
    .catch((error) => {
      console.error('MongoDB initialization failed:', error.message);
      return false;
    });
} else {
  console.warn('MongoDB is not configured; account authentication is unavailable.');
}

let users = [
  {
    id: 1,
    name: "Demo Student",
    email: "student@annamacharyauniversity.edu.in",
    role: "Student",
    phone: "9999999999",
    campus: "Annamacharya University",
    location: "Annamacharya University Main Gate"
  }
];
const today = new Date().toISOString().slice(0, 10);
const mainGate = "Annamacharya University Main Gate";
const otherCampusLocations = [
  "AU Auditorium",
  "University Library",
  "Engineering Block",
  "Boys Hostel",
  "Girls Hostel",
  "Annamacharya College of Pharmacy",
  "College of Agriculture"
];
const offCampusLocations = [
  "Annamacharya University Road, Boyanapalli",
  "Boyanapalli Village Centre",
  "APSRTC Bus Station, Rajampeta",
  "Rajampeta Old Bus Stand",
  "Rajampeta Railway Station",
  "Rajampeta Market"
];
const sampleRidePairs = [
  ...otherCampusLocations.map((location) => [mainGate, location]),
  ...offCampusLocations.map((location) => [mainGate, location]),
  ...otherCampusLocations.flatMap((origin) => [
    [origin, "APSRTC Bus Station, Rajampeta"],
    [origin, "Rajampeta Railway Station"],
    [origin, "Rajampeta Market"]
  ]),
  ["University Library", "Engineering Block"],
  ["Boys Hostel", "Girls Hostel"],
  ["Annamacharya College of Pharmacy", "College of Agriculture"],
  ["AU Auditorium", "University Library"],
  ["Annamacharya College of Pharmacy", "Rajampeta Railway Station"],
  ["College of Agriculture", "Boyanapalli Village Centre"]
];
const existingRideRouteKeys = new Set([
  ["APSRTC Bus Station, Rajampeta", mainGate],
  ["Annamacharya College of Pharmacy", "AU Auditorium"],
  [mainGate, "APSRTC Bus Station, Rajampeta"],
  ["Boys Hostel", "University Library"],
  ["University Library", "Annamacharya College of Pharmacy"],
  ["Engineering Block", mainGate]
].map(([from, to]) => [from, to].sort().join('|').toLowerCase()));
const uniqueSampleRidePairs = sampleRidePairs.filter(([from, to]) => {
  const key = [from, to].sort().join('|').toLowerCase();
  if (existingRideRouteKeys.has(key)) return false;
  existingRideRouteKeys.add(key);
  return true;
});
const sampleRideListings = uniqueSampleRidePairs.flatMap(([origin, destination], index) => {
  const departure = new Date(Date.now() + (30 + index * 20) * 60 * 1000);
  const dateParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(departure);
  const datePart = (type) => dateParts.find((part) => part.type === type).value;
  const date = `${datePart('year')}-${datePart('month')}-${datePart('day')}`;
  const time = departure.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit'
  });
  const commonRide = {
    driver: `Campus Carpool ${index + 1}`,
    date,
    time,
    seats: 3,
    price: 20 + (index % 4) * 10,
    vehicle: "Campus carpool",
    status: "Available",
    demo: true
  };
  return [
    {
      id: 7 + index * 2,
      ...commonRide,
      from: origin,
      to: destination
    },
    {
      id: 8 + index * 2,
      ...commonRide,
      from: destination,
      to: origin
    }
  ];
});
let rides = [
  {
    id: 1,
    driver: "Ravi",
    from: "APSRTC Bus Station, Rajampeta",
    to: "Annamacharya University Main Gate",
    fromCoordinates: busStationCoordinates,
    date: today,
    time: "8:15 AM",
    seats: 3,
    price: 30,
    vehicle: "Toyota Etios",
    status: "Available"
  },
  {
    id: 2,
    driver: "Sita",
    from: "Annamacharya College of Pharmacy",
    to: "AU Auditorium",
    fromCoordinates: pharmacyCoordinates,
    date: today,
    time: "9:00 AM",
    seats: 2,
    price: 50,
    vehicle: "Maruti Swift",
    status: "Available"
  },
  {
    id: 3,
    driver: "Anil",
    from: "Annamacharya University Main Gate",
    to: "APSRTC Bus Station, Rajampeta",
    date: today,
    time: "10:30 AM",
    seats: 3,
    price: 25,
    vehicle: "Hyundai i10",
    status: "Available"
  },
  {
    id: 4,
    driver: "Kavya",
    from: "Boys Hostel",
    to: "University Library",
    date: today,
    time: "11:15 AM",
    seats: 2,
    price: 15,
    vehicle: "Honda City",
    status: "Available"
  },
  {
    id: 5,
    driver: "Rohan",
    from: "University Library",
    to: "Annamacharya College of Pharmacy",
    date: today,
    time: "12:30 PM",
    seats: 3,
    price: 20,
    vehicle: "Maruti Alto",
    status: "Available"
  },
  {
    id: 6,
    driver: "Meena",
    from: "Engineering Block",
    to: "Annamacharya University Main Gate",
    date: today,
    time: "2:00 PM",
    seats: 2,
    price: 20,
    vehicle: "Tata Tiago",
    status: "Available"
  },
  ...sampleRideListings
];
let bookings = [];
let ratings = [];
let notifications = [];

const missingSettings = (settings) => settings.filter((setting) => !process.env[setting]);

const authConfigurationReady = (res, emailSettings = []) => {
  const missing = missingSettings(['JWT_SECRET', ...emailSettings]);
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    missing.push('JWT_SECRET (must be at least 32 characters)');
  }
  if (!databaseReady) missing.push('MongoDB connection (MONGODB_URI)');
  if (missing.length) {
    res.status(503).json({
      message: 'Account services are not configured.',
      missing: [...new Set(missing)]
    });
    return false;
  }
  return true;
};

const ensureBikeInventoryReady = async (res) => {
  if (databaseInitialization) await databaseInitialization;
  if (!bikeInventoryReady) {
    res.status(503).json({ message: 'Bike inventory is not available until MongoDB connects.' });
    return false;
  }
  return true;
};

const safeUser = (user) => ({
  id: user._id.toString(),
  _id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: 'student',
  campus: user.campus,
  location: user.location,
  createdAt: user.createdAt
});

const createAccessToken = (user) => jwt.sign({
  email: user.email,
  name: user.name
}, process.env.JWT_SECRET, {
  subject: user._id.toString(),
  expiresIn: '8h'
});

const requireAuthenticatedUser = (req, res, next) => {
  if (!authConfigurationReady(res)) return;
  const authorization = req.get('authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) return res.status(401).json({ message: 'Sign in to continue.' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload.sub || !payload.email) {
      return res.status(401).json({ message: 'Sign in to continue.' });
    }
    req.authUser = {
      id: payload.sub,
      email: payload.email,
      name: payload.name
    };
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
  }
};

const optionalAuthenticatedUserId = (req) => {
  const authorization = req.get('authorization') || '';
  if (!authorization.startsWith('Bearer ') || !process.env.JWT_SECRET) return null;

  try {
    const payload = jwt.verify(authorization.slice(7), process.env.JWT_SECRET);
    return typeof payload.sub === 'string' ? payload.sub : null;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) return null;
    throw error;
  }
};

// ===== 1. USERS - Registration / Profiles =====
app.get('/api/users', (req,res) => res.json(users));
app.post('/api/users/register', (req,res) => {
  const profile = { ...req.body };
  delete profile.password;
  delete profile.passwordHash;
  let u = {
    id: users.length + 1,
    campus: "Annamacharya University",
    location: "Annamacharya University Main Gate",
    ...profile
  };
  delete u.passwordHash;
  users.push(u);
  notifications.push({ msg: `New user registered: ${u.name}` });
  res.json({ message: "User Registered!", user: u });
});

app.post('/api/auth/register', async (req, res) => {
  if (!authConfigurationReady(res)) return;
  const { name, email, password, location } = req.body;
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
    return res.status(400).json({ message: 'Enter your name (up to 100 characters).' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
    return res.status(400).json({ message: 'Password must be between 8 and 72 characters.' });
  }
  if (location !== undefined && !campusLocationOptions.includes(location)) {
    return res.status(400).json({ message: 'Choose a location from the campus pickup list.' });
  }

  const user = new User({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: await bcrypt.hash(password, 12),
    campus: 'Annamacharya University',
    location: location || campusLocationOptions[0]
  });

  try {
    await user.save();
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account already exists for that email.' });
    console.error('Could not create account:', error.message);
    return res.status(500).json({ message: 'Could not create the account. Please try again.' });
  }

  return res.status(201).json({ message: 'Account created. You can now sign in.' });
});

app.post('/api/auth/login', async (req, res) => {
  if (!authConfigurationReady(res)) return;
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!email || !password) return res.status(400).json({ message: 'Enter your email and password.' });

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  return res.json({ user: safeUser(user), token: createAccessToken(user) });
});

app.patch('/api/auth/profile', requireAuthenticatedUser, async (req, res) => {
  const { location } = req.body;
  if (typeof location !== 'string' || !campusLocationOptions.includes(location)) {
    return res.status(400).json({ message: 'Choose a valid campus pickup location.' });
  }
  const user = await User.findByIdAndUpdate(
    req.authUser.id,
    { location: location.trim() },
    { returnDocument: 'after', runValidators: true }
  );
  if (!user) return res.status(404).json({ message: 'Account not found. Please sign in again.' });
  return res.json({ user: safeUser(user) });
});

// ===== 2. BIKES - Availability / Reservation =====
app.get('/api/bikes', async (req, res) => {
  if (!(await ensureBikeInventoryReady(res))) return;
  const userId = optionalAuthenticatedUserId(req);
  const bikes = await CampusBike.find().sort({ id: 1 }).lean();
  return res.json(bikes.map(({ reservedBy, reservedAt, ...bike }) => ({
    ...bike,
    reservedByYou: Boolean(userId && reservedBy?.toString() === userId)
  })));
});
app.post('/api/bikes', async (req, res) => {
  if (!(await ensureBikeInventoryReady(res))) return;
  const latestBike = await CampusBike.findOne().sort({ id: -1 }).select('id').lean();
  const bike = await CampusBike.create({
    ...req.body,
    id: (latestBike?.id || 0) + 1,
    available: true
  });
  return res.json({ message: "Bike Added!", bike });
});
app.post('/api/bikes/book/:id', requireAuthenticatedUser, async (req,res) => {
  if (!(await ensureBikeInventoryReady(res))) return;
  const bikeId = Number(req.params.id);
  const bike = await CampusBike.findOneAndUpdate(
    { id: bikeId, available: true },
    { $set: { available: false, reservedBy: req.authUser.id, reservedAt: new Date() } },
    { returnDocument: 'after' }
  );
  if (!bike) {
    const existingBike = await CampusBike.exists({ id: bikeId });
    return res.status(existingBike ? 409 : 404).json({
      message: existingBike ? "Already Booked!" : "Bike not found"
    });
  }
  let book = { id: bookings.length+1, type: "Bike", item: bike.name, user: req.authUser.name, date: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) };
  bookings.push(book);
  notifications.push({ msg: `${bike.name} booked by ${book.user}` });
  res.json({ message: bike.name + " Booked!", booking: book });
});
app.post('/api/bikes/cancel/:id', requireAuthenticatedUser, async (req,res) => {
  if (!(await ensureBikeInventoryReady(res))) return;
  const bikeId = Number(req.params.id);
  const bike = await CampusBike.findOneAndUpdate(
    { id: bikeId, available: false, reservedBy: req.authUser.id },
    { $set: { available: true }, $unset: { reservedBy: 1, reservedAt: 1 } },
    { returnDocument: 'after' }
  );
  if (!bike) {
    const existingBike = await CampusBike.exists({ id: bikeId });
    if (!existingBike) return res.status(404).json({ message: 'Bike not found.' });
    return res.status(409).json({ message: 'This bike is not reserved by your account.' });
  }
  return res.json({ message: `${bike.name} reservation cancelled.` });
});

// ===== 3. RIDES - Carpool Posting / Search / Matching =====
app.get('/api/rides', (req,res) => {
  let { from, to } = req.query;
  let result = rides.filter(ride => ride.seats > 0 && ride.status === "Available");
  if(from) result = result.filter(r => r.from.toLowerCase().includes(from.toLowerCase()));
  if(to) result = result.filter(r => r.to.toLowerCase().includes(to.toLowerCase()));
  res.json(result);
});
app.post('/api/rides', requireAuthenticatedUser, (req,res) => {
  let r = { id: rides.length+1, status: "Available", ...req.body, driver: req.authUser.name };
  rides.push(r);
  notifications.push({ msg: `New Ride: ${r.from} to ${r.to} by ${r.driver}` });
  res.json({ message: "Ride Posted!", ride: r });
});
app.post('/api/rides/request/:id', requireAuthenticatedUser, async (req,res) => {
  let ride = rides.find(r => r.id == req.params.id);
  if(!ride) return res.status(404).json({ message: "Ride not found" });
  if(ride.seats <= 0) return res.status(409).json({ message: "No seats!" });
  ride.seats -= 1;
  if(ride.seats == 0) ride.status = "Full";
  let book = { id: bookings.length+1, type: "Ride", item: `${ride.from} to ${ride.to}`, user: req.authUser.name, date: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) };
  bookings.push(book);
  res.json({ message: "Ride Request Accepted! Seat Booked!", booking: book });
});

// ===== 4. BOOKINGS - Ride History =====
app.get('/api/bookings', (req,res) => res.json(bookings));
app.get('/api/bookings/summary', (req,res) => res.json({
  rideBookings: bookings.filter(booking => booking.type === "Ride").length
}));

// ===== 5. RATINGS & REVIEWS =====
app.get('/api/ratings', (req,res) => res.json(ratings));
app.post('/api/ratings', (req,res) => {
  let r = { id: ratings.length+1, ...req.body };
  ratings.push(r);
  res.json({ message: "Rating Added!", rating: r });
});

// ===== 6. NOTIFICATIONS =====
app.get('/api/notifications', (req,res) => res.json(notifications));

// ===== 7. ADMIN - Vehicle & User Management =====
app.delete('/api/bikes/:id', async (req,res) => {
  if (!(await ensureBikeInventoryReady(res))) return;
  await CampusBike.deleteOne({ id: Number(req.params.id) });
  return res.json({ message: "Bike Deleted by Admin" });
});
app.delete('/api/users/:id', (req,res) => {
  users = users.filter(u => u.id != req.params.id);
  res.json({ message: "User Deleted by Admin" });
});

app.use(express.static(frontendDist));
app.get(/.*/, (req, res) => {
  const indexFile = path.join(frontendDist, 'index.html');
  if (fs.existsSync(indexFile)) return res.sendFile(indexFile);
  res.send('EcoShare API is running. Build the client to serve the frontend here.');
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`EcoShare server running on port ${port}`));