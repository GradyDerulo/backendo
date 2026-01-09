const express = require('express');
const router = express.Router();
const activiteController = require('../controller/activiteC');

router.get('/allActivities',  activiteController.getAll_Activities_ControllerAC);

router.get('/allActivitiesOfCurrentNif/:NIF',  activiteController.getMyActivities_ControllerAC);



module.exports = router;


