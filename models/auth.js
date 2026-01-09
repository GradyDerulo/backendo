const db = require('../config/database');
const bcrypt = require('bcrypt');

// Fonction utilitaire pour convertir les blobs en base64
function convertBlobsToBase64(user) {
  if (!user) return user;
  
  const processedUser = { ...user };
  
  // Convertir Photo si elle existe
  if (processedUser.Photo && Buffer.isBuffer(processedUser.Photo)) {
    processedUser.Photo = `data:image/jpeg;base64,${processedUser.Photo.toString('base64')}`;
  } else {
    processedUser.Photo = null;
  }
  
  // Convertir QrCode s'il existe
  if (processedUser.QrCode && Buffer.isBuffer(processedUser.QrCode)) {
    processedUser.QrCode = `data:image/png;base64,${processedUser.QrCode.toString('base64')}`;
  } else {
    processedUser.QrCode = null;
  }
  
  return processedUser;
}

// Trouver un utilisateur par email
function findByEmail(email, callback) {
  const query = 'SELECT * FROM t_assujetti WHERE email = ?';
  db.query(query, [email], (err, results) => {
    if (err) return callback(err, null);
    
    const user = results[0] || null;
    if (user) {
      // Convertir les blobs en base64
      const processedUser = convertBlobsToBase64(user);
      callback(null, processedUser);
    } else {
      callback(null, null);
    }
  });
}



// Trouver un utilisateur par NIF
function findByNIF(NIF, callback) {
  const query = 'SELECT * FROM t_assujetti WHERE NIF = ?';
  db.query(query, [NIF], (err, results) => {
    if (err) return callback(err, null);
    
    const user = results[0] || null;
    if (user) {
      // Convertir les blobs en base64
      const processedUser = convertBlobsToBase64(user);
      callback(null, processedUser);
    } else {
      callback(null, null);
    }
  });
}

// Trouver un utilisateur par username
function findByUsername(username, callback) {
  const query = 'SELECT * FROM t_assujetti WHERE username = ?';
  db.query(query, [username], (err, results) => {
    if (err) return callback(err, null);
    
    const user = results[0] || null;
    if (user) {
      // Convertir les blobs en base64
      const processedUser = convertBlobsToBase64(user);
      callback(null, processedUser);
    } else {
      callback(null, null);
    }
  });
}

// Créer un nouvel utilisateur
async function create(userData, callback) {
  try {
    const hashedPassword = await bcrypt.hash(userData.password, parseInt(process.env.BCRYPT) || 10);
    
    const query = 'INSERT INTO t_assujetti (username, email, password, Nom, LNaissance, Nationalite) VALUES (?, ?, ?, ?, ?, ?)';
    const values = [userData.username, userData.email, hashedPassword, userData.Nom, userData.LNaissance, userData.Nationalite];
    
    db.query(query, values, (err, results) => {
      if (err) return callback(err, null);
      
      // Récupérer l'utilisateur créé
      const userId = results.insertId;
      const selectQuery = 'SELECT RefAssuj, username, email, Nom, LNaissance, Nationalite, Photo, QrCode FROM t_assujetti WHERE RefAssuj = ?';
      
      db.query(selectQuery, [userId], (err, userResults) => {
        if (err) return callback(err, null);
        
        const user = userResults[0];
        if (user) {
          // Convertir les blobs en base64
          const processedUser = convertBlobsToBase64(user);
          callback(null, processedUser);
        } else {
          callback(null, null);
        }
      });
    });
  } catch (error) {
    callback(error, null);
  }
}

// Vérifier le mot de passe avec hachage
async function verifyPassword(plainPassword, hashedPassword) {
  return await bcrypt.compare(plainPassword, hashedPassword);
}

// Vérifier le mot de passe sans hachage
async function verifyPasswordNot_hachage(plainPassword, storedPassword) {
  return plainPassword === storedPassword;
}

module.exports = {
  findByEmail,
  findByUsername,
  create,
  verifyPassword,
  findByNIF,
  verifyPasswordNot_hachage,
  convertBlobsToBase64 // Exportez aussi la fonction utilitaire si besoin
};