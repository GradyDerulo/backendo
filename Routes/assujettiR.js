const express = require('express');
const router = express.Router();
const assujettiController = require('../controller/assujettiC');

// Routes pour les assujettis
router.get('/all_assujecti', assujettiController.getAll);





router.post('/login', assujettiController.login);

  

                //login separer
router.post('/login_admin', assujettiController.login_admin);
router.post('/login_assujeti', assujettiController.login_assujetti);


router.get('/profile/:NIF', assujettiController.getProfile);



//  plutard changer le paramete de requête
router.get('/notes/:codeUniqueNote', assujettiController.getAssujettiByCodeUniqueC);
router.get('/allNotesOfCurrentNif/:NIF',  assujettiController.getAllNotesByNIFAssujetti);
router.get('/notes/:codeUniqueNote/details', assujettiController.getDetailsNotePerception);


module.exports = router;



