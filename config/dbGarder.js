//1. Ce code utilise 100% du callback
const mysql = require('mysql2');
require('dotenv').config();

//------------------------------------- Début code
/*
 const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'taxeme_db',
  //charset: "utf8mb4",
  //collation: "utf8mb4_unicode_ci"  
});

// Connexion à MySQL
db.connect((err) => {
  if (err) {
    console.error('Erreur de connexion MySQL:', err);
    return;
  }
  console.log('Connecté à MySQL via XAMPP');
});

module.exports = db;
*/
//------------------------------------- Fin code 

//2. Il existe aussi une version pour les promesse
//3. une version (Pool + Promesse/callback)


//Donc il y a une version callback et une version async/await (qu'on appel promesses)

/* =================================_________________________________==================================== 
Recommandation :  

Convertissez en promesses si vous voulez du code moderne, sinon gardez les callbacks pour eviter
les modifications dans vos fonctions utilisant déjà les callbacks.
Les deux solutions resoudront le problème de collation


            Gerer collation   =========================================  */


// Configuration du pool de connexions avec la collation (AVec callback et non promesse(async/await))
//  

                   
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  /* database: process.env.DB_NAME || 'taxeme_db', */
  /* database: process.env.DB_NAME || 'taxeme_db_new', */
  database: process.env.DB_NAME || 'taxeme_db_new',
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

// Export direct du pool (pour callbacks)


// ============================================================================================



const db = mysql.createPool({
  // 1. HOST : Utilisez l'endpoint de votre base de données en ligne
  host: process.env.DB_HOST || 'jdevinfos.cd', // Remplacez par votre endpoint réel
  port: process.env.DB_PORT || 3306, // Important : spécifiez le port
  
  // 2. IDENTIFIANTS : Ceux fournis par votre hébergeur
  user: process.env.DB_USER || 'jdevinf1_test', // Souvent 'admin' ou un nom personnalisé
  password: process.env.DB_PASSWORD || 'test123456789@2025',
  database: process.env.DB_NAME || 'jdevinf1_taxeme_db',
  
  // 3. ENCODING (reste identique)
  charset: 'utf8mb4',
  collation: 'utf8mb4_unicode_ci',
  
  // 4. CONFIGURATION POOL - Ajustez selon les besoins
  waitForConnections: true,
  connectionLimit: process.env.DB_CONNECTION_LIMIT || 20, // Augmentez pour une DB en ligne
  queueLimit: 0,
  
  // 5. OPTIONS DE CONNEXION SÉCURISÉE (recommandé pour les bases en ligne)
  ssl: process.env.DB_SSL === 'true' ? {
    // Pour les providers qui nécessitent SSL (comme AWS RDS)
    rejectUnauthorized: false // À mettre à true en production avec un certificat valide
  } : undefined,
  
  // 6. TIMEOUTS (ajustez pour les connexions à distance)
  connectTimeout: 10000, // 10 secondes (augmentez si connexion lente)
  acquireTimeout: 10000, // Temps max pour obtenir une connexion du pool
  timeout: 60000, // Timeout général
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
  console.log(`📍 Host: ${process.env.DB_HOST || 'localhost'}`);
  console.log(`📊 Base de données: ${process.env.DB_NAME || 'taxeme_db_new'}`);
  console.log('🔒 SSL:', process.env.DB_SSL === 'true' ? 'Activé' : 'Désactivé');
  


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













/*
===============================================================================================
________________________________________ .env of backend ______________________________________ 


# MONGO_URL = mongodb://127.0.0.1:27017/Test_transaction  
# BCRYPT = 10     #process.env ce sont des chaines de caracteres d'ou 
# JWT_SECRET = secret123  

# JWT = 8hEnPGeoBqGUT6zksxt4G95gW+uMdzwe7EVaRnp0xRI=  

# ADMIN_EMAIL= derumanga@gmail.com
# ADMIN_PASSWORD = maman-123         
  
_________________________   en Local

# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=
# DB_NAME=taxeme_db_new_renove

 DB_PORT = 3306

ADMIN_NIF=admin
ADMIN_PASSWORD=12345

_________________________   en Ligne

PORT=5000

 DB_HOST=jdevinfos.cd
 DB_USER=jdevinf1_test
 DB_PASSWORD=test123456789@2025
 DB_NAME=jdevinf1_taxeme_db
 DB_SSL=true
 DB_CONNECTION_LIMIT=20



JWT_SECRET=votre_secret_jwt_super_securise
BCRYPT=10





*/