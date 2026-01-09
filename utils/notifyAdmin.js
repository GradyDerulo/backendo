const Client = require('../models/User');
const bonusNotification = require('../models/bonusNotification');
const BonusNotification = require('../models/bonusNotification');

const nodemailer = require('nodemailer');
/* const Client = require('../models/client');
 */

      

async function notifyAdminAvant(cliendId, totalQuantity){ //NB: cette fonction est appelé apartir de la qté >= 35
    const client = await Client.findById(cliendId);

               const now = new Date();
                 const month = now.getFullYear() + 1;  
                 const year = now.getFullYear()

        //Verifier si une notificaiton a été déjà envoyer ce mois
        const existing = await BonusNotification.findOne({
                client: cliendId,
                month,
                year,
        });

        if(existing) return;  //Evite de notifier plusieurs fois le même mois

        //Log en BD
        await bonusNotification.create({
                client: cliendId,
                totalCasiers: totalQuantity,
                month,
                year,
        })


    console.log(`🚨 CLIENT BONUS : , ${client.username} a atteint ${totalQuantity} casiers ce mois-ci`);

}

//_______________________________________________________________________________________________________
//_______________________________________________________________________________________________________

/* const Client = require('../models/client');
const BonusNotification = require('../models/bonusNotification'); */

async function notifyAdmin(clientId, total) {
  const client = await Client.findById(clientId);
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  // Recherche d'une notification existante pour ce mois
  const existingNotification = await BonusNotification.findOne({
    client: clientId,
    month,
    year
  });

  if (existingNotification) {
    // Si elle existe, on incrémente totalCasiers sans notifier
//    existingNotification.totalCasiers += total; on ne doit pas incrementer plutot lui donner la valeur de total
    existingNotification.totalCasiers = total;

    await existingNotification.save(); // Sauvegarde de la modification
  } else {
    // Sinon, on crée une nouvelle notification + log
    await BonusNotification.create({
      client: clientId,
      totalCasiers: total,
      month,
      year
    });
  //  console.log(`🚨 Notification BONUS: ${client.name} a atteint ${total} casiers ce mois-ci.`);
     console.log(`🚨 Notification BONUS : , ${client.username} a atteint ${total} casiers ce mois-ci`);
  }
}


module.exports = { notifyAdmin };













































const transporter = nodemailer.createTransport({
  service: 'gmail', // ou autre
  auth: {
    user: process.env.ADMIN_EMAIL,
    pass: process.env.ADMIN_PASSWORD
  }
});

async function notifyAdmin2(clientId, total) {
  const client = await Client.findById(clientId);

  const mailOptions = {
    from: process.env.ADMIN_EMAIL,
    to: process.env.ADMIN_EMAIL,
    subject: '🎉 Bonus atteint par un client',
    text: `Le client ${client.name} a atteint ${total} casiers ce mois-ci.`
  };

  await transporter.sendMail(mailOptions);
  console.log('📧 Notification envoyée à l’admin.');
}

/* module.exports = notifyAdmin; */














