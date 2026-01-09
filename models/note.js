const db = require('../config/database');


// ******************************** SOMME GLOBALE Model ********************************

//Version parametrable (pour tester differentes années)
// http://localhost:5000/api/assujetti/notes/global par défaut année en cours
// http://localhost:5000/api/assujetti/notes/global?annee=2024 ===> Année spécifique 

function getSommeGlobale_M_AVANT1(annee = new Date().getFullYear(), callback) {
  const queryAvantSans = `
    SELECT 
      -- Aujourd'hui
      COALESCE(SUM(CASE WHEN DATE(Date_Ordonnacement_sql) = CURDATE() 
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as today_total,
      COUNT(CASE WHEN DATE(Date_Ordonnacement_sql) = CURDATE() THEN 1 END) as today_count,
      
      -- Cette semaine (mode 1 = lundi premier jour)
      COALESCE(SUM(CASE WHEN YEARWEEK(Date_Ordonnacement_sql, 1) = YEARWEEK(CURDATE(), 1) 
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as week_total,
      COUNT(CASE WHEN YEARWEEK(Date_Ordonnacement_sql, 1) = YEARWEEK(CURDATE(), 1) THEN 1 END) as week_count,
      
      -- Ce mois
      COALESCE(SUM(CASE WHEN YEAR(Date_Ordonnacement_sql) = YEAR(CURDATE()) 
        AND MONTH(Date_Ordonnacement_sql) = MONTH(CURDATE()) 
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as month_total,
      COUNT(CASE WHEN YEAR(Date_Ordonnacement_sql) = YEAR(CURDATE()) 
        AND MONTH(Date_Ordonnacement_sql) = MONTH(CURDATE()) THEN 1 END) as month_count,
      
      -- Cette année (DYNAMIQUE)
      COALESCE(SUM(CASE WHEN YEAR(Date_Ordonnacement_sql) = ? 
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as year_total,
      COUNT(CASE WHEN YEAR(Date_Ordonnacement_sql) = ? THEN 1 END) as year_count

    FROM t_note_perception 
    WHERE Etat_ordonnacement = 'Ordonnancée'
  `;

    const query = `
    SELECT 
      -- Aujourd'hui : même jour/mois mais dans l'année cible

      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND MONTH(Date_Ordonnacement_sql) = MONTH(CURDATE())
          AND DAY(Date_Ordonnacement_sql) = DAY(CURDATE())
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as today_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND MONTH(Date_Ordonnacement_sql) = MONTH(CURDATE())
          AND DAY(Date_Ordonnacement_sql) = DAY(CURDATE())
        THEN 1 END) as today_count,
      
      -- Cette semaine : même semaine mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND WEEK(Date_Ordonnacement_sql, 1) = WEEK(CURDATE(), 1)
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as week_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND WEEK(Date_Ordonnacement_sql, 1) = WEEK(CURDATE(), 1)
        THEN 1 END) as week_count,
      
      -- Ce mois : même mois mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND MONTH(Date_Ordonnacement_sql) = MONTH(CURDATE())
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as month_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND MONTH(Date_Ordonnacement_sql) = MONTH(CURDATE())
        THEN 1 END) as month_count,
      
      -- Cette année (simple)
      COALESCE(SUM(CASE WHEN YEAR(Date_Ordonnacement_sql) = ? 
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as year_total,
      COUNT(CASE WHEN YEAR(Date_Ordonnacement_sql) = ? THEN 1 END) as year_count
      
    FROM t_note_perception 
    WHERE Etat_ordonnacement = 'Ordonnancée'
  `;

  const params = [
    annee, annee,  // Aujourd'hui
    annee, annee,  // Cette semaine
    annee, annee,  // Ce mois
    annee, annee   // Cette année
  ];


  db.query(query, params, (err, results) => {  
    if (err) return callback(err, null);
    
    // Formatage identique à avant
    const now = new Date();
    const getWeekRange = () => {
      const dayOfWeek = now.getDay();
      const monday = new Date(now);
      monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      
      const format = (date) => date.toLocaleDateString('fr-FR', { 
        day: '2-digit', 
        month: 'short' 
      });
      return `${format(monday)}-${format(sunday)}/${now.getFullYear()}`;
    };

      /*  -- Cette année (2025 pour voir vos données)
      COALESCE(SUM(CASE WHEN YEAR(Date_Ordonnacement_sql) = 2025 
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as year_total,
      COUNT(CASE WHEN YEAR(Date_Ordonnacement_sql) = 2025 THEN 1 END) as year_count */
    
    const dataAVANT = {
      today: {
        date: now.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
        total: results[0].today_total.toString(),
        count: results[0].today_count
      },
      week: {
        date: getWeekRange(),
        total: results[0].week_total.toString(),
        count: results[0].week_count
      },
      month: {
        date: now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
        total: results[0].month_total.toString(),
        count: results[0].month_count
      },
      year: {
      /*   date: "2025", */
         date: annee.toString(),  // ⬅️ DYNAMIQUE
        total: results[0].year_total.toString(),
        count: results[0].year_count
      }
    };


    const data = {
  today: {
    date: now.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
    total_dollar: parseFloat(results[0].today_total).toFixed(2),
    total_franc: Math.round(results[0].today_total * 2850).toLocaleString('fr-FR'),
    count: results[0].today_count,
    retrocession: {
      retrocession_dollar: (results[0].today_total * 0.10).toFixed(2),
      retrocession_franc: Math.round(results[0].today_total * 2850 * 0.10).toLocaleString('fr-FR')
    }
  },
  week: {
    date: getWeekRange(),
    total_dollar: parseFloat(results[0].week_total).toFixed(2),
    total_franc: Math.round(results[0].week_total * 2850).toLocaleString('fr-FR'),
    count: results[0].week_count,
    retrocession: {
      retrocession_dollar: (results[0].week_total * 0.10).toFixed(2),
      retrocession_franc: Math.round(results[0].week_total * 2850 * 0.10).toLocaleString('fr-FR')
    }
  },
  month: {
    date: now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
    total_dollar: parseFloat(results[0].month_total).toFixed(2),
    total_franc: Math.round(results[0].month_total * 2850).toLocaleString('fr-FR'),
    count: results[0].month_count,
    retrocession: {
      retrocession_dollar: (results[0].month_total * 0.10).toFixed(2),
      retrocession_franc: Math.round(results[0].month_total * 2850 * 0.10).toLocaleString('fr-FR')
    }
  },
  year: {
    date: annee.toString(),
    total_dollar: parseFloat(results[0].year_total).toFixed(2),
    total_franc: Math.round(results[0].year_total * 2850).toLocaleString('fr-FR'),
    count: results[0].year_count,
    retrocession: {
      retrocession_dollar: (results[0].year_total * 0.10).toFixed(2),
      retrocession_franc: Math.round(results[0].year_total * 2850 * 0.10).toLocaleString('fr-FR')
    }
  }
};    
    
    callback(null, [data]);
  });
}
//------------------*********
function getSommeGlobale_M_sans_graphique(annee = new Date().getFullYear(), callback) {
  const query = `
    SELECT 
      -- Aujourd'hui : même jour/mois mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND MONTH(Date_Ordonnacement_sql) = MONTH(CURDATE())
          AND DAY(Date_Ordonnacement_sql) = DAY(CURDATE())
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as today_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND MONTH(Date_Ordonnacement_sql) = MONTH(CURDATE())
          AND DAY(Date_Ordonnacement_sql) = DAY(CURDATE())
        THEN 1 END) as today_count,
      
      -- Cette semaine : même semaine mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND WEEK(Date_Ordonnacement_sql, 1) = WEEK(CURDATE(), 1)
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as week_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND WEEK(Date_Ordonnacement_sql, 1) = WEEK(CURDATE(), 1)
        THEN 1 END) as week_count,
      
      -- Ce mois : même mois mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND MONTH(Date_Ordonnacement_sql) = MONTH(CURDATE())
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as month_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND MONTH(Date_Ordonnacement_sql) = MONTH(CURDATE())
        THEN 1 END) as month_count,
      
      -- Cette année (simple)
      COALESCE(SUM(CASE WHEN YEAR(Date_Ordonnacement_sql) = ? 
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as year_total,
      COUNT(CASE WHEN YEAR(Date_Ordonnacement_sql) = ? THEN 1 END) as year_count
      
    FROM t_note_perception 
    WHERE Etat_ordonnacement = 'Ordonnancée'
  `;

  const params = [
    annee, annee,  // Aujourd'hui
    annee, annee,  // Cette semaine
    annee, annee,  // Ce mois
    annee, annee   // Cette année
  ];

  db.query(query, params, (err, results) => {  
    if (err) return callback(err, null);
    
    // Fonction helper pour formater les nombres avec espaces normaux
    const formatNombreFR = (nombre) => {
      return Math.round(nombre).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    };

    const formatDateFR = (date) => {
      return date.toLocaleDateString('fr-FR', { 
        day: '2-digit', 
        month: 'short', 
        year: 'numeric' 
      });
    };

    const getWeekRange = () => {
      const now = new Date();
      const dayOfWeek = now.getDay();
      const monday = new Date(now);
      monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      
      const format = (date) => date.toLocaleDateString('fr-FR', { 
        day: '2-digit', 
        month: 'short' 
      });
      return `${format(monday)}-${format(sunday)}/${now.getFullYear()}`;
    };

    const now = new Date();
    
    // Extraire les totaux comme nombres (pas de formatage prématuré)
    const todayTotal = parseFloat(results[0].today_total) || 0;
    const weekTotal = parseFloat(results[0].week_total) || 0;
    const monthTotal = parseFloat(results[0].month_total) || 0;
    const yearTotal = parseFloat(results[0].year_total) || 0;

    // Calculer les rétrocessions avec les nombres bruts
    const todayRetrocession = todayTotal * 0.10;
    const weekRetrocession = weekTotal * 0.10;
    const monthRetrocession = monthTotal * 0.10;
    const yearRetrocession = yearTotal * 0.10;

    // Conversion taux
    const tauxConversion = 2850;

    const data = {
      today: {
        date: formatDateFR(now),
        total_dollar: todayTotal.toFixed(2), // Formatage UNIQUEMENT à la fin
        total_franc: formatNombreFR(todayTotal * tauxConversion),
        count: results[0].today_count,
        retrocession: {
          retrocession_dollar: todayRetrocession.toFixed(2),
          retrocession_franc: formatNombreFR(todayRetrocession * tauxConversion)
        }
      },
      week: {
        date: getWeekRange(),
        total_dollar: weekTotal.toFixed(2),
        total_franc: formatNombreFR(weekTotal * tauxConversion),
        count: results[0].week_count,
        retrocession: {
          retrocession_dollar: weekRetrocession.toFixed(2),
          retrocession_franc: formatNombreFR(weekRetrocession * tauxConversion)
        }
      },
      month: {
        date: now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
        total_dollar: monthTotal.toFixed(2),
        total_franc: formatNombreFR(monthTotal * tauxConversion),
        count: results[0].month_count,
        retrocession: {
          retrocession_dollar: monthRetrocession.toFixed(2),
          retrocession_franc: formatNombreFR(monthRetrocession * tauxConversion)
        }
      },
      year: {
        date: annee.toString(),
        total_dollar: yearTotal.toFixed(2),
        total_franc: formatNombreFR(yearTotal * tauxConversion),
        count: results[0].year_count,
        retrocession: {
          retrocession_dollar: yearRetrocession.toFixed(2),
          retrocession_franc: formatNombreFR(yearRetrocession * tauxConversion)
        }
      }
    };
    
    callback(null, [data]);
  });
}

//------------------*********
//  ==> Ce que j'utilise 
function getSommeGlobale_M(annee = new Date().getFullYear(), callback) {
  // Requête 1 : Vos totaux actuels
  const queryTotaux = `
    SELECT 
      -- Aujourd'hui : même jour/mois mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement) = ? 
          AND MONTH(Date_Ordonnacement) = MONTH(CURDATE())
          AND DAY(Date_Ordonnacement) = DAY(CURDATE())
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as today_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement) = ? 
          AND MONTH(Date_Ordonnacement) = MONTH(CURDATE())
          AND DAY(Date_Ordonnacement) = DAY(CURDATE())
        THEN 1 END) as today_count,
      
      -- Cette semaine : même semaine mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement) = ? 
          AND WEEK(Date_Ordonnacement, 1) = WEEK(CURDATE(), 1)
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as week_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement) = ? 
          AND WEEK(Date_Ordonnacement, 1) = WEEK(CURDATE(), 1)
        THEN 1 END) as week_count,
      
      -- Ce mois : même mois mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement) = ? 
          AND MONTH(Date_Ordonnacement) = MONTH(CURDATE())
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as month_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement) = ? 
          AND MONTH(Date_Ordonnacement) = MONTH(CURDATE())
        THEN 1 END) as month_count,
      
      -- Cette année (simple)
      COALESCE(SUM(CASE WHEN YEAR(Date_Ordonnacement) = ? 
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as year_total,
      COUNT(CASE WHEN YEAR(Date_Ordonnacement) = ? THEN 1 END) as year_count
      
    FROM t_note_perception 
    WHERE Etat_ordonnacement = 'Ordonnancée'
  `;

  // Requête 2 : Données mensuelles pour le graphique
  const queryMensuel = `
    SELECT 
      MONTH(Date_Ordonnacement) as mois_numero,
      MONTHNAME(Date_Ordonnacement) as mois_nom,
      COALESCE(SUM(Mont_Pen_Comprise), 0) as total_mois_dollar,
      COUNT(*) as count_mois
    FROM t_note_perception 
    WHERE YEAR(Date_Ordonnacement) = ? 
      AND Etat_ordonnacement = 'Ordonnancée'
    GROUP BY MONTH(Date_Ordonnacement), MONTHNAME(Date_Ordonnacement)
    ORDER BY mois_numero ASC
  `;

  const params = [
    annee, annee,  // Aujourd'hui
    annee, annee,  // Cette semaine
    annee, annee,  // Ce mois
    annee, annee   // Cette année
  ];

  // Exécuter les deux requêtes en parallèle
  db.query(queryTotaux, params, (errTotaux, resultsTotaux) => {  
    if (errTotaux) return callback(errTotaux, null);
    
    db.query(queryMensuel, [annee], (errMensuel, resultsMensuel) => {
      if (errMensuel) return callback(errMensuel, null);
      

      // Traitement des données
      const now = new Date();
      const tauxConversion = 2850;
      
      // Fonction helper pour formater les nombres avec espaces normaux
      const formatNombreFR = (nombre) => {
        return Math.round(nombre).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      };

      const formatDateFR = (date) => {
        return date.toLocaleDateString('fr-FR', { 
          day: '2-digit', 
          month: 'short', 
          year: 'numeric' 
        });
      };

      const getWeekRange = () => {
        const dayOfWeek = now.getDay();
        const monday = new Date(now);
        monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);
        
        const format = (date) => date.toLocaleDateString('fr-FR', { 
          day: '2-digit', 
          month: 'short' 
        });
        return `${format(monday)}-${format(sunday)}/${now.getFullYear()}`;
      };



      // Extraire les totaux comme nombres
      const todayTotal = parseFloat(resultsTotaux[0].today_total) || 0;
      const weekTotal = parseFloat(resultsTotaux[0].week_total) || 0;
      const monthTotal = parseFloat(resultsTotaux[0].month_total) || 0;
      const yearTotal = parseFloat(resultsTotaux[0].year_total) || 0;


      // Calculer les rétrocessions
      const todayRetrocession = todayTotal * 0.10;
      const weekRetrocession = weekTotal * 0.10;
      const monthRetrocession = monthTotal * 0.10;
      const yearRetrocession = yearTotal * 0.10;

      // Préparer les données mensuelles pour le graphique
      const moisFrancais = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];
      const monthlyStats = [];
      
      // Créer un objet pour faciliter la recherche par mois
      const donneesParMois = {};
      resultsMensuel.forEach(mois => {
        donneesParMois[mois.mois_numero] = {
          total_dollar: parseFloat(mois.total_mois_dollar) || 0,
          count: mois.count_mois
        };
      });

      // Remplir les 12 mois
      for (let i = 1; i <= 12; i++) {
        const moisData = donneesParMois[i] || { total_dollar: 0, count: 0 };
        monthlyStats.push({
          month_num: i,
          month: moisFrancais[i-1],
          total_dollar: moisData.total_dollar.toFixed(2),
          total_franc: formatNombreFR(moisData.total_dollar * tauxConversion),
          count: moisData.count
        });
      }

      // TROUVER LE MOIS AVEC LE MONTANT LE PLUS ÉLEVÉ - VERSION CORRIGÉE
const moisMax = monthlyStats.reduce((max, mois) => {
  const montantMois = parseFloat(mois.total_dollar);
  const montantMax = parseFloat(max.total_dollar);
  return montantMois > montantMax ? mois : max;
}, monthlyStats[0]);

// OU version plus concise :
const moisMax_2 = monthlyStats.reduce((max, mois) => 
  parseFloat(mois.total_dollar) > parseFloat(max.total_dollar) ? mois : max
);


const moisMax_3= monthlyStats.reduce((max, mois) => {
  const montantMois = parseFloat(mois.total_dollar);
  const montantMax = parseFloat(max.total_dollar);
  
  // Si égalité, prendre celui avec le plus de transactions
  if (montantMois === montantMax && montantMois > 0) {
    return mois.count > max.count ? mois : max;
  }
  
  return montantMois > montantMax ? mois : max;
}, monthlyStats[0]);


      const data = {
        today: {
          date: formatDateFR(now),
          total_dollar: todayTotal.toFixed(2),
          total_franc: formatNombreFR(todayTotal * tauxConversion),
          count: resultsTotaux[0].today_count,
          retrocession: {
            retrocession_dollar: todayRetrocession.toFixed(2),
            retrocession_franc: formatNombreFR(todayRetrocession * tauxConversion)
          }
        },
        week: {
          date: getWeekRange(),
          total_dollar: weekTotal.toFixed(2),
          total_franc: formatNombreFR(weekTotal * tauxConversion),
          count: resultsTotaux[0].week_count,
          retrocession: {
            retrocession_dollar: weekRetrocession.toFixed(2),
            retrocession_franc: formatNombreFR(weekRetrocession * tauxConversion)
          }
        },
        month: {
          date: now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
          total_dollar: monthTotal.toFixed(2),
          total_franc: formatNombreFR(monthTotal * tauxConversion),
          count: resultsTotaux[0].month_count,
          retrocession: {
            retrocession_dollar: monthRetrocession.toFixed(2),
            retrocession_franc: formatNombreFR(monthRetrocession * tauxConversion)
          }
        },
        year: {
          date: annee.toString(),
          total_dollar: yearTotal.toFixed(2),
          total_franc: formatNombreFR(yearTotal * tauxConversion),
          count: resultsTotaux[0].year_count,
          retrocession: {
            retrocession_dollar: yearRetrocession.toFixed(2),
            retrocession_franc: formatNombreFR(yearRetrocession * tauxConversion)
          }
        },
        // NOUVEAU : Données pour le graphique
        monthly_stats: monthlyStats,
        monthly_max: {
          month: moisMax.month,
          month_num: moisMax.month_num,
          total_dollar: moisMax.total_dollar,
          total_franc: moisMax.total_franc,
          count: moisMax.count
        }
      };
      
      callback(null, [data]);
    });
  });
}



// ******************************** SOMME PAR SECTEUR Model ********************************


  function getTotalSommeParSecteur_M_Avant(annee = new Date().getFullYear(), callback) {
  const query = `
    SELECT 
      s.RefSecteur,
      s.Code_secteur,
      s.Nom_secteur_Abreg,
      s.Nom_complet_Secteur,
      
        -- Aujourd'hui : même jour/mois mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND MONTH(Date_Ordonnacement_sql) = MONTH(CURDATE())
          AND DAY(Date_Ordonnacement_sql) = DAY(CURDATE())
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as today_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND MONTH(Date_Ordonnacement_sql) = MONTH(CURDATE())
          AND DAY(Date_Ordonnacement_sql) = DAY(CURDATE())
        THEN 1 END) as today_count,
      
      -- Cette semaine : même semaine mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND WEEK(Date_Ordonnacement_sql, 1) = WEEK(CURDATE(), 1)
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as week_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND WEEK(Date_Ordonnacement_sql, 1) = WEEK(CURDATE(), 1)
        THEN 1 END) as week_count,
      
      -- Ce mois : même mois mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND MONTH(Date_Ordonnacement_sql) = MONTH(CURDATE())
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as month_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement_sql) = ? 
          AND MONTH(Date_Ordonnacement_sql) = MONTH(CURDATE())
        THEN 1 END) as month_count,
      
      -- Cette année (simple)
      COALESCE(SUM(CASE WHEN YEAR(Date_Ordonnacement_sql) = ? 
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as year_total,
      COUNT(CASE WHEN YEAR(Date_Ordonnacement_sql) = ? THEN 1 END) as year_count
      

    FROM t_secteurs s
    LEFT JOIN t_ligne_note_perception lnp ON s.Code_secteur = lnp.Fk_code_secteur
    LEFT JOIN t_note_perception np ON lnp.Fk_Note_perception = np.Code_Unique_note
     -- WHERE np.Etat_ordonnacement = 'Ordonnancée'
    GROUP BY s.RefSecteur, s.Code_secteur, s.Nom_secteur_Abreg, s.Nom_complet_Secteur
    ORDER BY s.RefSecteur ASC
  
  `;
  
      const params = [
    annee, annee,  // Aujourd'hui
    annee, annee,  // Cette semaine
    annee, annee,  // Ce mois
    annee, annee   // Cette année
  ];

    /* ORDER BY s.RefSecteur ASC, 
    
    ORDER BY s.Nom_complet_Secteur*/
     db.query(query, params, (err, results) => {
    if (err) return callback(err, null);
    
    const now = new Date();
    const getWeekRange = () => {
      const dayOfWeek = now.getDay();
      const monday = new Date(now);
      monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      
      const format = (date) => date.toLocaleDateString('fr-FR', { 
        day: '2-digit', 
        month: 'short' 
      });
      return `${format(monday)}-${format(sunday)}/${now.getFullYear()}`;
    };
    
    // Formater les données pour chaque secteur 1
    const data2 = results.map(secteur => ({
      secteur: {
        id: secteur.RefSecteur,  //DEJA trier oar RefSecteur ASC
        code: secteur.Code_secteur,
        nom_abrege: secteur.Nom_secteur_Abreg,
        nom_complet: secteur.Nom_complet_Secteur
      },
      today: {
        date: now.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
        total: secteur.today_total.toString(),
        count: secteur.today_count
      },
      week: {
        date: getWeekRange(),
        total: secteur.week_total.toString(),
        count: secteur.week_count
      },
      month: {
        date: now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
        total: secteur.month_total.toString(),
        count: secteur.month_count
      },
      year: {
        /* date: "2025", */
         date: annee.toString(),  // ⬅️ DYNAMIQUE
        total: secteur.year_total.toString(),
        count: secteur.year_count
      }
    }));                                      //Fin 1

    const data = results.map(secteur => ({
  secteur: {
    id: secteur.RefSecteur,
    code: secteur.Code_secteur,
    nom_abrege: secteur.Nom_secteur_Abreg,
    nom_complet: secteur.Nom_complet_Secteur
  },
  today: {
    date: now.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
    total_dollar: parseFloat(secteur.today_total).toFixed(2),
    total_franc: Math.round(secteur.today_total * 2850).toLocaleString('fr-FR'),
    count: secteur.today_count
  },
  week: {
    date: getWeekRange(),
    total_dollar: parseFloat(secteur.week_total).toFixed(2),
    total_franc: Math.round(secteur.week_total * 2850).toLocaleString('fr-FR'),
    count: secteur.week_count
  },
  month: {
    date: now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
    total_dollar: parseFloat(secteur.month_total).toFixed(2),
    total_franc: Math.round(secteur.month_total * 2850).toLocaleString('fr-FR'),
    count: secteur.month_count
  },
  year: {
    date: annee.toString(),
    total_dollar: parseFloat(secteur.year_total).toFixed(2),
    total_franc: Math.round(secteur.year_total * 2850).toLocaleString('fr-FR'),
    count: secteur.year_count
  }
}));
    
    callback(null, data);
  });
}
function getTotalSommeParSecteur_M(annee = new Date().getFullYear(), callback) {

  const query = `
    SELECT 
      s.RefSecteur,
      s.Code_secteur,
      s.Nom_secteur_Abreg,
      s.Nom_complet_Secteur,
      
      -- Aujourd'hui : même jour/mois mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement) = ? 
          AND MONTH(Date_Ordonnacement) = MONTH(CURDATE())
          AND DAY(Date_Ordonnacement) = DAY(CURDATE())
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as today_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement) = ? 
          AND MONTH(Date_Ordonnacement) = MONTH(CURDATE())
          AND DAY(Date_Ordonnacement) = DAY(CURDATE())
        THEN 1 END) as today_count,
      
      -- Cette semaine : même semaine mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement) = ? 
          AND WEEK(Date_Ordonnacement, 1) = WEEK(CURDATE(), 1)
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as week_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement) = ? 
          AND WEEK(Date_Ordonnacement, 1) = WEEK(CURDATE(), 1)
        THEN 1 END) as week_count,
      
      -- Ce mois : même mois mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(Date_Ordonnacement) = ? 
          AND MONTH(Date_Ordonnacement) = MONTH(CURDATE())
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as month_total,
      COUNT(CASE WHEN 
          YEAR(Date_Ordonnacement) = ? 
          AND MONTH(Date_Ordonnacement) = MONTH(CURDATE())
        THEN 1 END) as month_count,
      
      -- Cette année (simple)
      COALESCE(SUM(CASE WHEN YEAR(Date_Ordonnacement) = ? 
        THEN Mont_Pen_Comprise ELSE 0 END), 0) as year_total,
      COUNT(CASE WHEN YEAR(Date_Ordonnacement) = ? THEN 1 END) as year_count

    FROM t_secteurs s
    LEFT JOIN t_ligne_note_perception lnp ON s.Code_secteur = lnp.Fk_code_secteur
    LEFT JOIN t_note_perception np ON lnp.Fk_Note_perception = np.Code_Unique_note
     -- WHERE np.Etat_ordonnacement = 'Ordonnancée'
    GROUP BY s.RefSecteur, s.Code_secteur, s.Nom_secteur_Abreg, s.Nom_complet_Secteur
    ORDER BY s.RefSecteur ASC
  `;
  
  const params = [
    annee, annee,  // Aujourd'hui
    annee, annee,  // Cette semaine
    annee, annee,  // Ce mois
    annee, annee   // Cette année
  ];

  db.query(query, params, (err, results) => {
    if (err) return callback(err, null);
    
    // Fonction helper pour formater les nombres avec espaces normaux
    const formatNombreFR = (nombre) => {
      return Math.round(nombre).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    };

    const now = new Date();
    const tauxConversion = 2850;
    
    const data = results.map(secteur => {
      // Extraire les totaux comme nombres
      const todayTotal = parseFloat(secteur.today_total) || 0;
      const weekTotal = parseFloat(secteur.week_total) || 0;
      const monthTotal = parseFloat(secteur.month_total) || 0;
      const yearTotal = parseFloat(secteur.year_total) || 0;
      
      const getWeekRange = () => {
        const dayOfWeek = now.getDay();
        const monday = new Date(now);
        monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);
        
        const format = (date) => date.toLocaleDateString('fr-FR', { 
          day: '2-digit', 
          month: 'short' 
        });
        return `${format(monday)}-${format(sunday)}/${now.getFullYear()}`;
      };

      return {
        secteur: {
          id: secteur.RefSecteur,
          code: secteur.Code_secteur,
          nom_abrege: secteur.Nom_secteur_Abreg,
          nom_complet: secteur.Nom_complet_Secteur
        },
        today: {
          date: now.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
          total_dollar: todayTotal.toFixed(2),
          total_franc: formatNombreFR(todayTotal * tauxConversion),
          count: secteur.today_count
        },
        week: {
          date: getWeekRange(),
          total_dollar: weekTotal.toFixed(2),
          total_franc: formatNombreFR(weekTotal * tauxConversion),
          count: secteur.week_count
        },
        month: {
          date: now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
          total_dollar: monthTotal.toFixed(2),
          total_franc: formatNombreFR(monthTotal * tauxConversion),
          count: secteur.month_count
        },
        year: {
          date: annee.toString(),
          total_dollar: yearTotal.toFixed(2),
          total_franc: formatNombreFR(yearTotal * tauxConversion),
          count: secteur.year_count
        }
      };
    });
    
    callback(null, data);
  });
}




// ******************************** SOMME PAR SOUS-SECTEUR Model ********************************
function getSommeParSousSecteur_M_Avant(annee = new Date().getFullYear(), callback) {
  const query = `
    SELECT 
      ss.RefSous_secteur,
      ss.code_sous_secteur,
      ss.Nom_sous_secteur_Abreg,
      ss.Nom_complet_Sous_secteur,
      s.Nom_secteur_Abreg as nom_secteur_parent,
      
      -- Aujourd'hui : même jour/mois mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(np.Date_Ordonnacement_sql) = ? 
          AND MONTH(np.Date_Ordonnacement_sql) = MONTH(CURDATE())
          AND DAY(np.Date_Ordonnacement_sql) = DAY(CURDATE())
        THEN lnp.Sous_total ELSE 0 END), 0) as today_total,
      COUNT(CASE WHEN 
          YEAR(np.Date_Ordonnacement_sql) = ? 
          AND MONTH(np.Date_Ordonnacement_sql) = MONTH(CURDATE())
          AND DAY(np.Date_Ordonnacement_sql) = DAY(CURDATE())
        THEN 1 END) as today_count,
      
      -- Cette semaine : même semaine mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(np.Date_Ordonnacement_sql) = ? 
          AND WEEK(np.Date_Ordonnacement_sql, 1) = WEEK(CURDATE(), 1)
        THEN lnp.Sous_total ELSE 0 END), 0) as week_total,
      COUNT(CASE WHEN 
          YEAR(np.Date_Ordonnacement_sql) = ? 
          AND WEEK(np.Date_Ordonnacement_sql, 1) = WEEK(CURDATE(), 1)
        THEN 1 END) as week_count,
      
      -- Ce mois : même mois mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(np.Date_Ordonnacement_sql) = ? 
          AND MONTH(np.Date_Ordonnacement_sql) = MONTH(CURDATE())
        THEN lnp.Sous_total ELSE 0 END), 0) as month_total,
      COUNT(CASE WHEN 
          YEAR(np.Date_Ordonnacement_sql) = ? 
          AND MONTH(np.Date_Ordonnacement_sql) = MONTH(CURDATE())
        THEN 1 END) as month_count,
      
      -- Cette année (simple)
      COALESCE(SUM(CASE WHEN YEAR(np.Date_Ordonnacement_sql) = ? 
        THEN lnp.Sous_total ELSE 0 END), 0) as year_total,
      COUNT(CASE WHEN YEAR(np.Date_Ordonnacement_sql) = ? THEN 1 END) as year_count
      
    FROM t_sous_secteurs ss
    -- Pour connaitre le secteur parent( cad savoir que ce sous-secteur appartient a tel secteur ) 
    LEFT JOIN t_secteurs s ON ss.Fk_Secteur = s.RefSecteur

    LEFT JOIN t_ligne_note_perception lnp ON ss.code_sous_secteur = lnp.Fk_code_sous_secteur
    LEFT JOIN t_note_perception np ON lnp.Fk_Note_perception = np.Code_Unique_note
   -- WHERE np.Etat_ordonnacement = 'Ordonnancée'
    GROUP BY ss.RefSous_secteur, ss.code_sous_secteur, ss.Nom_sous_secteur_Abreg, 
             ss.Nom_complet_Sous_secteur, s.Nom_secteur_Abreg
    ORDER BY ss.RefSous_secteur ASC
  `;
  
  const params = [
    annee, annee,  // Aujourd'hui
    annee, annee,  // Cette semaine
    annee, annee,  // Ce mois
    annee, annee   // Cette année
  ];
  
  db.query(query, params, (err, results) => {
    if (err) {
      console.error('❌ Erreur dans getSommeParSousSecteur:', err);
      return callback(err, null);
    }
    
    const now = new Date();
    const getWeekRange = () => {
      const dayOfWeek = now.getDay();
      const monday = new Date(now);
      monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      
      const format = (date) => date.toLocaleDateString('fr-FR', { 
        day: '2-digit', 
        month: 'short' 
      });
      return `${format(monday)}-${format(sunday)}/${now.getFullYear()}`;
    };
    
    // Formater les données pour chaque sous-secteur (Partie traitement)
   const data = results.map(sousSecteur => ({
  sous_secteur: {
    id: sousSecteur.RefSous_secteur,
    code: sousSecteur.code_sous_secteur,
    nom_abrege: sousSecteur.Nom_sous_secteur_Abreg,
    nom_complet: sousSecteur.Nom_complet_Sous_secteur,
    secteur_parent: sousSecteur.nom_secteur_parent
  },
  today: {
    date: now.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
    total_dollar: parseFloat(sousSecteur.today_total).toFixed(2),
    total_franc: Math.round(sousSecteur.today_total * 2850).toLocaleString('fr-FR'),
    count: sousSecteur.today_count
  },
  week: {
    date: getWeekRange(),
    total_dollar: parseFloat(sousSecteur.week_total).toFixed(2),
    total_franc: Math.round(sousSecteur.week_total * 2850).toLocaleString('fr-FR'),
    count: sousSecteur.week_count
  },
  month: {
    date: now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
    total_dollar: parseFloat(sousSecteur.month_total).toFixed(2),
    total_franc: Math.round(sousSecteur.month_total * 2850).toLocaleString('fr-FR'),
    count: sousSecteur.month_count
  },
  year: {
    date: annee.toString(),
    total_dollar: parseFloat(sousSecteur.year_total).toFixed(2),
    total_franc: Math.round(sousSecteur.year_total * 2850).toLocaleString('fr-FR'),
    count: sousSecteur.year_count
  }
}));


    callback(null, data);
  });
}

function getSommeParSousSecteur_M(annee = new Date().getFullYear(), callback) {
 //   Date_Ordonnacement   Date_Ordonnacement_sql

  const query = `
    SELECT 
      ss.RefSous_secteur,
      ss.code_sous_secteur,
      ss.Nom_sous_secteur_Abreg,
      ss.Nom_complet_Sous_secteur,
      s.Nom_secteur_Abreg as nom_secteur_parent,
      
      -- Aujourd'hui : même jour/mois mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(np.Date_Ordonnacement) = ? 
          AND MONTH(np.Date_Ordonnacement) = MONTH(CURDATE())
          AND DAY(np.Date_Ordonnacement) = DAY(CURDATE())
        THEN lnp.Sous_total ELSE 0 END), 0) as today_total,
      COUNT(CASE WHEN 
          YEAR(np.Date_Ordonnacement) = ? 
          AND MONTH(np.Date_Ordonnacement) = MONTH(CURDATE())
          AND DAY(np.Date_Ordonnacement) = DAY(CURDATE())
        THEN 1 END) as today_count,
      
      -- Cette semaine : même semaine mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(np.Date_Ordonnacement) = ? 
          AND WEEK(np.Date_Ordonnacement, 1) = WEEK(CURDATE(), 1)
        THEN lnp.Sous_total ELSE 0 END), 0) as week_total,
      COUNT(CASE WHEN 
          YEAR(np.Date_Ordonnacement) = ? 
          AND WEEK(np.Date_Ordonnacement, 1) = WEEK(CURDATE(), 1)
        THEN 1 END) as week_count,
      
      -- Ce mois : même mois mais dans l'année cible
      COALESCE(SUM(CASE WHEN 
          YEAR(np.Date_Ordonnacement) = ? 
          AND MONTH(np.Date_Ordonnacement) = MONTH(CURDATE())
        THEN lnp.Sous_total ELSE 0 END), 0) as month_total,
      COUNT(CASE WHEN 
          YEAR(np.Date_Ordonnacement) = ? 
          AND MONTH(np.Date_Ordonnacement) = MONTH(CURDATE())
        THEN 1 END) as month_count,
      
      -- Cette année (simple)
      COALESCE(SUM(CASE WHEN YEAR(np.Date_Ordonnacement) = ? 
        THEN lnp.Sous_total ELSE 0 END), 0) as year_total,
      COUNT(CASE WHEN YEAR(np.Date_Ordonnacement) = ? THEN 1 END) as year_count
      
    FROM t_sous_secteurs ss
    LEFT JOIN t_secteurs s ON ss.Fk_Secteur = s.RefSecteur
    LEFT JOIN t_ligne_note_perception lnp ON ss.code_sous_secteur = lnp.Fk_code_sous_secteur
    LEFT JOIN t_note_perception np ON lnp.Fk_Note_perception = np.Code_Unique_note
     -- WHERE np.Etat_ordonnacement = 'Ordonnancée'
    GROUP BY ss.RefSous_secteur, ss.code_sous_secteur, ss.Nom_sous_secteur_Abreg, 
             ss.Nom_complet_Sous_secteur, s.Nom_secteur_Abreg
    ORDER BY ss.RefSous_secteur ASC
  `;
  
  const params = [
    annee, annee,  // Aujourd'hui
    annee, annee,  // Cette semaine
    annee, annee,  // Ce mois
    annee, annee   // Cette année
  ];
  
  db.query(query, params, (err, results) => {
    if (err) {
      console.error('❌ Erreur dans getSommeParSousSecteur:', err);
      return callback(err, null);
    }
    
    // Fonction helper pour formater les nombres avec espaces normaux
    const formatNombreFR = (nombre) => {
      return Math.round(nombre).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    };

    const now = new Date();
    const tauxConversion = 2850;
    
    const data = results.map(sousSecteur => {
      // Extraire les totaux comme nombres
      const todayTotal = parseFloat(sousSecteur.today_total) || 0;
      const weekTotal = parseFloat(sousSecteur.week_total) || 0;
      const monthTotal = parseFloat(sousSecteur.month_total) || 0;
      const yearTotal = parseFloat(sousSecteur.year_total) || 0;
      
      const getWeekRange = () => {
        const dayOfWeek = now.getDay();
        const monday = new Date(now);
        monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);
        
        const format = (date) => date.toLocaleDateString('fr-FR', { 
          day: '2-digit', 
          month: 'short' 
        });
        return `${format(monday)}-${format(sunday)}/${now.getFullYear()}`;
      };

      return {
        sous_secteur: {
          id: sousSecteur.RefSous_secteur,
          code: sousSecteur.code_sous_secteur,
          nom_abrege: sousSecteur.Nom_sous_secteur_Abreg,
          nom_complet: sousSecteur.Nom_complet_Sous_secteur,
          secteur_parent: sousSecteur.nom_secteur_parent
        },
        today: {
          date: now.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
          total_dollar: todayTotal.toFixed(2),
          total_franc: formatNombreFR(todayTotal * tauxConversion),
          count: sousSecteur.today_count
        },
        week: {
          date: getWeekRange(),
          total_dollar: weekTotal.toFixed(2),
          total_franc: formatNombreFR(weekTotal * tauxConversion),
          count: sousSecteur.week_count
        },
        month: {
          date: now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
          total_dollar: monthTotal.toFixed(2),
          total_franc: formatNombreFR(monthTotal * tauxConversion),
          count: sousSecteur.month_count
        },
        year: {
          date: annee.toString(),
          total_dollar: yearTotal.toFixed(2),
          total_franc: formatNombreFR(yearTotal * tauxConversion),
          count: sousSecteur.year_count
        }
      };
    });

    callback(null, data);
  });
}




// ******************************** Annee disponible ********************************
  function getAnneesDisponibles_M(callback) {
  const query = `
    SELECT DISTINCT YEAR(Date_Ordonnacement) as annee
    FROM t_note_perception 
    WHERE Etat_ordonnacement = 'Ordonnancée'
      AND Date_Ordonnacement IS NOT NULL
    ORDER BY annee DESC
  `;

  db.query(query, (err, results) => {  
    if (err) return callback(err, null);
    
    // Extraire uniquement les années dans un tableau
    const annees = results.map(row => row.annee);
    
    /* callback(null, results);  données  brutes  */
    callback(null, annees);
  });
}
/* 
Points important :
1. Requête SQL optimisée : Utilise DISTINCT pour recuperer les années uniques
2. Filtre sur données valides : Verifie que Date_ordonnacement_sql" n'est pas NULL
3. Tri decroissant : Les années les plus récentes apparaissent en premier
4. Gestion d'erreur:  si aucune date n'est trouvée, retourne l'année courante
*/



module.exports = {
    getSommeGlobale_M,
    getTotalSommeParSecteur_M,
    getSommeParSousSecteur_M,
      getAnneesDisponibles_M,
};

//  -- Aujourd'hui : même jour/mois mais dans l'année cible


































































