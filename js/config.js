// Réglages du jeu. Modifie ces valeurs pour changer le rythme ou les points.
const CONFIG = {
  QUESTION_TIME: 30,        // secondes pour répondre en mode "Calme"
  FAST_QUESTION_TIME: 15,   // secondes pour répondre en mode "Rapide"

  // Points (on ne perd jamais de points)
  TEAM_POINTS_CORRECT: 2,   // bonne réponse à sa propre question
  TEAM_POINTS_STEAL: 1,     // bonne réponse après l'erreur de l'autre équipe

  // Longueur des manches
  TEAM_QUESTIONS_OPTIONS: [3, 5, 8], // questions par équipe dans la manche principale (choix du menu)
  ROUND_VF_PER_TEAM: 3,              // manche Vrai ou Faux
  ROUND_QSJ_PER_TEAM: 2,             // manche Qui suis-je ?
  ROUND_BUZZER_QUESTIONS: 6,         // manche Buzzer (au total)

  BUZZER_KEYS: ['a', 'l', 'q', 'm'],  // touche de buzzer des équipes 1, 2, 3 et 4

  // Lanternes de la salle : une s'allume à chaque bonne réponse, quelle que soit l'équipe.
  // Objectif = ce pourcentage du nombre total de questions (entre 6 et 16 lanternes).
  HALL_LANTERNS_RATIO: 0.6,

  // De 2 à 4 équipes. Chaque équipe choisit sa couleur (cartes et lanternes).
  MAX_TEAMS: 4,
  TEAM_COLORS: [
    { name: 'Bleue', hex: '#29b6f6' },
    { name: 'Orange', hex: '#ffa726' },
    { name: 'Verte', hex: '#66bb6a' },
    { name: 'Violette', hex: '#ab47bc' },
    { name: 'Rouge', hex: '#ef5350' },
    { name: 'Rose', hex: '#f48fb1' },
    { name: 'Jaune', hex: '#ffee58' },
    { name: 'Turquoise', hex: '#1de9b6' }
  ]
};
