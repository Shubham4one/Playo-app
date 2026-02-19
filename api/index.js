const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const crypto = require('crypto');
const moment = require('moment');
const {OAuth2Client} = require('google-auth-library');

const nodemailer = require('nodemailer');

const app = express();
const port = 8000;
const cors = require('cors');
app.use(cors());

app.use(bodyParser.urlencoded({extended: false}));
app.use(bodyParser.json());

const jwt = require('jsonwebtoken');
const otpStore = new Map();
const GOOGLE_WEB_CLIENT_ID = process.env.GOOGLE_WEB_CLIENT_ID || '';
const googleClient = new OAuth2Client(
  GOOGLE_WEB_CLIENT_ID || undefined,
);

mongoose
  .connect(
    process.env.MONGO_URI ||
      'mongodb+srv://oatil_here:Shubham4one@cluster0.l46ra.mongodb.net/playoapp?retryWrites=true&w=majority',
  )
  .then(() => console.log('MongoDB connected'))
  .catch(error => console.log('MongoDB connection error', error));

mongoose.connection.on('error', error => {
  console.log('MongoDB runtime error', error);
});

app.listen(port, () => {
  console.log('Server running on port 8000');
});

const User = require('./models/user');
const Game = require('./models/game');
const Venue = require('./models/venue');

app.post('/register', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res
        .status(503)
        .json({error: 'Database not connected. Please start MongoDB.'});
    }

    const userData = req.body;
    const {email, password, firstName, image} = userData || {};

    if (!email || !password || !firstName || !image) {
      return res.status(400).json({error: 'Missing required registration fields'});
    }

    const existingUser = await User.findOne({email});
    if (existingUser) {
      return res.status(409).json({error: 'Email already registered'});
    }

    const newUser = new User(userData);

    await newUser.save();

    const secretKey = crypto.randomBytes(32).toString('hex');

    const token = jwt.sign({userId: newUser._id}, secretKey);

    res.status(200).json({token});
  } catch (error) {
    console.log('Error creating user', error);
    res.status(500).json({error: error.message || 'Internal server error'});
  }
});

app.post('/login', async (req, res) => {
  try {
    const {email, password} = req.body;

    const user = await User.findOne({email});
    if (!user) {
      return res.status(401).json({message: 'Invalid email'});
    }

    if (user.password !== password) {
      return res.status(401).json({message: 'Invalid password'});
    }

    const secretKey = crypto.randomBytes(32).toString('hex');

    const token = jwt.sign({userId: user._id}, secretKey);

    res.status(200).json({token});
  } catch (error) {
    console.log('error loggin in', error);
    res.status(500).json({message: 'Error loggin In'});
  }
});

app.post('/auth/google', async (req, res) => {
  try {
    const {idToken} = req.body || {};
    if (!idToken) {
      return res.status(400).json({message: 'Google idToken is required'});
    }

    if (!GOOGLE_WEB_CLIENT_ID) {
      return res.status(500).json({
        message:
          'GOOGLE_WEB_CLIENT_ID is not configured on backend environment',
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: GOOGLE_WEB_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    if (!payload?.email) {
      return res.status(400).json({message: 'Invalid Google token payload'});
    }

    if (payload.email_verified === false) {
      return res.status(401).json({message: 'Google email is not verified'});
    }

    let user = await User.findOne({email: payload.email});
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      const firstName =
        payload.given_name ||
        payload.name?.split(' ')?.[0] ||
        payload.email.split('@')[0] ||
        'Player';
      const lastName = payload.family_name || '';
      const image =
        payload.picture ||
        'https://cdn-icons-png.flaticon.com/128/149/149071.png';

      user = new User({
        email: payload.email,
        password: crypto.randomBytes(16).toString('hex'),
        firstName,
        lastName,
        image,
      });
      await user.save();
    }

    const secretKey = crypto.randomBytes(32).toString('hex');
    const token = jwt.sign({userId: user._id}, secretKey);

    return res.status(200).json({
      token,
      isNewUser,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        image: user.image,
      },
    });
  } catch (error) {
    console.log('Google auth error', error);
    return res.status(500).json({message: 'Failed to authenticate with Google'});
  }
});

app.post('/send-otp', async (req, res) => {
  try {
    const {email} = req.body || {};
    if (!email) {
      return res.status(400).json({message: 'Email is required'});
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore.set(email, {
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    // Optional email sending can be configured via env vars.
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: email,
        subject: 'Playo OTP Verification',
        text: `Your OTP is ${otp}. It is valid for 10 minutes.`,
      });
    }

    // Keep dev experience simple without blocking on SMTP setup.
    return res.status(200).json({
      message: 'OTP sent successfully',
      ...(process.env.NODE_ENV !== 'production' ? {otp} : {}),
    });
  } catch (error) {
    console.error('Error sending OTP', error);
    return res.status(500).json({message: 'Failed to send OTP'});
  }
});

app.post('/verify-otp', async (req, res) => {
  try {
    const {email, otp} = req.body || {};
    if (!email || !otp) {
      return res.status(400).json({message: 'Email and OTP are required'});
    }

    const entry = otpStore.get(email);
    if (!entry) {
      return res.status(400).json({message: 'OTP not found. Request a new OTP'});
    }

    if (Date.now() > entry.expiresAt) {
      otpStore.delete(email);
      return res.status(400).json({message: 'OTP expired'});
    }

    const otpValue = Array.isArray(otp) ? otp.join('') : String(otp);
    if (otpValue !== entry.otp) {
      return res.status(400).json({message: 'Invalid OTP'});
    }

    otpStore.delete(email);
    return res.status(200).json({message: 'OTP verified successfully'});
  } catch (error) {
    console.error('Error verifying OTP', error);
    return res.status(500).json({message: 'Failed to verify OTP'});
  }
});

app.get('/user/:userId', async (req, res) => {
  try {
    const {userId} = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(500).json({message: 'User not found'});
    }

    return res.status(200).json({user});
  } catch (error) {
    res.status(500).json({message: 'Error fetching the user details'});
  }
});

app.put('/user/:userId', async (req, res) => {
  try {
    const {userId} = req.params;
    const {firstName, lastName, image} = req.body || {};

    const updates = {};
    if (typeof firstName === 'string') {
      const value = firstName.trim();
      if (!value) {
        return res.status(400).json({message: 'First name cannot be empty'});
      }
      updates.firstName = value;
    }

    if (typeof lastName === 'string') {
      updates.lastName = lastName.trim();
    }

    if (typeof image === 'string') {
      const value = image.trim();
      if (!value) {
        return res.status(400).json({message: 'Image URL cannot be empty'});
      }
      updates.image = value;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({message: 'No valid profile fields provided'});
    }

    const user = await User.findByIdAndUpdate(userId, updates, {new: true});
    if (!user) {
      return res.status(404).json({message: 'User not found'});
    }

    return res.status(200).json({
      message: 'Profile updated successfully',
      user,
    });
  } catch (error) {
    console.error('Error updating user profile', error);
    return res.status(500).json({message: 'Error updating user profile'});
  }
});

app.post('/creategame', async (req, res) => {
  try {
    const {sport, area, date, time, admin, totalPlayers} = req.body;

    const activityAccess = 'public';

    const sportValue = String(sport || '').trim();
    const areaValue = String(area || '').trim();
    const dateValue = String(date || '').trim();
    const timeValue = String(time || '').trim();
    const playersCount = Number(totalPlayers);

    if (!sportValue || !areaValue || !dateValue || !timeValue || !admin) {
      return res.status(400).json({message: 'Missing required fields'});
    }

    if (!Number.isInteger(playersCount)) {
      return res
        .status(400)
        .json({message: 'Total players must be a whole number'});
    }

    if (playersCount < 2 || playersCount > 30) {
      return res
        .status(400)
        .json({message: 'Total players must be between 2 and 30'});
    }

    const [startPart, endPart] = timeValue.split('-').map(part => part.trim());
    if (!startPart || !endPart) {
      return res
        .status(400)
        .json({message: 'Invalid time format. Use "start - end"'});
    }

    const currentYear = moment().year();
    const startDateTime = moment(
      `${dateValue} ${currentYear} ${startPart}`,
      ['Do MMMM YYYY h:mm A', 'Do MMMM YYYY h:mma'],
      true,
    );
    const endDateTime = moment(
      `${dateValue} ${currentYear} ${endPart}`,
      ['Do MMMM YYYY h:mm A', 'Do MMMM YYYY h:mma'],
      true,
    );

    if (!startDateTime.isValid() || !endDateTime.isValid()) {
      return res.status(400).json({message: 'Invalid date or time'});
    }

    if (!endDateTime.isAfter(startDateTime)) {
      return res
        .status(400)
        .json({message: 'End time must be after start time'});
    }

    if (!startDateTime.isAfter(moment())) {
      return res
        .status(400)
        .json({message: 'Cannot create a game in the past'});
    }

    console.log('sport', sport);
    console.log(area);
    console.log(date);
    console.log(admin);

    const newGame = new Game({
      sport: sportValue,
      area: areaValue,
      date: dateValue,
      time: timeValue,
      admin,
      totalPlayers: playersCount,
      players: [admin],
    });

    const savedGame = await newGame.save();
    res.status(200).json(savedGame);
  } catch (err) {
    console.error(err);
    res.status(500).json({message: 'Failed to create game'});
  }
});

app.get('/games', async (req, res) => {
  try {
    const games = await Game.find({})
      .populate('admin')
      .populate('players', 'image firstName lastName');

    const currentDate = moment();

    // Filter games based on current date and time
    const filteredGames = games.filter(game => {
      const gameDate = moment(game.date, 'Do MMMM'); // Assuming your date is stored in "9th July" format

      console.log('game Date', gameDate);
      const gameTime = game.time.split(' - ')[0]; // Get the start time of the game
      console.log('game time', gameTime);
      const gameDateTime = moment(
        `${gameDate.format('YYYY-MM-DD')} ${gameTime}`,
        'YYYY-MM-DD h:mm A',
      );

      console.log('gamedateTime', gameDateTime);

      return gameDateTime.isAfter(currentDate);
    });

    const formattedGames = filteredGames.map(game => ({
      _id: game._id,
      sport: game.sport,
      date: game.date,
      time: game.time,
      area: game.area,
      players: game.players.map(player => ({
        _id: player._id,
        imageUrl: player.image, // Player's image URL
        name: `${player.firstName} ${player.lastName}`, // Optional: Player's name
      })),
      totalPlayers: game.totalPlayers,
      queries: game.queries,
      requests: game.requests,
      isBooked: game.isBooked,
      adminName: `${game.admin.firstName} ${game.admin.lastName}`,
      adminUrl: game.admin.image, // Assuming the URL is stored in the image field
      matchFull:game.matchFull
    }));
    res.json(formattedGames);
  } catch (err) {
    console.error(err);
    res.status(500).json({message: 'Failed to fetch games'});
  }
});

app.get('/upcoming', async (req, res) => {
  try {
    const userId = req.query.userId; // Assuming you have user authentication and req.user contains the authenticated user's info

    console.log('userId', userId);

    // Fetch games where the user is either the admin or a player
    const games = await Game.find({
      $or: [
        {admin: userId}, // Check if the user is the admin
        {players: userId}, // Check if the user is in the players list
      ],
    })
      .populate('admin')
      .populate('players', 'image firstName lastName');

    // Format games with the necessary details
    const formattedGames = games.map(game => ({
      _id: game._id,
      sport: game.sport,
      date: game.date,
      time: game.time,
      area: game.area,
      players: game.players.map(player => ({
        _id: player._id,
        imageUrl: player.image, // Player's image URL
        name: `${player.firstName} ${player.lastName}`, // Optional: Player's name
      })),
      totalPlayers: game.totalPlayers,
      queries: game.queries,
      requests: game.requests,
      isBooked: game.isBooked,
      courtNumber: game.courtNumber,
      adminName: `${game.admin.firstName} ${game.admin.lastName}`,
      adminUrl: game.admin.image, // Assuming the URL is stored in the image field
      isUserAdmin: game.admin._id.toString() === userId,
      matchFull:game.matchFull
    }));

    res.json(formattedGames);
  } catch (err) {
    console.error(err);
    res.status(500).json({message: 'Failed to fetch upcoming games'});
  }
});

app.post('/games/:gameId/request', async (req, res) => {
  try {
    const {userId, comment} = req.body; // Assuming the userId and comment are sent in the request body
    const {gameId} = req.params;

    // Find the game by ID
    const game = await Game.findById(gameId);

    if (!game) {
      return res.status(404).json({message: 'Game not found'});
    }

    // Check if the user has already requested to join the game
    const existingRequest = game.requests.find(
      request => request.userId.toString() === userId,
    );
    if (existingRequest) {
      return res.status(400).json({message: 'Request already sent'});
    }

    // Add the user's ID and comment to the requests array
    game.requests.push({userId, comment});

    // Save the updated game document
    await game.save();

    res.status(200).json({message: 'Request sent successfully'});
  } catch (err) {
    console.error(err);
    res.status(500).json({message: 'Failed to send request'});
  }
});

app.get('/games/:gameId/requests', async (req, res) => {
  try {
    const {gameId} = req.params;
    const game = await Game.findById(gameId).populate({
      path: 'requests.userId',
      select: 'email firstName lastName image skill noOfGames playpals sports', // Select the fields you want to include
    });

    if (!game) {
      return res.status(404).json({message: 'Game not found'});
    }

    const requestsWithUserInfo = game.requests.map(request => ({
      userId: request.userId._id,
      email: request.userId.email,
      firstName: request.userId.firstName,
      lastName: request.userId.lastName,
      image: request.userId.image,
      skill: request.userId.skill,
      noOfGames: request.userId.noOfGames,
      playpals: request.userId.playpals,
      sports: request.userId.sports,
      comment: request.comment,
    }));

    res.json(requestsWithUserInfo);
  } catch (err) {
    console.error(err);
    res.status(500).json({message: 'Failed to fetch requests'});
  }
});

app.post('/accept', async (req, res) => {
  const {gameId, userId} = req.body;

  console.log('user', userId);

  console.log('heyy', gameId);

  try {
    // Find the game
    const game = await Game.findById(gameId);
    if (!game) {
      return res.status(404).json({message: 'Game not found'});
    }

    game.players.push(userId);

    // Remove the user from the requests array
    // game.requests.splice(requestIndex, 1);

    await Game.findByIdAndUpdate(
      gameId,
      {
        $pull: {requests: {userId: userId}},
      },
      {new: true},
    );

    // Save the updated game
    await game.save();

    res.status(200).json({message: 'Request accepted', game});
  } catch (error) {
    console.error(error);
    res.status(500).json({message: 'Server error'});
  }
});

app.get('/game/:gameId/players', async (req, res) => {
  try {
    const {gameId} = req.params;
    const game = await Game.findById(gameId).populate('players');

    if (!game) {
      return res.status(404).json({message: 'Game not found'});
    }

    res.status(200).json(game.players);
  } catch (err) {
    console.error(err);
    res.status(500).json({message: 'Failed to fetch players'});
  }
});

const venues = [
  {
    name: '147 One Four Seven Snooker, Billiards and Pool Sports Academy',
    rating: 4,
    deferLink: 'https://playo.page.link/ry8TT',
    fullLink:
      'https://playo.co/venue/?venueId=4ec5b58f-d58f-4ce1-8c84-2caa63007ecc',
    avgRating: 4,
    ratingCount: 3,
    lat: 12.9341796,
    lng: 77.6101537,
    icon: 'https://maps.google.com/mapfiles/kml/paddle/4-lv.png',
    filter_by: ['Pool', 'Snooker'],
    sportsAvailable: [
      {
        id: '10',
        name: 'Badminton',
        icon: 'badminton',
        price: 500,
        courts: [
          {
            id: '10',
            name: 'Standard synthetic court 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Standard synthetic court 2',
            number: 2,
          },
          {
            id: '12',
            name: 'Standard synthetic court 3',
            number: 3,
          },
        ],
      },

      {
        id: '11',
        name: 'Cricket',
        icon: 'cricket',
        price: 1100,
        courts: [
          {
            id: '10',
            name: 'Full Pitch 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Full Pitch 2',
            number: 2,
          },
        ],
      },
      {
        id: '12',
        name: 'Tennis',
        icon: 'tennis',
        price: 900,
        courts: [
          {
            id: '10',
            name: 'Court 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Court 2',
            number: 2,
          },
        ],
      },
    ],
    image:"https://playo.gumlet.io/FIGURINEFITNESSINDIRANAGAR/SnookerRoom1652349575145.jpeg?mode=crop&crop=smart&h=200&width=450&q=75",
    location:
      'No. 27, Museum Rd, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka',
    address:"AVS Compound, 1st Floor, 1st Cross",
    bookings: [],
  },
  {
    name: 'OvalNet Badminton Academy - Sahakar Nagar',
    rating: 4,
    deferLink: "https://z34v4.app.goo.gl/MAAX",
    fullLink: "https://playo.co/venue/?venueId=afbe7186-2f86-4215-8715-4b967f166b09",
    avgRating: 4,
    ratingCount: 3,
    "lat": 13.059883,
    "lng": 77.582389,
    icon: 'https://maps.google.com/mapfiles/kml/paddle/4-lv.png',
    filter_by: ['Pool', 'Snooker'],
    sportsAvailable: [
      {
        id: '10',
        name: 'Badminton',
        icon: 'badminton',
        price: 500,
        courts: [
          {
            id: '10',
            name: 'Standard synthetic court 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Standard synthetic court 2',
            number: 2,
          },
          {
            id: '12',
            name: 'Standard synthetic court 3',
            number: 3,
          },
        ],
      },

      {
        id: '11',
        name: 'Cricket',
        icon: 'cricket',
        price: 1100,
        courts: [
          {
            id: '10',
            name: 'Full Pitch 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Full Pitch 2',
            number: 2,
          },
        ],
      },
      {
        id: '12',
        name: 'Tennis',
        icon: 'tennis',
        price: 900,
        courts: [
          {
            id: '10',
            name: 'Court 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Court 2',
            number: 2,
          },
        ],
      },
    ],
    image:"https://playo.gumlet.io/OVALNETBADMINTONACADEMY/OvalNetBadmintonAcademy6.jpg?mode=crop&crop=smart&h=200&width=450&q=75",
    location:
      'No. 27, Museum Rd, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka',
    address:"No. 3/1, Kodigehalli Main Road, Adjacent to Cauvery College",
    bookings: [],
  },
  {
    name: 'OvalNet Badminton Academy - Sahakar Nagar',
    rating: 4,
    deferLink: "https://z34v4.app.goo.gl/MAAX",
    fullLink: "https://playo.co/venue/?venueId=afbe7186-2f86-4215-8715-4b967f166b09",
    avgRating: 4,
    ratingCount: 3,
    "lat": 13.059883,
    "lng": 77.582389,
    icon: 'https://maps.google.com/mapfiles/kml/paddle/4-lv.png',
    filter_by: ['Pool', 'Snooker'],
    sportsAvailable: [
      {
        id: '10',
        name: 'Badminton',
        icon: 'badminton',
        price: 500,
        courts: [
          {
            id: '10',
            name: 'Standard synthetic court 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Standard synthetic court 2',
            number: 2,
          },
          {
            id: '12',
            name: 'Standard synthetic court 3',
            number: 3,
          },
        ],
      },

      {
        id: '11',
        name: 'Cricket',
        icon: 'cricket',
        price: 1100,
        courts: [
          {
            id: '10',
            name: 'Full Pitch 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Full Pitch 2',
            number: 2,
          },
        ],
      },
      {
        id: '12',
        name: 'Tennis',
        icon: 'tennis',
        price: 900,
        courts: [
          {
            id: '10',
            name: 'Court 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Court 2',
            number: 2,
          },
        ],
      },
    ],
    image:"https://playo.gumlet.io/OVALNETBADMINTONACADEMY/OvalNetBadmintonAcademy6.jpg?mode=crop&crop=smart&h=200&width=450&q=75",
    location:
      'No. 27, Museum Rd, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka',
    address:"No. 3/1, Kodigehalli Main Road, Adjacent to Cauvery College",
    bookings: [],
  },
  {
    name: 'Play Zone - Sahakarnagar (Shree Vayu Badminton Arena)',
    rating: 4,
    fullLink: "https://playo.co/venue?venueId=6bb450c0-318b-49e5-b7c0-c02a37d34ef8",
    deferLink: "https://z34v4.app.goo.gl/4Kqo",
    avgRating: 4,
    ratingCount: 3,
    lat: 13.053750730700056,
    lng: 77.57626923775621,
    icon: 'https://maps.google.com/mapfiles/kml/paddle/4-lv.png',
    filter_by: ['Pool', 'Snooker'],
    sportsAvailable: [
      {
        id: '10',
        name: 'Badminton',
        icon: 'badminton',
        price: 500,
        courts: [
          {
            id: '10',
            name: 'Standard synthetic court 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Standard synthetic court 2',
            number: 2,
          },
          {
            id: '12',
            name: 'Standard synthetic court 3',
            number: 3,
          },
        ],
      },

      {
        id: '11',
        name: 'Cricket',
        icon: 'cricket',
        price: 1100,
        courts: [
          {
            id: '10',
            name: 'Full Pitch 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Full Pitch 2',
            number: 2,
          },
        ],
      },
      {
        id: '12',
        name: 'Tennis',
        icon: 'tennis',
        price: 900,
        courts: [
          {
            id: '10',
            name: 'Court 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Court 2',
            number: 2,
          },
        ],
      },
    ],
    image:"https://playo.gumlet.io/PLAYZONESAHAKARNAGARSHREEVAYUBADMINTONARENA20231206074712995440/PlayZoneSahakarnagarShreeVayuBadmintonArena1701880566748.jpeg?mode=crop&crop=smart&h=200&width=450&q=75",
    location:
      'No. 27, Museum Rd, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka',
    address:"Sahakar Nagar road, Adjacent to AMCO layout and Tata Nagar, Hebbal",
    bookings: [],
  },
  {
    name: 'VIN Badminton',
    rating: 4,
    deferLink: "https://z34v4.app.goo.gl/RTF4",
    fullLink: "https://playo.co/venue/?venueId=37f3675b-dfd2-4f30-8506-a3883abef902",
    avgRating: 4,
    ratingCount: 3,
    lat: 13.071497063988476,
    lng: 77.58706385591489,
    icon: 'https://maps.google.com/mapfiles/kml/paddle/4-lv.png',
    filter_by: ['Pool', 'Snooker'],
    sportsAvailable: [
      {
        id: '10',
        name: 'Badminton',
        icon: 'badminton',
        price: 500,
        courts: [
          {
            id: '10',
            name: 'Standard synthetic court 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Standard synthetic court 2',
            number: 2,
          },
          {
            id: '12',
            name: 'Standard synthetic court 3',
            number: 3,
          },
        ],
      },

      {
        id: '11',
        name: 'Cricket',
        icon: 'cricket',
        price: 1100,
        courts: [
          {
            id: '10',
            name: 'Full Pitch 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Full Pitch 2',
            number: 2,
          },
        ],
      },
      {
        id: '12',
        name: 'Tennis',
        icon: 'tennis',
        price: 900,
        courts: [
          {
            id: '10',
            name: 'Court 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Court 2',
            number: 2,
          },
        ],
      },
    ],
    image:"https://playo.gumlet.io/VINI5BADMINTONARENA20240226042742110513/Vini5BadmintonArena1709376498394.jpg?mode=crop&crop=smart&h=200&width=450&q=75",
    location:
      'No. 27, Museum Rd, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka',
    address:"Vini5 badminton arena, 5th main road, Canara bank layout",
    bookings: [],
  },
  {
    name: 'Serve & Smash Badminton Academy',
    rating: 4,
    fullLink: "https://playo.co/venue?venueId=a0c6ceb4-d09b-4fcf-bafd-6c949a55590c",
    deferLink: "https://z34v4.app.goo.gl/3k9a",
    avgRating: 4,
    ratingCount: 3,
    lat: 13.045735,
    lng: 77.572929,
    icon: 'https://maps.google.com/mapfiles/kml/paddle/4-lv.png',
    filter_by: ['Pool', 'Snooker'],
    sportsAvailable: [
      {
        id: '10',
        name: 'Badminton',
        icon: 'badminton',
        price: 500,
        courts: [
          {
            id: '10',
            name: 'Standard synthetic court 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Standard synthetic court 2',
            number: 2,
          },
          {
            id: '12',
            name: 'Standard synthetic court 3',
            number: 3,
          },
        ],
      },

      {
        id: '11',
        name: 'Cricket',
        icon: 'cricket',
        price: 1100,
        courts: [
          {
            id: '10',
            name: 'Full Pitch 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Full Pitch 2',
            number: 2,
          },
        ],
      },
      {
        id: '12',
        name: 'Tennis',
        icon: 'tennis',
        price: 900,
        courts: [
          {
            id: '10',
            name: 'Court 1',
            number: 1,
          },
          {
            id: '11',
            name: 'Court 2',
            number: 2,
          },
        ],
      },
    ],
    image:"https://playo.gumlet.io/SERVESMASH20191003055000886885/ServeSmash0.jpeg?mode=crop&crop=smart&h=200&width=450&q=75",
    location:
      'No. 27, Museum Rd, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka',
    address:"1st Cross, RMV 2nd Stage, Nagashettihalli bangalore",
    bookings: [],
  },
  // Add more venues as need
];

async function addVenues() {
  for (const venueData of venues) {
    // Check if the venue already exists
    const existingVenue = await Venue.findOne({name: venueData.name});

    if (existingVenue) {
      console.log(`Venue "${venueData.name}" already exists. Skipping.`);
    } else {
      // Add the new venue
      const newVenue = new Venue(venueData);
      await newVenue.save();
      console.log(`Venue "${venueData.name}" added successfully.`);
    }
  }
}

addVenues().catch(err => {
  console.error('Error adding venues:', err);
});

app.get('/venues', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      // Avoid hanging requests when Mongo is unavailable.
      return res.status(200).json(venues);
    }

    const venues = await Venue.find({});
    console.log('ven', venues);
    res.status(200).json(venues);
  } catch (error) {
    console.error(error);
    // Keep Book screen usable even if DB query fails.
    return res.status(200).json(venues);
  }
});

app.get('/bookings/:userId', async (req, res) => {
  try {
    const {userId} = req.params;
    if (!userId) {
      return res.status(400).json({message: 'userId is required'});
    }

    const venues = await Venue.find({'bookings.user': userId});
    const bookings = [];

    venues.forEach(venue => {
      (venue.bookings || []).forEach(booking => {
        if (booking?.user?.toString() === userId) {
          bookings.push({
            bookingId: booking._id,
            venueId: venue._id,
            venueName: venue.name,
            venueImage: venue.image,
            venueAddress: venue.address,
            courtNumber: booking.courtNumber,
            date: booking.date,
            time: booking.time,
            game: booking.game || null,
            createdAt:
              typeof booking._id?.getTimestamp === 'function'
                ? booking._id.getTimestamp()
                : null,
          });
        }
      });
    });

    bookings.sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bTime - aTime;
    });

    return res.status(200).json(bookings);
  } catch (error) {
    console.error('Failed to fetch bookings:', error);
    return res.status(500).json({message: 'Failed to fetch user bookings'});
  }
});

app.post('/book', async (req, res) => {
  const {courtNumber, date, time, userId, name, game} = req.body;

  console.log('game', game);

  try {
    if (!courtNumber || !date || !time || !name || !userId) {
      return res.status(400).json({message: 'Missing required booking fields'});
    }

    const venue = await Venue.findOne({name: name});
    if (!venue) {
      return res.status(404).json({message: 'Venue not found'});
    }

    // console.log('Venue', venue);
    // Check for booking conflicts
    const bookingConflict =
      venue.bookings &&
      venue.bookings.find(
        booking =>
          booking.courtNumber === courtNumber &&
          booking.date === date &&
          booking.time === time,
      );
    if (bookingConflict) {
      return res.status(400).json({message: 'Slot already booked'});
    }
    // Add new booking
    venue.bookings.push({courtNumber, date, time, user: userId, game});

    await venue.save();

    if (game) {
      await Game.findByIdAndUpdate(game, {
        isBooked: true,
        courtNumber: courtNumber,
      });
    }
    res.status(200).json({message: 'Booking successful', venue});
  } catch (error) {
    console.error(error);
    res.status(500).json({message: 'Server error'});
  }
});


app.post('/toggle-match-full', async (req, res) => {
  try {
    const { gameId } = req.body;

    // Find the game by its ID
    const game = await Game.findById(gameId);
    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    // Toggle the matchFull status
    game.matchFull = !game.matchFull;
    await game.save();

    res.json({ message: 'Match full status updated', matchFull: game.matchFull });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to update match full status' });
  }
});
