// Roue des challenges : après une mauvaise réponse, le participant fait un petit défi.
// Règles : amusant, religieux ou sportif, jamais humiliant ni moqueur
// (pas d'imitation d'animaux, rien qui ridiculise). L'animateur valide.
// « hint » n'apparaît que sur la vue animateur (pour vérifier la réponse).

const CHALLENGES = [
  {
    key: 'sport', icon: '💪', label: 'Sport', color: '#43a047',
    list: [
      { text: 'Fais 5 pompes (sur les genoux, ça compte aussi !).' },
      { text: 'Fais 10 sauts sur place.' },
      { text: 'Fais 10 squats (flexions des jambes).' },
      { text: 'Tiens la position de la planche pendant 15 secondes.' },
      { text: 'Fais 10 jumping jacks.' },
      { text: 'Tiens en équilibre sur un pied pendant 15 secondes.' }
    ]
  },
  {
    key: 'coran', icon: '📖', label: 'Coran', color: '#1e88e5',
    list: [
      { text: 'Récite une courte sourate de ton choix.' },
      { text: 'Récite la sourate Al-Fatiha.' },
      { text: 'Récite la sourate Al-Ikhlas.' },
      { text: 'Récite la sourate An-Nas.' },
      { text: 'Récite la sourate Al-Kawthar.' },
      { text: 'Cite le nom de 3 sourates du Coran.' }
    ]
  },
  {
    key: 'douaa', icon: '🤲', label: 'Invocations', short: 'Douâ\'a', color: '#8e24aa',
    list: [
      { text: 'Que dit-on avant de manger ?', hint: 'Bismillah' },
      { text: 'Que dit-on après avoir mangé ?', hint: 'Al-hamdoulillah' },
      { text: 'Quelqu\'un éternue et dit « Al-hamdoulillah » : que lui répond-on ?', hint: 'Yarhamouka Allah' },
      { text: 'Dis la salutation de l\'islam en entier, puis sa réponse.', hint: 'As-salâmou \'alaykoum wa rahmatoullâhi wa barakâtouh — Wa \'alaykoum as-salâm wa rahmatoullâhi wa barakâtouh' },
      { text: 'Dis une invocation que tu connais par cœur.' }
    ]
  },
  {
    key: 'noms', icon: '✨', label: 'Noms d\'Allah', color: '#f9a825',
    list: [
      { text: 'Cite 3 des beaux noms d\'Allah.', hint: 'Ex. : Ar-Rahmân, Ar-Rahîm, Al-Malik, Al-Ghafoûr, Al-\'Alîm…' },
      { text: 'Cite 5 des beaux noms d\'Allah.', hint: 'Ex. : Ar-Rahmân, Ar-Rahîm, Al-Malik, Al-Ghafoûr, Al-\'Alîm, As-Samî\', Al-Basîr…' },
      { text: 'Donne un beau nom d\'Allah et explique ce qu\'il veut dire.', hint: 'Ex. : Ar-Rahmân = le Tout Miséricordieux ; Al-Ghafoûr = Celui qui pardonne beaucoup' }
    ]
  },
  {
    key: 'prophetes', icon: '🌙', label: 'Prophètes', color: '#00897b',
    list: [
      { text: 'Cite 5 prophètes mentionnés dans le Coran.', hint: 'Ex. : Adam, Nouh, Ibrahim, Moussa, \'Issa, Youssouf, Mouhammad ﷺ…' },
      { text: 'Qui est le premier prophète, et qui est le dernier ?', hint: 'Adam et Mouhammad ﷺ' },
      { text: 'Cite 3 prophètes et un détail de l\'histoire de l\'un d\'eux.' },
      { text: 'Comment s\'appelaient le père et la mère du Prophète ﷺ ?', hint: '\'Abdoullah et Âmina' }
    ]
  },
  {
    key: 'savoir', icon: '🧠', label: 'Savoir', color: '#e53935',
    list: [
      { text: 'Cite les 5 piliers de l\'islam.', hint: 'Attestation de foi, prière, zakat, jeûne du Ramadan, pèlerinage' },
      { text: 'Cite les 5 prières de la journée, dans l\'ordre.', hint: 'Fajr, Dhohr, \'Asr, Maghrib, \'Ichâ' },
      { text: 'Cite les 6 piliers de la foi.', hint: 'Croire en Allah, Ses anges, Ses livres, Ses messagers, le Jour dernier et le destin' },
      { text: 'Compte jusqu\'à 10 en arabe.', hint: 'Wâhid, ithnân, thalâtha, arba\'a, khamsa, sitta, sab\'a, thamâniya, tis\'a, \'achara' },
      { text: 'Cite 3 livres révélés par Allah.', hint: 'Tawrât (Torah), Zaboûr (Psaumes), Injîl (Évangile), Coran' }
    ]
  },
  {
    key: 'mime', icon: '🎭', label: 'Mime', color: '#fb8c00',
    list: [
      { text: 'Mime un métier : ton équipe a 30 secondes pour deviner.' },
      { text: 'Mime un moment du Ramadan (le souhour, le ftour…) : ton équipe devine.' },
      { text: 'Mime un sport : ton équipe a 30 secondes pour deviner.' },
      { text: 'Mime une bonne action (aider à porter les courses, ranger…) : ton équipe devine.' }
    ]
  },
  {
    key: 'bonte', icon: '💛', label: 'Bonté', color: '#d81b60',
    list: [
      { text: 'Dis un compliment sincère à l\'autre équipe.' },
      { text: 'Dis une bonne action que tu vas faire cette semaine, in cha Allah.' },
      { text: 'Remercie une personne de la salle et dis-lui pourquoi.' },
      { text: 'Fais un grand sourire à l\'autre équipe : le sourire est une aumône !' },
      { text: 'Dis « Bârak Allâhou fîkoum » à l\'autre équipe pour la féliciter.' }
    ]
  }
];
