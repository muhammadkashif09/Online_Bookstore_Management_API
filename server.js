require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const booksRouter = require('./routes/books');

const app = express();
let databaseConnection;

async function ensureDatabase(req, res, next) {
  if (mongoose.connection.readyState === 1 || !process.env.MONGODB_URI) return next();
  try {
    if (!databaseConnection) {
      databaseConnection = mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
        .catch((error) => { databaseConnection = null; throw error; });
    }
    await databaseConnection;
    next();
  } catch (error) {
    console.error(`MongoDB request connection failed: ${error.message}`);
    res.status(503).json({ success: false, message: 'The book database is unavailable. Check MONGODB_URI and Atlas network access.' });
  }
}

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false }));
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
});
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/books', ensureDatabase, booksRouter);
app.get('/api/health', ensureDatabase, (req, res) => res.json({ success: true, service: 'Kash & Papers API', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.use('/api', (req, res) => res.status(404).json({ success: false, message: `API route ${req.method} ${req.originalUrl} was not found.` }));
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, 'public', 'index.html')));
app.use((error, req, res, next) => {
  console.error(`[${new Date().toISOString()}]`, error);
  if (res.headersSent) return next(error);
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) return res.status(400).json({ success: false, message: 'Request body must contain valid JSON.' });
  if (error.name === 'ValidationError') return res.status(400).json({ success: false, message: 'Please check the supplied book details.', errors: Object.values(error.errors).map((item) => item.message) });
  if (error.name === 'CastError') return res.status(400).json({ success: false, message: 'A supplied value has an invalid format.' });
  if (error.code === 11000) return res.status(400).json({ success: false, message: 'A book with those details already exists.' });
  res.status(500).json({ success: false, message: 'Something went wrong while handling the request.' });
});

const port = Number(process.env.PORT) || 3000;
async function start() {
  if (process.env.MONGODB_URI) {
    try { await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 }); console.log('MongoDB connected.'); }
    catch (error) { console.error(`MongoDB connection failed: ${error.message}`); console.error('The storefront and health endpoint will still run. Set MONGODB_URI to enable the catalogue API.'); }
  } else console.warn('MONGODB_URI is not configured. Add it to .env to enable book data.');
  app.listen(port, () => console.log(`Kash & Papers is ready at http://localhost:${port}`));
}

if (require.main === module) start();
module.exports = app;
