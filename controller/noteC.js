const Note = require('../models/note');


// *********************** SOMME GLOBALE Model ***********************

//http://localhost:5000/api/note/sommeNoteGlobal?annee=2025
function getStatsGlobales_C(req, res) {
    const annee = parseInt(req.query.annee) || new Date().getFullYear();
 Note.getSommeGlobale_M(annee, (err, data) => { 
        if (err) return res.status(500).json({ error: "Erreur serveur" });
    res.json({
      success: true,
      data
    });
  });
}

// *********************** SOMME PAR SECTEUR Model ***********************

function getStatsParSecteurs_C(req, res) {
  const annee = parseInt(req.query.annee) || new Date().getFullYear();
  /* Assujetti.getTotalSommeParSecteur((err, data) => { */
  Note.getTotalSommeParSecteur_M(annee, (err, data) => {

    if (err) return res.status(500).json({ error: "Erreur serveur" });

    res.json({
      success: true,
      data,
      metadata: {
        total_secteurs: data.length,
        timestamp: new Date().toISOString()
      }
    });
  });
}


// *********************** SOMME PAR SOUS SECTEUR Model ***********************

function getStatsSousSecteurs_C(req, res) {
  const annee = parseInt(req.query.annee) || new Date().getFullYear();
  
  // Validation de l'année
/*   if (annee < 2000 || annee > 2100) {
    return res.status(400).json({
      success: false,
      error: "L'année doit être comprise entre 2000 et 2100"
    });
  } */
  
  Note.getSommeParSousSecteur_M(annee, (err, data) => {
    if (err) {
      console.error('❌ Erreur dans getStatsSousSecteurs:', err);
      return res.status(500).json({ 
        success: false,
        error: "Erreur serveur lors de la récupération des statistiques par sous-secteur" 
      });
    }

    res.json({
      success: true,
      data,
      metadata: {
        total_sous_secteurs: data.length,
        annee_demandee: annee,
        timestamp: new Date().toISOString()
      }
    });
  });
}

// *********************** Controller Année disponible ***********************
function getAnneesDisponibles_C(req, res) {
  Note.getAnneesDisponibles_M((err, annees) => { 
    if (err) {
      console.error('Erreur lors de la récupération des années:', err);
      return res.status(500).json({ 
        success: false, 
        error: "Erreur serveur lors de la récupération des années" 
      });
    }
    
    // Si aucune année n'est trouvée, retourner l'année courante
    if (!annees || annees.length === 0) {
      const currentYear = new Date().getFullYear();
      annees = [currentYear];
    }
    
    res.json({
      success: true,
      annees: annees
    });
  });
}




module.exports = {
getStatsGlobales_C,
getStatsParSecteurs_C,
getStatsSousSecteurs_C,
  getAnneesDisponibles_C,
};