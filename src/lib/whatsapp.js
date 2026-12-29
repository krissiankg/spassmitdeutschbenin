// Seul numéro WhatsApp public, partagé par le bouton « Renseignements » et la page Contact.
const NUMBER = "22991937674";
const MESSAGE = "Bonjour Spass mit Deutsch, je voudrais plus de renseignements.";

export const WHATSAPP_URL = `https://wa.me/${NUMBER}?text=${encodeURIComponent(MESSAGE)}`;
