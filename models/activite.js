const db = require('../config/database');

// t_activite_commerciale
// SELECT * FROM `t_activite_commerciale`
/*  SELECT 
 ac.*, 
 
        ac.id_activ,
        ac.Fk_NIF_Prop,
        ac. QrCode_AC,
        ac.Design_Activ,
        ac.date_enreg_activ,
        a.RefAssuj,*/

  // FROM t_note_perception np  &&   WHERE a.NIF = ? (Pour relier les factures(notes) aux bonnes personnes )
 //  WHERE a.NIF = ?   ==>  Donc recupere seulement les notes de ce contribuable


// Récupérer tous les assujettis
function getAll_Activities_ModelAC(callback) {
  const query = 'SELECT * FROM t_activite_commerciale';
  db.query(query, (err, results) => {
    if (err) return callback(err, null);
    

    // Convertir les Buffer en base64
    const processedResults = results.map(item => {
      const processed = {...item};
 

       if (item.QrCode_AC && Buffer.isBuffer(item.QrCode_AC)) {
        processed.QrCode_AC = `data:image/png;base64,${item.QrCode_AC.toString('base64')}`;
      } else {
        processed.QrCode_AC = null;
      }

      return processed;
    });
    
    callback(null, processedResults);
  });
}





//------------------------------------------------------------------------------------

 /*  ac.*, */
/*   SELECT 
     ac.id_activ, ac. QrCode_AC,  ac.Design_Activ, ac.date_enreg_activ, a.RefAssuj */
function getMyActivities_ModelAC(NIF, callback) {
  const query = `
    
    SELECT 
    ac.id_activ, ac.QrCode_AC,  ac.Design_Activ, ac.date_enreg_activ, ac.code_unique_activ, a.RefAssuj
    FROM t_activite_commerciale ac
    INNER JOIN t_assujetti a ON TRIM(ac.Fk_NIF_Prop) COLLATE utf8mb4_unicode_ci = TRIM(a.NIF) COLLATE utf8mb4_unicode_ci
    WHERE a.NIF = ?   
    ORDER BY ac.date_enreg_activ DESC
  `;

  db.query(query, [NIF], (err, results) => {
    if (err) return callback(err, null);
    
    if (results.length === 0) {
      return callback(null, []);
    }
    
    const processedResults = results.map(item => {
      const processed = {...item};
      
      
      if (item.QrCode_AC && Buffer.isBuffer(item.QrCode_AC)) {
        processed.QrCode_AC = `data:image/png;base64,${item.QrCode_AC.toString('base64')}`;
      } else {
        processed.QrCode_AC = null;
      }


      return processed;
    });
    
    callback(null, processedResults);
  });
}

//------------------------------------------------------------------------------------


module.exports = {
 getMyActivities_ModelAC,

 getAll_Activities_ModelAC
};
