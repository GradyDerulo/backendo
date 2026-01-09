const express = require('express');
const cors = require('cors');
require('dotenv').config();

const assujetti_Route = require("./Routes/assujettiR");
const activiti_Route = require("./Routes/activiteR");
const auth_Route = require('./Routes/authR');
const note_Route = require('./Routes/noteR');

const app = express();

// CORS
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "https://admin-dashboard-taxemeproject.onrender.com",
      "https://client-taxemeproject.onrender.com",
      "https://jdevinfos.cd",
    ],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/assujetti', assujetti_Route);
app.use('/api/activies', activiti_Route);
app.use('/api/auth', auth_Route);
app.use('/api/note', note_Route);


  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Serveur local sur http://localhost:${PORT}`);
  });




/* 
⚙️ CONFIGURATION À FAIRE DANS CPANEL

Dans Setup Node.js App :
	•	NODE_ENV → production  (variable d'environnement)
	•	Ne PAS définir PORT
	•	Startup file → index.js


 */