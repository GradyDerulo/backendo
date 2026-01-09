/* const User = require('../models/User'); */

//En important ce model, il amene toutes ces fonctions declarée dans le fichier
const User = require('../models/auth');  // IMPORT ESSENTIEL
                                    //MAINTENANT ON PEUT UTILISER LES FONCTIONS SANS PROBLEME

const jwt = require('jsonwebtoken');
//=====================================================================================

// Créer un token JWT
const createToken = (user) => {
  return jwt.sign(
    {
      NIF: user.NIF,
      Nom: user.Nom,
      Postnom: user.Postnom,
      Prenom: user.Prenom,
      Status: user.Status,
   /*    isSeller: Boolean(user.isSeller), */
      username: user.username
    },
    process.env.JWT_SECRET || 'votre_secret_jwt_par_defaut',
    {
      expiresIn: '1d',
    }
  );
};

// Inscription
const register = async (req, res, next) => {
  try {
    // Vérifier si le username existe déjà
    User.findByUsername(req.body.username, async (err, usernameExisting) => {
      if (err) return next(err);
      if (usernameExisting) {
        return res.status(400).json({ msg: "Ce nom d'utilisateur est déjà pris" });
      }

      // Vérifier si l'email existe déjà
      User.findByEmail(req.body.email, async (err, emailExisting) => {
        if (err) return next(err);
        if (emailExisting) {
          return res.status(400).json({ msg: "Cet email existe déjà, choisissez un autre" });
        }

        // Créer le nouvel utilisateur
        User.create(req.body, async (err, newUser) => {
          if (err) return next(err);
          
          const { password, ...others } = newUser;
          const token = createToken(others);
          
          return res.status(201).json({ others, token });
        });
      });
    });
  } catch (err) {
    next(err);
  }
};
//--------------------------------------------------------------------------


// Connexion
const login = async (req, res, next) => {
  try {
    // Trouver l'utilisateur par email
    User.findByNIF(req.body.NIF, async (err, user) => {
      if (err) return next(err);
      if (!user) {
        return res.status(404).json({ msg: "Cet utilisateur n'existe pas" });
      }

      // Vérifier le mot de passe avec hachage
   /*    const isPasswordCorrect = await User.verifyPassword(req.body.Password, user.Password);
      if (!isPasswordCorrect) {
        return res.status(400).json({ msg: "Mauvais mot de passe ou mauvais NIF" });
      } */

        //Verification password avec comparaison directe
         const isPasswordCorrect = User.verifyPasswordNot_hachage(req.body.Password, user.Password);
      if (!isPasswordCorrect) {
        return res.status(400).json({ msg: "Mauvais mot de passe ou mauvais NIF" });
      }


      // Générer le token
      const { password, ...others } = user;
      const token = createToken(others);
      
      return res.status(200).json({ others, token });
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  createToken
};