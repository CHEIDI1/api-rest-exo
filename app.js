const express = require('express');
const app = express();

app.use(express.json()); // Pour lire le body JSON

// ============================================
// EXERCICE 1 — Logger professionnel
// ============================================
const logger = (req, res, next) => {
  const date = new Date().toISOString().split('T')[0];
  console.log(`[${date}] ${req.method} ${req.url}`);
  next();
};

// ============================================
// EXERCICE 2 — Protection route Admin
// ============================================
const isAdmin = (req, res, next) => {
  if (req.query.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Accès interdit' });
  }
};

// ============================================
// EXERCICE 3 — Vérification token utilisateur
// ============================================
const checkToken = (req, res, next) => {
  const token = req.query.token;
  if (token === 'student123') {
    next();
  } else {
    res.status(401).json({ message: 'Utilisateur non authentifié' });
  }
};

// ============================================
// EXERCICE 4 — Limiteur de requêtes
// ============================================
let requestCount = 0;
const LIMIT = 5;

const rateLimiter = (req, res, next) => {
  requestCount++;
  if (requestCount > LIMIT) {
    return res.status(429).json({ message: 'Trop de requêtes' });
  }
  next();
};

// ============================================
// EXERCICE 5 — Analyse API
// ============================================
const apiAnalyzer = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.url}`);
    console.log(`Temps: ${duration}ms`);
    if (req.body && Object.keys(req.body).length > 0) {
      console.log('Body:', req.body);
    }
  });
  next();
};

// ============================================
// MIDDLEWARES GLOBAUX
// ============================================
app.use(logger);
app.use(rateLimiter);
app.use(apiAnalyzer);

// ============================================
// ROUTES
// ============================================

// Route publique
app.get('/courses', (req, res) => {
  res.send(`Liste des cours — requête n°${requestCount}`);
});

// Route protégée par token (Ex 3)
app.get('/profile', checkToken, (req, res) => {
  res.send('Accès autorisé — Profil étudiant');
});

// Route protégée par rôle admin (Ex 2)
app.get('/admin', isAdmin, (req, res) => {
  res.send('Bienvenue Admin');
});

// Route pour tester le body JSON (Ex 5)
app.post('/courses', (req, res) => {
  res.json({ success: true, recu: req.body });
});

// BONUS — Dashboard ultra sécurisé
app.get('/dashboard', checkToken, isAdmin, (req, res) => {
  res.send('Dashboard sécurisé');
});

// ============================================
// DÉMARRAGE DU SERVEUR
// ============================================
app.listen(3000, () => {
  console.log('StudentHub démarré sur http://localhost:3000');
});