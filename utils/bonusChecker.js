const Order = require('../models/Sale');
const Client = require('../models/User');


  //nombres d'appel de cette function (Nombre d'execution de cette function)
async function checkMonthlyBonuses(month, year) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);

  const orders = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: start, $lt: end }  //Mois actuelle
      }
    },
    {
      $group: {
        _id: "$customer",  //Group par customer
      /*   totalCasiers: { $sum: "$quantity" } */
          totalCasiers: {  //On somme toutes ses quantité sur une periode d'un mois
	                $sum:{
	                $reduce: {
	            	input: "$items",
	          	    initialValue:0,
	        	    in: {$add: ["$$value", "$$this.quantity"]}
	          	  }
	          }
            },
      }
    }, //Fin group
    {
      $match: {
        totalCasiers: { $gte: 35 }  //puis on ne filtre que celui au quel a atteint aumoins 35
      }
    } 

  ]);  //Fin Order


  const eligibleClientIds = orders.map(o => o._id);  //puis ici on ne retourne que les ID des clients eligible au bonus

    //Puis on passe à l'etape de mise à jour
  await Client.updateMany(  //Pourquoi updateMany ? parceque la mise a jour sur fait sur tout les users eligibles
    { _id: { $in: eligibleClientIds } },  
    { $set: { bonusEligible: true } }
  );
        
  //Pourquoi avoir fait ces 2 conditions ?              
  await Client.updateMany(
    { _id: { $nin: eligibleClientIds } },
    { $set: { bonusEligible: false } }
  );

  return eligibleClientIds;
}

module.exports = { checkMonthlyBonuses };

//_______________________________________________________________________________
/* const cron = require('node-cron');
const { checkMonthlyBonuses } = require('../utils/bonusChecker');

function startBonusJob() {
  // Cette tâche s’exécute à minuit le dernier jour de chaque mois
  cron.schedule('0 0 28-31 * *', async () => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);

    // Vérifie si demain est le 1er du mois suivant → alors aujourd’hui est le dernier jour du mois
    if (tomorrow.getDate() === 1) {
      const month = now.getMonth() + 1; // JS: Janvier = 0
      const year = now.getFullYear();

      console.log(`⏳ Lancement du job bonus mensuel pour ${month}/${year}...`);
      const clients = await checkMonthlyBonuses(month, year);
      console.log(`🎉 Bonus attribué à ${clients.length} client(s).`);
    }
  });
}

module.exports = startBonusJob; */


/* const startBonusJob = require('./cron/bonusJob');

// Lancer le cron après la connexion à la base
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('MongoDB connecté');
  startBonusJob(); // Démarrer le job
});
 */



/*Exemple simple :
 const cron = require('node-cron');

cron.schedule('0 9 * * *', () => {
  console.log('⏰ Il est 9h du matin !');
}); */

/* ┌───────────── minute (0 - 59)
│ ┌───────────── heure (0 - 23)
│ │ ┌───────────── jour du mois (1 - 31)
│ │ │ ┌───────────── mois (1 - 12)
│ │ │ │ ┌───────────── jour de la semaine (0 - 6) (dimanche = 0)
│ │ │ │ │
│ │ │ │ │
* * * * *  commande à exécuter

Exemple,Signification
* * * * *,Chaque minute
0 0 * * *,Tous les jours à minuit
0 9 * * 1-5,Tous les jours ouvrés à 9h
0 0 1 * *,Le 1er jour de chaque mois
0 0 28-31 * *,Les 28, 29, 30 et 31 de chaque mois */