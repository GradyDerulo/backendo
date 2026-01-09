const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import des routes
/* const assujettiRoutes = require('./routes/assujettiR'); */

const assujetti_Route = require("./Routes/assujettiR")
const activiti_Route = require("./Routes/activiteR")
const auth_Route = require('./Routes/authR');
const note_Route = require('./Routes/noteR')

const app = express();
const PORT = process.env.PORT || 5000;

// Configuration CORS
const corsOptions = {
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};

/* app.use(
  cors({        //NB: il ne doit pas y avoir un / à la fin de la route
    origin: ["http://localhost:5173", process.env.FRONTEND_URL],
    credentials: true,
  })
); */

/* app.use(cors()); Local (en developement) */


 app.use(
  cors({       
    origin: ["http://localhost:5173",
             "http://localhost:5174",
            "https://admin-dashboard-taxemeproject.onrender.com",
            "https://client-taxemeproject.onrender.com"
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

 
// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur backend sur http://localhost:${PORT}`);
});


