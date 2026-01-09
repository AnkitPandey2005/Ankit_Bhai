const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const morgan = require('morgan');
const cors = require('cors');
const passport = require('passport');
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const connectDB = require('./config/db');

// Load config
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Body parser
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Logging
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// CORS
app.use(cors());

// Sessions
app.use(session({
    secret: process.env.SESSION_SECRET || 'secret',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI })
}));

const flash = require('connect-flash');

// ... (existing code)

// Passport middleware
require('./config/passport')(passport);
app.use(passport.initialize());
app.use(passport.session());

// Connect Flash
app.use(flash());

// Set global var
app.use(function (req, res, next) {
    res.locals.user = req.user || null;
    res.locals.success_msg = req.flash('success_msg');
    res.locals.error_msg = req.flash('error_msg');
    res.locals.error = req.flash('error');
    next();
});

// Static folder
app.use(express.static(path.join(__dirname, '../frontend/public')));

const expressLayouts = require('express-ejs-layouts');

// View Engine
app.use(expressLayouts);
app.set('layout', './layouts/main'); // Set default layout
app.set('views', path.join(__dirname, '../frontend/views'));
app.set('view engine', 'ejs');

// Routes
app.use('/', require('./routes/auth.routes')); // Will handle login/landing
app.use('/auth', require('./routes/auth.routes')); // For specific auth actions
app.use('/patient', require('./routes/patient.routes'));
app.use('/doctor', require('./routes/doctor.routes'));
app.use('/admin', require('./routes/admin.routes'));
// Add other routes as needed
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/appointments', require('./routes/appointment.routes'));
app.use('/api/reports', require('./routes/report.routes'));
app.use('/api/messages', require('./routes/message.routes'));
app.use('/chat', require('./routes/chat.routes'));
app.use('/consultation', require('./routes/consultation.routes'));
app.use('/patient/prescriptions', require('./routes/prescription.routes'));
app.use('/patient/health', require('./routes/health.routes'));

// Default Route (Landing Page)
app.get('/', (req, res) => {
    res.render('pages/landing', { layout: false });
});

module.exports = app;
