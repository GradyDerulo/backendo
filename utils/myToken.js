const jwt = require('jsonwebtoken');

 const verfiToken = (req, res, next) => {
    const authorization = req.headers.authorization;    //le header
    if (authorization) {
        const token = authorization.slice(7, authorization.length); // Bearer XXXXXX
        jwt.verify(token, process.env.JWT_SECRET, (err, decode) => {
            if (err) {
                res.status(401).send({ message: 'Jeton Invalide' });
            } else {
                req.user = decode;
                next();
            }
        });
    } else {
        res.status(401).send({ message: 'Pas de Jeton' });
    }
};

//---------------------------------------------------------------------------------------------------



 const verify_token_seller = (req, res, next) => { 
    verfiToken(req, res, () => {
        //Voir votre signature du token dans login pour comprendre
      //  if (req.user._id === req.params.id || req.user.isAdmin || req.user.isSeller) {
        if (req.user.isAdmin || req.user.isSeller) {
            next();
        } else {
            return next(createError(403, "Desolé vous 'n'avez pas le droit.!"));
        }
    });
};

 const verify_token_Admin = (req, res, next) => {
    verfiToken(req, res, () => {
        //if (!req.user.isAdmin) {
        if (req.user.isAdmin) {
            console.log("Accès autorisé : administrateur")
            next();
        } else {
            return next(createError(403, "Tu n'es pas autorisé, seul Admin ⚠️ !"));
        }
    });
};



module.exports = {
     verfiToken,
     verify_token_Admin,
     verify_token_seller,
     
}
