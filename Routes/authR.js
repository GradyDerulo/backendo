const authRoute = require('express').Router();
const { register, login } = require('../controller/authC.js');

/* userRoute.get("/only_userUnique/:id",verify_token_Admin,  getUser); */    ////FAIT✔️ 



// Route d'authentification
authRoute.post("/register", register)
authRoute.post("/login", login)


module.exports = authRoute;

//====================================
