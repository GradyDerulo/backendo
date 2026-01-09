const Assujetti = require('../models/assujetti');
const jwt = require('jsonwebtoken');

// "msg": "Cet utilisateur n'existe pas"

// Fonction pour créer un token JWT (similaire à MongoDB)
const createToken_1 = (user) => {
  return jwt.sign(
    {
    /*   id: user.id,  */// Adaptez selon votre structure de table
      NIF: user.NIF,
      // Ajoutez d'autres champs nécessaires pour votre token
    },
    process.env.JWT_SECRET || 'votre_secret_jwt', // Utilisez une variable d'environnement
    {
      expiresIn: '30d', 
    }
  );
};


const createToken = (user, role) => {
  return jwt.sign(
    {
      NIF: user.NIF,
      role: role,
      // Pour l'admin, on peut ajouter des infos supplémentaires
      ...(role === 'admin' && { isAdmin: true })
    },
    process.env.JWT_SECRET || 'votre_secret_jwt',
    {
      expiresIn: '30d', 
    }
  );
};



// Récupérer tous les assujettis
function getAll(req, res) {
  Assujetti.getAll((err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération:', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    res.json(results);
  });
}
//-----------------------------------------------------------------------------------

//-----------------------------------------------------------------------------------

function login_genial(req, res) {
  const { NIF, Password } = req.body;

  if (!NIF || !Password) {
    return res.status(400).json({ error: 'Le NIF et le mot de passe sont requis' });
  }

  /**
   * =========================
   * 1️⃣ Vérification ADMIN
   * =========================
   */
  /* if ( NIF === process.env.ADMIN_NIF && Password === process.env.ADMIN_PASSWORD ) { */
  if ( NIF === "admin" && Password === "12345" ) {
    const adminUser = {
      NIF: 'admin',
      role: 'admin'
    };

    const token = jwt.sign(
      adminUser,
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    return res.status(200).json({
      others: adminUser,
      token
    });
  }

  /**
   * =========================
   * 2️⃣ Vérification ASSUJETTI (BD)
   * =========================
   */
  Assujetti.findByNIFAndPassword(NIF, Password, (err, user) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }

    if (!user) {
      return res.status(401).json({ error: 'NIF ou mot de passe incorrect' });
    }

    const { Password: _, ...userWithoutPassword } = user;

    const payload = {
      ...userWithoutPassword,
      role: 'user'
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(200).json({
      others: payload,
      token
    });
  });
}
//-----------------------------------------------------------------------------------

// Définir les administrateurs (vous pouvez aussi les mettre dans une variable d'environnement)
const ADMIN_CREDENTIALS = [
  {
    NIF: "admin",
    password: "12345",
    role: "admin",
    // Vous pouvez ajouter d'autres infos pour l'admin
    name: "Admin",
    email: "admin@system.com"
  },
  // Ajouter d'autres admins si nécessaire
  // {
  //   NIF: "admin2",
  //   password: "admin123",
  //   role: "admin"
  // }
];

//ce que j'utilise
function login(req, res) {
  const { NIF, Password } = req.body;
  
  // Vérification des champs requis
  if (!NIF || !Password) {
    return res.status(400).json({ error: 'Le NIF et le mot de passe sont requis' });
  }
  
  // D'abord, vérifier si c'est un administrateur
  const admin = ADMIN_CREDENTIALS.find(admin => 
    admin.NIF === NIF && admin.password === Password
  );
  
  if (admin) {
    // C'est un administrateur
    const { password, ...adminWithoutPassword } = admin;
    
    // Créer le token avec le rôle admin
    const token = createToken(adminWithoutPassword, 'admin');
    
    return res.status(200).json({
      others: {
        ...adminWithoutPassword,
        role: 'admin'
      },
      token
    });
  }

  
  // Si ce n'est pas un admin, vérifier dans la base de données des assujettis
  Assujetti.findByNIFAndPassword(NIF, Password, (err, user) => {
    if (err) {
      console.error('Erreur lors de la recherche:', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    
    if (!user) {
      return res.status(401).json({ error: 'NIF ou mot de passe incorrect' });
    }
    
    // Structure similaire à MongoDB : séparer le mot de passe des autres données
    const { Password: userPassword, ...userWithoutPassword } = user;
    
    // Ajouter le rôle user
    userWithoutPassword.role = 'user';
    
    // Créer le token JWT avec le rôle user
    const token = createToken(userWithoutPassword, 'user');
    
    // Retourner la même structure que MongoDB
    res.status(200).json({
      others: userWithoutPassword,
      token
    });
  });
}

//-----------------------------------------------------------------------------------
//------------------------------  LOGIN SEPARER  -----------------------------------------------------
function login_admin(req, res) {
  const { NIF, Password } = req.body;

  // Vérification des champs requis
  if (!NIF || !Password) {
    return res.status(400).json({ error: 'Le NIF et le mot de passe sont requis' });
  }

  // Vérifier uniquement dans les credentials admin
  const admin = ADMIN_CREDENTIALS.find(
    admin => admin.NIF === NIF && admin.password === Password
  );

  if (!admin) {
    return res.status(401).json({ error: 'NIF ou mot de passe incorrect' });
  }

  // Supprimer le mot de passe
  const { password, ...adminWithoutPassword } = admin;

  // Créer le token avec le rôle admin
  const token = createToken(adminWithoutPassword, 'admin');

  return res.status(200).json({
    others: {
      ...adminWithoutPassword,
      role: 'admin'
    },
    token
  });
}


function login_assujetti(req, res) {
  const { NIF, Password } = req.body;

  // Vérification des champs requis
  if (!NIF || !Password) {
    return res.status(400).json({ error: 'Le NIF et le mot de passe sont requis' });
  }

  // Vérifier dans la base de données des assujettis
  Assujetti.findByNIFAndPassword(NIF, Password, (err, user) => {
    if (err) {
      console.error('Erreur lors de la recherche:', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }

    if (!user) {
      return res.status(401).json({ error: 'NIF ou mot de passe incorrect' });
    }

    const { Password: userPassword, ...userWithoutPassword } = user;

    // Ajouter le rôle user
    userWithoutPassword.role = 'user';

    // Créer le token JWT avec le rôle user
    const token = createToken(userWithoutPassword, 'user');

    return res.status(200).json({
      others: userWithoutPassword,
      token
    });
  });
}




//-----------------------------------------------------------------------------------
//-----------------------------------------------------------------------------------



// Récupérer le profil d'un assujetti
function getProfile(req, res) {
  const { NIF } = req.params;
  
  Assujetti.findByNIF(NIF, (err, user) => {
    if (err) {
      console.error('Erreur lors de la recherche:', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }
    
    res.json(user);
  });
}
//-----------------------------------------------------------------------------------
          //Recherche d'un utilisateur document complet :
          //  React => http://localhost:5173/taxeMe.cd/app/DetailNif
      // Récupérer les informations combinées d'un assujetti avec ses notes
function getAssujettiByCodeUniqueC(req, res) {
  const { codeUniqueNote } = req.params;
  
  if (!codeUniqueNote) {
    return res.status(400).json({ error: 'Le NIF est requis' });
  }
  
  Assujetti.getAssujettiByCodeUniqueM(codeUniqueNote, (err, results) => {
    if (err) {
      console.error('Erreur lors de la recherche:', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    
    if (!results || results.length === 0) {
      return res.status(404).json({ 
        error: 'Aucune donnée trouvée ou notes non ordonnancées' 
      });
    }
    
    res.json({
      success: true,
      count: results.length,
      data: results
    });
  });
}


//getAssujettiByCodeUnique
// Récupérer toutes les notes d'un assujetti  Voir ceci
function getAssujettiNotesFAUX(req, res) {
  const { NIF } = req.params;
  
  if (!NIF) {
    return res.status(400).json({ error: 'Le NIF est requis' });
  }
  
  Assujetti.getAssujettiNotesByNIF(NIF, (err, results) => {
    if (err) {
      console.error('Erreur lors de la recherche:', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    
    res.json({
      success: true,
      count: results.length,
      data: results
    });
  });
}
//-----------------------------------------------------------------------------------

function getAllNotesByNIFAssujetti(req, res) {
  const { NIF } = req.params;
  
  if (!NIF) {
    return res.status(400).json({ error: 'Le NIF est requis' });
  }
  
  Assujetti.getAllNotesByNIFAssujetti(NIF, (err, results) => {
    if (err) {
      console.error('Erreur lors de la recherche des notes:', err);
      return res.status(500).json({ error: 'Erreur serveur lors de la récupération des notes' });
    }
    
    res.json({
      success: true,
      count: results.length,
      data: results
    });
  });
}

//--------------------------------------------------------------------------------------

function getDetailsNotePerception(req, res) {

  const { codeUniqueNote } = req.params;
  
  if (!codeUniqueNote) {
    return res.status(400).json({ error: 'Le code unique de la note est requis' });
  }
  
  Assujetti.getDetailsNotePerception(codeUniqueNote, (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des détails:', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ 
        error: 'Aucun détail trouvé pour cette note' 
      });
    }
        
    res.json({
      success: true,
      count: results.length,
      note: {
        numero: results[0].numero_note,
        assujetti: {
          nif: results[0].nif_assujetti,
          reference: results[0].reference_assujetti,
          postnom: results[0].postnom,
          prenom: results[0].prenom,
          genre: results[0].genre,
          photo: results[0].photo
        },
        statut_paiement: results[0].statut_paiement,
        statut_ordonnancement: results[0].statut_ordonnancement,
        date_ordonnancement: results[0].date_ordonnancement,
        date_limite_paiement: results[0].date_limite_paiement,
        qr_code: results[0].QrCode_Note
      },
      lignes: results.map(ligne => ({
        code_taxe_principale: ligne.code_taxe_principale,
        code_categorie_taxe: ligne.code_categorie_taxe,
        prix_taxe_principale: ligne.prix_taxe_principale,
        prix_categorie_taxe: ligne.prix_categorie_taxe,
        quantite: ligne.quantite,
        sous_total: ligne.sous_total,
        devise: ligne.devise,
        code_secteur: ligne.code_secteur,
        code_sous_secteur: ligne.code_sous_secteur
      }))
    });
  });
}
//--------------------------------------------------------------------------------------






// Exporter les fonctions  getAssujettiWithNotes
module.exports = {
  getAll,
  login,
  getProfile,


  getAssujettiByCodeUniqueC,
  getAllNotesByNIFAssujetti,
  getDetailsNotePerception,

  login_admin,
  login_assujetti

};