// Contenu du site vitrine (repris de www.spassmitdeutschbenin.com).
// Modifier ici pour mettre à jour les textes, prix, adresses et contacts.


// Photos du site WordPress, à la même place, copiées dans public/site-images
// (servies depuis /site-images, sans dépendre de l'ancien site).
const wp = (p) => `/site-images/${p}`;
const demo = (p) => `/site-images/demo/${p}`;

export const IMG = {
  logo: wp("2024/09/logo.png"),
  footerBadge: wp("2024/01/comq.png"),
  home: {
    programTiles: [demo("EDUBIN0004.png"), demo("EDUBIN0007.png"), demo("EDUBIN0006.png"), demo("EDUBIN0005.png"), wp("2024/01/EDUBIN0003-150x150.png")],
    services: wp("2024/09/IMG-20230112-WA0066.jpg"),
    servicesSecondary: wp("2024/09/IMG-20231211-WA0163-768x576.jpg"),
    servicesIcons: [wp("2024/01/EDUBIN0053.png"), demo("EDUBIN0054.png")],
    certifications: wp("2024/09/IMG-20230112-WA0066-768x576.jpg"),
    trainers: wp("2024/09/IMG-20240824-WA0115.jpg"),
    gallery: ["EDUBIN0023.png", "EDUBIN0024.png", "EDUBIN0025.png", "EDUBIN0026.png", "EDUBIN0027.png", "EDUBIN0028.png"].map(demo),
  },
  about: {
    banner: [wp("2024/09/IMG-20231211-WA0088.jpg"), wp("2024/09/IMG-20231211-WA0165.jpg"), wp("2024/09/IMG-20240824-WA0115.jpg")],
    bannerShapes: [wp("2024/04/EDUBIN0339.png"), wp("2024/04/EDUBIN0338.png"), wp("2024/04/EDUBIN0337.png")],
    whoWeAre: wp("2024/04/EDUBIN0343.png"),
    stats: [wp("2024/04/EDUBIN0343.png"), wp("2024/04/EDUBIN0344.png"), wp("2024/04/EDUBIN0345.png"), wp("2024/04/EDUBIN0346.png")],
    cta: wp("2024/04/EDUBIN0348.png"),
    mission: [wp("2024/04/EDUBIN0347.png"), wp("2024/04/EDUBIN0349.png")],
    values: [wp("2024/04/EDUBIN0337.png"), wp("2024/04/BDUBIN0012.png"), wp("2024/04/EDUBIN0343.png"), wp("2024/04/BDUBIN0013.png")],
  },
  formations: {
    banner: [wp("2024/09/HALLO.png"), wp("2024/01/EDUBIN0221.png"), wp("2024/01/EDUBIN0224.png"), wp("2024/09/IMG-20211004-WA0029-768x576.jpg")],
    why: [wp("2024/01/EDUBIN0234.png"), wp("2024/01/EDUBIN0235.png"), wp("2024/01/EDUBIN0236.png")],
  },
};

// Chiffres affichés sur la page « À propos de nous » du site WordPress.
export const STATS = [
  { value: "300+", label: "Étudiants inscrits" },
  { value: "2.4k+", label: "Classes" },
  { value: "3M", label: "Cours en direct" },
  { value: "7.5M", label: "Total des catégories" },
];

// Témoignages du site WordPress (texte reconstitué à partir de la page, à relire).
export const TESTIMONIALS = [
  {
    name: "Mark Alen",
    role: "Étudiant niveau B2",
    photo: wp("2024/01/EDUBIN0199-150x150.jpeg"),
    quote: "J'ai commencé au niveau A1 et je suis aujourd'hui en B2. Les enseignants sont vraiment passionnés et très pédagogues. Je recommande Spass Mit Deutsch Bénin à tous ceux qui veulent apprendre l'allemand dans une ambiance conviviale.",
  },
  {
    name: "Jérôme D.",
    role: "Étudiant niveau A2",
    photo: wp("2024/01/EDUBIN0015-150x150.jpg"),
    quote: "Les cours sont bien structurés et les enseignants expliquent chaque détail. J'ai particulièrement apprécié les activités de groupe et les jeux de rôle : ils m'ont permis de pratiquer l'allemand concrètement et de prendre confiance en moi.",
  },
  {
    name: "John Dowson",
    role: "Préparation au Goethe-Zertifikat",
    photo: wp("2024/01/EDUBIN0022-150x150.jpg"),
    quote: "La préparation à l'examen a été très enrichissante. Le soutien personnalisé que j'ai reçu m'a permis de réussir l'examen avec une très bonne note, et les cours intensifs m'ont beaucoup aidé.",
  },
];

export const CONTACT = {
  // Numéro d'appel du secrétariat (WhatsApp non confirmé : ne pas en faire un lien wa.me).
  secretariat: "+229 01 20 22 37 83",
  phones: ["+229 96 64 19 61", "+229 96 81 94 92", "+229 95 28 93 61", "+229 67 63 13 24"],
  email: "necsima@yahoo.fr",
  facebook: "https://www.facebook.com/mitdeutsch95",
  hours: "Du lundi au vendredi",
};

export const LEVELS = [
  { code: "A1", name: "Débutant", units: 160, months: 2, price: 115000, text: "Les bases : se présenter, parler de son quotidien, comprendre des phrases simples." },
  { code: "A2", name: "Élémentaire", units: 240, months: 2, price: 125000, text: "Échanger sur des sujets familiers, écrire de courts messages, gagner en aisance." },
  { code: "B1", name: "Intermédiaire", units: 240, months: 2, price: 135000, text: "Le niveau demandé pour la plupart des projets en Allemagne : Ausbildung, travail, regroupement." },
  { code: "B2", name: "Intermédiaire avancé", units: 288, months: 3, price: 150000, text: "Argumenter, comprendre des textes complexes et préparer des études supérieures." },
  { code: "C1", name: "Avancé", units: 288, months: 3, price: 250000, text: "S'exprimer avec précision dans un cadre universitaire ou professionnel." },
];

/** Cours d'allemand en ligne (en plus du présentiel). Prix propres à l'en ligne. */
export const ONLINE = {
  start: "15 janvier 2027",
  startISO: "2027-01-15",
  startShort: "15 janvier",
  levels: [
    { code: "A1", price: 115000 },
    { code: "A2", price: 135000 },
    { code: "B1", price: 135000 },
    { code: "B2", price: 150000 },
  ],
  notice:
    "Pour plus de renseignements sur le déroulement des cours en ligne (plateforme utilisée, horaires, groupes, accès aux supports), veuillez vous rapprocher du secrétariat de l'établissement.",
};

export const RHYTHM = "1 unité = 45 minutes · 4 unités par jour · 5 jours par semaine";

export const PACKS = [
  {
    key: "PACK_A1_B1",
    name: "Pack A1 → B1",
    price: 250000,
    highlight: "6 mois de formation",
    items: ["Cours A1, A2 et B1", "Documentation incluse", "Payable en 2 tranches sur 2 mois"],
  },
  {
    key: "PACK_A1_B2",
    name: "Pack A1 → B2",
    price: 295000,
    highlight: "9 mois de formation",
    items: ["Cours A1, A2, B1 et B2", "Supports de cours inclus", "Frais d'examen non compris"],
  },
];

export const EXAMS = ["ÖSD", "TELC", "Goethe-Zertifikat", "ECL"];

export const PROGRAMS = [
  { title: "Nos programmes", text: "Des parcours complets pour apprendre l'allemand à votre rythme." },
  { title: "Cours intensifs A1 à C1", text: "Des cours intensifs pour tous les niveaux, du débutant à l'avancé." },
  { title: "Tests internationaux", text: "Préparation aux certifications ÖSD, TELC, Goethe et ECL." },
  { title: "Études et carrière", text: "Des conseils pour préparer vos études, votre formation ou votre carrière en Allemagne, en Suisse ou en Autriche." },
  { title: "Supports modernes", text: "Des supports pédagogiques modernes et multimédias." },
];

export const SERVICES = [
  { title: "Cours intensifs d'allemand", text: "Des cours intensifs du niveau A1 au niveau C1, en petits groupes." },
  { title: "Préparation aux tests internationaux", text: "Entraînement ciblé aux examens ÖSD, Goethe et TELC." },
  { title: "Admission dans les universités allemandes", text: "Un accompagnement pour vos candidatures dans les universités en Allemagne." },
  { title: "Supports multimédias", text: "Jeux de rôle, camps de langue et correspondance avec des germanophones." },
];

export const ADVANTAGES = [
  { icon: "Heart", title: "Enseignants passionnés", text: "Nos enseignants sont des spécialistes de l'allemand, passionnés par leur métier et engagés dans la réussite de chacun." },
  { icon: "Lightbulb", title: "Approche pédagogique innovante", text: "Des méthodes interactives avec des outils audiovisuels, des jeux de rôle et des simulations." },
  { icon: "BadgeCheck", title: "Certifications reconnues", text: "Une préparation aux examens ÖSD, TELC, Goethe et ECL, reconnus en Allemagne et en Europe." },
  { icon: "MapPin", title: "Flexibilité", text: "Inscrivez-vous à tout moment. Nous sommes présents à Calavi, Cotonou, Parakou, Bohicon, Porto-Novo et Natitingou." },
];

export const LOCATIONS = [
  { city: "Cotonou", address: "LINGUIA Institut, près du Carrefour Toyota" },
  { city: "Cotonou", address: "1er étage, au-dessus de la Pharmacie Okpe Olouwa, direction Canal Olympiades" },
  { city: "Abomey-Calavi", address: "4ᵉ von après le Collège Bakhita, direction Parana" },
  { city: "Parakou", address: "Près de l'Université, quartier Sinagourou" },
  { city: "Bohicon", address: "4ᵉ von à droite après le carrefour Zakpo" },
  { city: "Porto-Novo", address: "1ʳᵉ von à droite en quittant le Carrefour Y" },
  { city: "Natitingou", address: "Près du CEG 1" },
];

export const MISSIONS = [
  { title: "Former", text: "Offrir une formation de qualité en langue allemande, avec une approche innovante et interactive." },
  { title: "Certifier", text: "Préparer nos étudiants aux certifications internationales, pour leur ouvrir les portes des études et des carrières en Allemagne." },
  { title: "Faire vivre la culture", text: "Favoriser l'immersion culturelle à travers des événements linguistiques et culturels." },
];

export const VALUES = [
  { title: "Innovation pédagogique", text: "Des méthodes modernes qui gardent les apprenants motivés et les aident à retenir durablement." },
  { title: "Accessibilité", text: "L'allemand doit être ouvert à tous : nos cours sont proposés dans plusieurs villes du Bénin." },
  { title: "Passion pour l'enseignement", text: "Nos formateurs s'engagent pour la réussite de chaque apprenant et adaptent leur approche." },
  { title: "Rigueur académique", text: "Des cours conformes aux standards internationaux pour réussir les certifications." },
];

export const WHY_US = [
  { title: "Formateurs qualifiés", text: "Tous nos enseignants sont expérimentés dans l'enseignement de l'allemand, et certains sont de langue maternelle allemande." },
  { title: "Accompagnement personnalisé", text: "Chaque étudiant bénéficie d'un suivi personnel pour progresser de façon optimale." },
  { title: "Immersion culturelle", text: "En plus des cours, nous organisons des événements culturels pour plonger dans la culture allemande." },
];

export const formatFcfa = (n) => `${new Intl.NumberFormat("fr-FR").format(n).replace(/[\u202f\u00a0]/g, " ")} FCFA`;

/** Annonce des cours en ligne visible jusqu'au jour de la rentrée inclus. */
export function isOnlineLaunchUpcoming(now = new Date()) {
  const nextDay = new Date(`${ONLINE.startISO}T00:00:00+01:00`);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  return now < nextDay;
}

/** Vœux du Nouvel An sur l'accueil : affichés jusqu'au 15 janvier 2027 inclus, puis retirés seuls. */
export const isNewYearSeason = (now = new Date()) => now < new Date("2027-01-16T00:00:00+01:00");
