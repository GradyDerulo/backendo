//1. Ce code utilise 100% du callback
const mysql = require('mysql2');
require('dotenv').config();

//===================================  DB EN LOCAL =============================
/*  const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'taxeme_db_new_renove',
  charset: 'utf8mb4',
  collation: 'utf8mb4_unicode_ci',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test de connexion au démarrage
db.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Erreur de connexion MySQL:', err);
    return;
  }
  
  console.log('✅ Connecté à MySQL avec pool de connexions');
  console.log('✅ Collation définie: utf8mb4_unicode_ci');
  connection.release();
});
 */



//===================================  DB EN LIGNE =============================



const db = mysql.createPool({
  host: process.env.DB_HOST || 'jdevinfos.cd',
  port: process.env.DB_PORT || 3306, 
  user: process.env.DB_USER || 'jdevinf1_test', 
  password: process.env.DB_PASSWORD || 'test123456789@2025',
  database: process.env.DB_NAME || 'jdevinf1_taxeme_db',
  
  // 3. ENCODING (reste identique)
  charset: 'utf8mb4',
  collation: 'utf8mb4_unicode_ci',
  
    ssl: false ,//Desactiver ssl complètement
    insecureAuth: true    //Autorise les connexions non sécurisées
});


// Test de connexion au démarrage
db.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Erreur de connexion MySQL:', err.message);
    console.error('🔍 Détails:', {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      database: process.env.DB_NAME,
      sslEnabled: process.env.DB_SSL === 'true'
    });
    return;
  }
  
  console.log('✅ Connecté à MySQL distant avec succès');


  // Optionnel: exécuter une requête test
  connection.query('SELECT 1 + 1 AS result', (queryErr, results) => {
    if (!queryErr) {
      console.log('🧪 Test query réussie:', results[0]);
    }
    connection.release();
  });
});

// Gestion des erreurs globales du pool
db.on('error', (err) => {
  console.error('🚨 Erreur du pool MySQL:', err.message);
  if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    console.error('⚠️ Connexion perdue, recréation nécessaire');
  }
}); 




module.exports = db;



