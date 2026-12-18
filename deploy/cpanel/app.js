// Point d'entrée pour le cPanel (Application Node.js / Passenger).
// HOSTNAME est souvent défini par le serveur (nom de la machine) : on le
// neutralise pour que Next.js écoute sur toutes les interfaces.
process.env.HOSTNAME = "0.0.0.0";
process.env.NODE_ENV = "production";
require("./server.js");
