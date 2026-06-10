const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const result = dotenv.config();
if (result.error) {
  console.warn('Warning: .env file not found or could not be loaded');
}

const authRoutes = require('./routes/auth');
const reportRoutes = require('./routes/reports');
const userRoutes = require('./routes/users');
const departmentRoutes = require('./routes/departments');
const performanceRoutes = require('./routes/performance');
const organizationRoutes = require('./routes/organizationRoutes');
const alumniRoutes = require('./routes/alumniRoutes');
const subjectRoutes = require('./routes/subjectRoutes');
const competencyRoutes = require('./routes/competencyRoutes');
const batchRoutes = require('./routes/batchRoutes');
const logbookStructureRoutes = require('./routes/logbookStructure');
const notificationRoutes = require('./routes/notifications');
const traineeFeedbackRoutes = require('./routes/traineeFeedback');
const thesisRoutes = require('./routes/thesisRoutes');
const academicRoutes = require('./routes/academic');
const clinicalRoutes = require('./routes/clinicalRoutes');
const achievementsRoutes = require('./routes/achievementsRoutes');
const formativeAssessmentRoutes = require('./routes/formativeAssessment');
const logRoutes = require('./routes/unifiedLogs');
const aetcomSkillsRoutes = require('./routes/aetcomSkills');



require('./db'); // ensure DB initializes

const app = express();
const PORT = process.env.PORT || 5002;

// Fallback for JWT_SECRET to prevent startup crashes
if (!process.env.JWT_SECRET) {
  console.warn('WARNING: JWT_SECRET is not defined in .env. Using a default fallback (not secure for production).');
  process.env.JWT_SECRET = 'fallback_secret_for_emergency_use_only';
}


/**
 * =========================
 * Allowed Origins
 * =========================
 */
const allowedOrigins = Array.from(new Set(
  [
    'http://localhost:3000',
    process.env.FRONTEND_URL,
    process.env.FRONTEND_URL?.replace(/\/$/, '')
  ].filter(Boolean)
));

/**
 * =========================
 * Middleware
 * =========================
 */
app.use(express.json());

// Disable caching in development to prevent ERR_CACHE_READ_FAILURE
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Pre-flight support for Private Network Access
app.use((req, res, next) => {
  if (req.headers['access-control-request-private-network']) {
    res.setHeader('Access-Control-Allow-Private-Network', 'true');
  }
  next();
});

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);

    const isLocal = origin.startsWith('http://localhost') ||
                    origin.startsWith('http://127.0.0.1') ||
                    /^http:\/\/192\.168\.\d+\.\d+/.test(origin) ||
                    /^http:\/\/10\.\d+\.\d+\.\d+/.test(origin) ||
                    /^http:\/\/172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+/.test(origin) ||
                    origin.endsWith('.exp.direct');

    if (isLocal || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // Return null, false to block without throwing a server-side error
    callback(null, false);
  },
  credentials: true
}));

const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// Routes
app.use('/api/auth', authRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/users', userRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/organization', organizationRoutes);
app.use('/api/alumni', alumniRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/competencies', competencyRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/logbook-structure', logbookStructureRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/trainee-feedback', traineeFeedbackRoutes);
app.use('/api/thesis', thesisRoutes);
app.use('/api/academic', academicRoutes);
app.use('/api/clinical', clinicalRoutes);
app.use('/api/achievements', achievementsRoutes);
app.use('/api/formative-assessment', formativeAssessmentRoutes);
app.use('/api/aetcom-skills', aetcomSkillsRoutes);


app.get('/', (req, res) => {
  res.send('Elogbook Backend Running');
});


/**
 * Global error handler
 */
app.use((err, req, res, next) => {
  console.error('UNHANDLED ERROR:', err);
  if (err.message && err.message.includes('Only PDF and image files are allowed')) {
    return res.status(400).json({
      message: err.message
    });
  }
  res.status(500).json({
    message: 'Internal Server Error'
  });
});

/**
 * =========================
 * Start server
 * =========================
 */
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend listening on port ${PORT}`);
});
