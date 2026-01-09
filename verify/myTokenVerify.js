// middleware/auth.js
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Token manquant' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'votre_secret_jwt');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token invalide' });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
  }
  next();
};

const isUser = (req, res, next) => {
  if (req.user.role !== 'user') {
    return res.status(403).json({ error: 'Accès réservé aux utilisateurs' });
  }
  next();
};

module.exports = { verifyToken, isAdmin, isUser };


//============================================ token 2 ==========================
/* 

const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Token manquant' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'votre_secret_jwt');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token invalide' });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
  }
  next();
};

// L'administrateur peut aussi accéder aux routes utilisateur
const isUser = (req, res, next) => {
  if (req.user.role !== 'user' && req.user.role !== 'admin') {
    return res.status(403).json({ 
      error: 'Accès réservé aux utilisateurs ou administrateurs' 
    });
  }
  next();
};

// Alternative plus explicite
const isUserOrAdmin = (req, res, next) => {
  const allowedRoles = ['user', 'admin'];
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ 
      error: 'Accès non autorisé' 
    });
  }
  next();
};

// Version avec contrôle d'accès plus précis
const isUser = (req, res, next) => {
  // L'admin a tous les droits, y compris ceux des utilisateurs
  if (req.user.role === 'admin') {
    return next();
  }
  
  // Vérifier si c'est un utilisateur normal
  if (req.user.role === 'user') {
    return next();
  }
  
  // Si aucun des rôles autorisés
  return res.status(403).json({ 
    error: 'Accès non autorisé' 
  });
};

module.exports = { 
  verifyToken, 
  isAdmin, 
  isUser,  // Utilise la version qui autorise aussi l'admin
  isUserOrAdmin // Alternative pour plus de clarté
};


*/