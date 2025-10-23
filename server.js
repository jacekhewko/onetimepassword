import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import storage from './storage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// API Routes

// Create a new secret
app.post('/api/secrets', (req, res) => {
  try {
    const { secret, expiresInMinutes } = req.body;

    if (!secret || typeof secret !== 'string') {
      return res.status(400).json({ error: 'Secret is required and must be a string' });
    }

    if (secret.length > 10000) {
      return res.status(400).json({ error: 'Secret is too large (max 10000 characters)' });
    }

    const expires = expiresInMinutes ? parseInt(expiresInMinutes) : 60;
    
    if (expires < 1 || expires > 1440) {
      return res.status(400).json({ error: 'Expiration must be between 1 and 1440 minutes' });
    }

    const id = storage.store(secret, expires);
    const url = `${req.protocol}://${req.get('host')}/secret/${id}`;

    res.json({ 
      id, 
      url,
      expiresInMinutes: expires
    });
  } catch (error) {
    console.error('Error creating secret:', error);
    res.status(500).json({ error: 'Failed to create secret' });
  }
});

// Retrieve a secret (one-time access)
app.get('/api/secrets/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    const secret = storage.retrieve(id);

    if (!secret) {
      return res.status(404).json({ 
        error: 'Secret not found or already accessed' 
      });
    }

    res.json({ secret });
  } catch (error) {
    console.error('Error retrieving secret:', error);
    res.status(500).json({ error: 'Failed to retrieve secret' });
  }
});

// Check if secret exists (without retrieving)
app.head('/api/secrets/:id', (req, res) => {
  const { id } = req.params;
  
  if (storage.exists(id)) {
    res.status(200).end();
  } else {
    res.status(404).end();
  }
});

// Get server stats
app.get('/api/stats', (req, res) => {
  res.json(storage.getStats());
});

// Frontend routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/secret/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'view.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🔐 One-Time Password Server running on http://localhost:${PORT}`);
  console.log(`📝 Create secrets at http://localhost:${PORT}`);
});
