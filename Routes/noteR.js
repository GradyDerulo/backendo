const express = require('express');
const router = express.Router();
const noteController = require('../controller/noteC');




//http://localhost:5000/api/note/sommeNoteGlobal?annee=2025
router.get("/sommeNoteGlobal", noteController.getStatsGlobales_C);

//http://localhost:5000/api/note/sommeParSecteur?annee=2025
router.get("/sommeParSecteur", noteController.getStatsParSecteurs_C); 

//http://localhost:5000/api/note/sommeParSousSecteur?annee=2025
router.get("/sommeParSousSecteur", noteController.getStatsSousSecteurs_C);

//http://localhost:5000/api/note/anneesDisponibles
router.get("/anneesDisponibles", noteController.getAnneesDisponibles_C);  


module.exports = router;
