const Activite = require('../models/activite');


function getMyActivities_ControllerAC(req, res) {
  const { NIF } = req.params;
  
  if (!NIF) {
    return res.status(400).json({ error: 'Le NIF est requis' });
  }
  
  Activite.getMyActivities_ModelAC(NIF, (err, results) => {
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

//-------------------------------------------------------------------------

/* function getMyActivities_ControllerAC(req, res) {
  const { NIF } = req.params;
  
  if (!NIF) {
    return res.status(400).json({ error: 'Le NIF est requis' });
  }
  
  console.log(`Recherche activités pour NIF: ${NIF}`);
  
  Activite.getMyActivities_ModelAC(NIF, (err, results) => {
    if (err) {
      console.error('Erreur lors de la recherche des activités:', err);
      return res.status(500).json({ error: 'Erreur serveur lors de la récupération des activités' });
    }
    
    console.log(`Nombre d'activités trouvées: ${results.length}`);
    
    res.json({
      success: true,
      count: results.length,
      data: results
    });
  });
}

 */





//----------------------------------------------------
// Récupérer tous les assujettis
function getAll_Activities_ControllerAC(req, res) {
  Activite.getAll_Activities_ModelAC((err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération:', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    res.json(results);
  });
}

module.exports = {
  getMyActivities_ControllerAC,


  getAll_Activities_ControllerAC
};