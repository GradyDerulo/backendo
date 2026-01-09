const db = require('../config/database');

//C'est le callback qu'on s'en sert dans le controller 



// Récupérer tous les assujettis
function getAll(callback) {
  const query = 'SELECT * FROM t_assujetti';
  db.query(query, (err, results) => {
    if (err) return callback(err, null);
    

    // Convertir les Buffer en base64
    const processedResults = results.map(item => {
      const processed = {...item};
      
      if (item.Photo && Buffer.isBuffer(item.Photo)) {
        processed.Photo = item.Photo.toString('base64');
      }
      
      if (item.QrCode && Buffer.isBuffer(item.QrCode)) {
        processed.QrCode = item.QrCode.toString('base64');
      }
      
      return processed;
    });
    
    callback(null, processedResults);
  });
}

//-----------------------------------------------------------------------------------


// Trouver un assujetti par NIF et mot de passe
function findByNIFAndPasswordAvantToken(NIF, Password, callback) {
  const query = 'SELECT * FROM t_assujetti WHERE NIF = ? AND Password = ?';
  db.query(query, [NIF, Password], (err, results) => {
    if (err) return callback(err, null);
    
    if (results.length === 0) {
      return callback(null, null);
    }
    
    const user = results[0];
    delete user.Password;
    
    // Convertir les images blob en base64 si elles existent
    if (user.Photo && Buffer.isBuffer(user.Photo)) {
      user.Photo = `data:image/jpeg;base64,${user.Photo.toString('base64')}`;
    } else {
      user.Photo = null;
    }
    
    if (user.QrCode && Buffer.isBuffer(user.QrCode)) {
      user.QrCode = `data:image/png;base64,${user.QrCode.toString('base64')}`;
    } else {
      user.QrCode = null;
    }
    
    callback(null, user);
  });
}


//------------------------------------------------------------------------------------
             //  LOGIN
function findByNIFAndPassword(NIF, Password, callback) {
  const query = 'SELECT * FROM t_assujetti WHERE NIF = ? AND Password = ?';
  db.query(query, [NIF, Password], (err, results) => {
    if (err) return callback(err, null);
    
    if (results.length === 0) {
      return callback(null, null);
    }
    
    const user = results[0];
    
    // Convertir les images blob en base64 si elles existent
    if (user.Photo && Buffer.isBuffer(user.Photo)) {
      user.Photo = `data:image/jpeg;base64,${user.Photo.toString('base64')}`;
    } else {
      user.Photo = null;
    }
    
    if (user.QrCode && Buffer.isBuffer(user.QrCode)) {
      user.QrCode = `data:image/png;base64,${user.QrCode.toString('base64')}`;
    } else {
      user.QrCode = null;
    }
    
    // Retourner l'utilisateur avec le mot de passe (sera filtré dans le contrôleur)
    callback(null, user);
  });
}


//-----------------------------------------------------------------------------------


// Trouver un assujetti par NIF  
function findByNIF(NIF, callback) {
  const query = 'SELECT RefAssuj, NIF, Nom, LNaissance, Nationalite, Photo, QrCode FROM t_assujetti WHERE NIF = ?';
  db.query(query, [NIF], (err, results) => {
    if (err) return callback(err, null);
    
    if (results.length === 0) {
      return callback(null, null);
    }
    
    const user = results[0];
    
    // Convertir les images blob en base64 si elles existent
    if (user.Photo && Buffer.isBuffer(user.Photo)) {
      user.Photo = `data:image/jpeg;base64,${user.Photo.toString('base64')}`;
    } else {
      user.Photo = null;
    }
    
    if (user.QrCode && Buffer.isBuffer(user.QrCode)) {
      user.QrCode = `data:image/png;base64,${user.QrCode.toString('base64')}`;
    } else {
      user.QrCode = null;
    }
    
    callback(null, user);
  });
}

//-----------------------------------------------------------------------------------

function getAssujettiWithNotes2(NIF, callback) {
  const query_Avant = `
    SELECT 
      a.RefAssuj, 
      a.NIF, 
      a.Postnom, 
      a.Prenom, 
      a.Genre, 
      a.Photo, 
      a.QrCode,
      np.etat_banque,
      np.Etat_ordonnacement,
      np.Montant_Penalite,
      np.Date_Ordonnacement,
      np.date_limite_paiement,
      np.Mont_Pen_Comprise

    FROM t_note_perception np
    INNER JOIN t_assujetti a ON np.Fk_code_unique_assujetti = a.NIF
    WHERE np.Code_Unique_note = ? 
      AND np.Etat_ordonnacement = 'Ordonnancée'
  `;

   const query = `
    SELECT 
      a.RefAssuj, 
      a.NIF, 
      a.Postnom, 
      a.Prenom, 
      a.Genre, 
      a.Photo, 
      a.QrCode,
      np.etat_banque,
      np.Etat_ordonnacement,
      np.Montant_Penalite,
      np.Date_Ordonnacement,
      np.date_limite_paiement,
      np.Mont_Pen_Comprise,
      np.QrCode_note,
      np.Code_Unique_note
    FROM t_note_perception np
    INNER JOIN t_assujetti a ON np.Fk_code_unique_assujetti COLLATE utf8mb4_unicode_ci = a.NIF COLLATE utf8mb4_unicode_ci
     WHERE np.Code_Unique_note = ? 
      AND np.Etat_ordonnacement = 'Ordonnancée'
      `;
  
  db.query(query, [NIF], (err, results) => {
    if (err) return callback(err, null);
    
    if (results.length === 0) {
      return callback(null, null);
    }
    
    const processedResults = results.map(item => {
      const processed = {...item};
      
      // Convertir les images blob en base64
      if (item.Photo && Buffer.isBuffer(item.Photo)) {
        processed.Photo = `data:image/jpeg;base64,${item.Photo.toString('base64')}`;
      } else {
        processed.Photo = null;
      }
      
      if (item.QrCode && Buffer.isBuffer(item.QrCode)) {
        processed.QrCode = `data:image/png;base64,${item.QrCode.toString('base64')}`;
      } else {
        processed.QrCode = null;
      }

             // Vérification que QrCode_note est bien égal à Code_Unique_note
      if (item.QrCode_note !== item.Code_Unique_note) {
        console.warn(`Attention: QrCode_note (${item.QrCode_note}) ne correspond pas à Code_Unique_note (${item.Code_Unique_note}) pour le NIF ${NIF}`);
      }


      //Vérifier l'état de paiement et ajouter la proprieté status
          //  Payée <===> Non_Payée 
      processed.status = (item.etat_banque === "Payée");
      //DOnc la proprieté status ne retourne true que si le champ etat_banque est égal Payée sinon 
      //il retourne false

      return processed;
    });
    
    callback(null, processedResults);
  });
}

//-----------------------------------------------------------------------------------


// Marche très bien : Recherche d'une note en particulier (interface : DetailNif)
//  React => http://localhost:5173/taxeMe.cd/app/DetailNif
function getAssujettiByCodeUniqueM(codeUniqueNote, callback) {
  const query = `
    SELECT 
      a.RefAssuj, 
      a.NIF, 
      a.Postnom, 
      a.Prenom, 
      a.Genre, 
      a.Photo, 
      a.QrCode,
      np.etat_banque,
      np.Etat_ordonnacement,
      np.Montant_Penalite,
      np.Date_Ordonnacement,
      np.date_limite_paiement,
      np.Mont_Pen_Comprise,
      np.QrCode_Note,
      np.Code_Unique_note
    FROM t_note_perception np
    INNER JOIN t_assujetti a ON np.Fk_code_unique_assujetti COLLATE utf8mb4_unicode_ci = a.NIF COLLATE utf8mb4_unicode_ci
    WHERE np.Code_Unique_note = ? 
      AND np.Etat_ordonnacement = 'Ordonnancée'
  `;
  
//  INNER JOIN t_assujetti a ON np.Fk_code_unique_assujetti = a.NIF
//  WHERE np.Code_Unique_note = ?  ====> Seulement celui-ci

  db.query(query, [codeUniqueNote], (err, results) => {
    if (err) return callback(err, null);
    
    if (results.length === 0) {
      return callback(null, null);
    }
    
    const processedResults = results.map(item => {
      const processed = {...item};
      
      // Convertir les images blob en base64
      if (item.Photo && Buffer.isBuffer(item.Photo)) {
        processed.Photo = `data:image/jpeg;base64,${item.Photo.toString('base64')}`;
      } else {
        processed.Photo = null;
      }
      
      if (item.QrCode && Buffer.isBuffer(item.QrCode)) {
        processed.QrCode = `data:image/png;base64,${item.QrCode.toString('base64')}`;
      } else {
        processed.QrCode = null;
      }

      // Convertir QrCode_note blob en string
    /*   if (item.QrCode_note && Buffer.isBuffer(item.QrCode_note)) {
        processed.QrCode_note = item.QrCode_note.toString('utf8');
      } else if (typeof item.QrCode_note === 'string') {
        processed.QrCode_note = item.QrCode_note;
      } else {
        processed.QrCode_note = null;   NIF
      }
 */

          if (item.QrCode_Note && Buffer.isBuffer(item.QrCode_Note)) {
        processed.QrCode_Note = `data:image/png;base64,${item.QrCode_Note.toString('base64')}`;
      } else {
        processed.QrCode_Note = null;
      }


      // Vérification que QrCode_note est bien égal à Code_Unique_note
      if (processed.QrCode_Note !== item.Code_Unique_note) {
        console.warn(`Attention: QrCode_note (${processed.QrCode_Note}) ne correspond pas à Code_Unique_note (${item.Code_Unique_note}) pour le NIF ${codeUniqueNote}`);
      } else {
        console.log(`QrCode_note et Code_Unique_note correspondent: ${processed.QrCode_Note}`);
      }


      // Vérifier l'état de paiement et ajouter la proprieté status
      processed.status = (item.etat_banque === "Payée");

      return processed;
    });  //fin map
    
    callback(null, processedResults);
  });
}


//-----------------------------------------------------------------------------------

// Recherche de note de percetion à partir de NIF
//Recheche de mes notes (Mes commandes)
//On recherche les informations entre deux tables  (interface : Espace_assujetti/ASGL1W2M7V)
//   a.QrCode as QrCodeAssujetti  Pour eviter les conflits
function getAllNotesByNIFAssujetti(NIF, callback) {
  const query = `
    SELECT 
      np.*,
      a.RefAssuj,
      a.Postnom, 
      a.Prenom, 
      a.Genre,
      a.Photo,
      a.QrCode as QrCodeAssujetti
    FROM t_note_perception np
    INNER JOIN t_assujetti a ON np.Fk_code_unique_assujetti COLLATE utf8mb4_unicode_ci = a.NIF COLLATE utf8mb4_unicode_ci
    WHERE a.NIF = ?   
    ORDER BY np.Date_Ordonnacement DESC
  `;
  // FROM t_note_perception np  &&   WHERE a.NIF = ? (Pour relier les factures(notes) aux bonnes personnes )
 //  WHERE a.NIF = ?   ==>  Donc on se rassure de ne recuperer  seulement les notes de ce contribuable
 //  FROM t_note_perception np (Table de reference)

  db.query(query, [NIF], (err, results) => {
    if (err) return callback(err, null);
    
    if (results.length === 0) {
      return callback(null, []);
    }
    
    const processedResults = results.map(item => {
      const processed = {...item};
      
      // Convertir les images blob en base64
      if (item.Photo && Buffer.isBuffer(item.Photo)) {
        processed.Photo = `data:image/jpeg;base64,${item.Photo.toString('base64')}`;
      } else {
        processed.Photo = null;
      }
      
      if (item.QrCodeAssujetti && Buffer.isBuffer(item.QrCodeAssujetti)) {
        processed.QrCodeAssujetti = `data:image/png;base64,${item.QrCodeAssujetti.toString('base64')}`;
      } else {
        processed.QrCodeAssujetti = null;
      }

      if (item.QrCode_Note && Buffer.isBuffer(item.QrCode_Note)) {
        processed.QrCode_Note = `data:image/png;base64,${item.QrCode_Note.toString('base64')}`;
      } else {
        processed.QrCode_Note = null;
      }

      // Ajouter le statut de paiement
      processed.status = (item.etat_banque === "Payée");

      return processed;
    });
    
    callback(null, processedResults);
  });
}



//-----------------------------------------------------------------------------------
    //Detail d'une note en particulier
    //ON recherche les informations dans 3 tables differentes  (JOINTURE)
    //t_assujetti, t_note_perception & t_ligne_note_perception
function getDetailsNotePerception(codeUniqueNote, callback) {

  const query = `
    SELECT

      lnp.Fk_Note_perception AS code_note,
      lnp.Fk_taxe_principal AS code_taxe_principale,
      lnp.Fk_Categ_taxe AS code_categorie_taxe,
      lnp.Prix_Taxe_Princ AS prix_taxe_principale,
      lnp.Prix_Categ_Taxe AS prix_categorie_taxe,
      lnp.Qte AS quantite,
      lnp.Sous_total AS sous_total,
      lnp.devise_ligne AS devise,
      lnp.Fk_code_secteur AS code_secteur,
      lnp.Fk_code_sous_secteur AS code_sous_secteur,

      np.Code_Unique_note AS numero_note,
      np.Fk_code_unique_assujetti AS nif_assujetti,
      np.etat_banque AS statut_paiement,
      np.Etat_ordonnacement AS statut_ordonnancement,
      np.Montant_Penalite AS montant_penalite,
      np.Date_Ordonnacement AS date_ordonnancement,
      np.date_limite_paiement AS date_limite_paiement,
      np.Mont_Pen_Comprise AS montant_avec_penalite,
      np.QrCode_Note AS QrCode_Note,

      a.RefAssuj AS reference_assujetti,
      a.Postnom AS postnom,
      a.Prenom AS prenom,
      a.Genre AS genre,
      a.Photo AS photo

    FROM t_ligne_note_perception lnp
    INNER JOIN t_note_perception np 
      ON lnp.Fk_Note_perception COLLATE utf8mb4_unicode_ci = np.Code_Unique_note COLLATE utf8mb4_unicode_ci
    INNER JOIN t_assujetti a 
      ON np.Fk_code_unique_assujetti COLLATE utf8mb4_unicode_ci = a.NIF COLLATE utf8mb4_unicode_ci
    WHERE np.Code_Unique_note = ?
  `;
  
  //Cad  Fk_Note_perception de la table (t_ligne_note_perception) doit être egal à Code_Unique_note
  //de la table t_note_perception

  //Et aussi Fk_code_unique_assujetti de la table  (t_note_perception) doit être aussi égal à NIF
  //de la table t_assujetti ,
  //  POUR SAvoir d'avoir les bonnes informations d'une personne


  db.query(query, [codeUniqueNote], (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des détails de la note:', err);
      return callback(err, null);
    }
    
    if (results.length === 0) {
      return callback(null, []);
    }
    
    // Traitement des données BLOB et conversion en base64
    const processedResults = results.map(item => {
      const processed = {...item};
      
      // Conversion de la photo en base64 si elle existe
      if (item.photo && Buffer.isBuffer(item.photo)) {
        processed.photo = `data:image/jpeg;base64,${item.photo.toString('base64')}`;
      } else {
        processed.photo = null;
      }
      
      // Conversion du QR code en base64 si il existe
      if (item.QrCode_Note && Buffer.isBuffer(item.QrCode_Note)) {
        processed.QrCode_Note = `data:image/png;base64,${item.QrCode_Note.toString('base64')}`;
      } else {
        processed.QrCode_Note = null;
      }
      
      // Ajout d'un statut booléen pour le paiement
      processed.paye = (item.statut_paiement === "Payée");
      
      return processed;
    });
    
    callback(null, processedResults);
  });
}



module.exports = {
  getAll,
  findByNIFAndPassword,
  findByNIF,
  getAssujettiByCodeUniqueM,
  getAllNotesByNIFAssujetti,
  getDetailsNotePerception,

};

