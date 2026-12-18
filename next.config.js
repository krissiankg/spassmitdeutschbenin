/** @type {import('next').NextConfig} */

const nextConfig = {
  // Hébergement cPanel (Node.js) : paquet autonome sans node_modules complet.
  ...(process.env.STANDALONE === '1' ? { output: 'standalone' } : {}),
  async redirects() {
    return [
      { source: "/register", destination: "/inscription", permanent: false },
      { source: "/register/simple", destination: "/inscription/cours", permanent: false },
      { source: "/register/osd", destination: "/inscription/osd", permanent: false },
    ];
  },
  async rewrites() {
    return {
      // Photos du site vitrine : elles sont toutes dans public/site-images
      // (copiées depuis l'ancien WordPress). Seules les images de démonstration
      // du thème restent lues sur le site de l'éditeur.
      fallback: [
        { source: "/site-images/demo/:file", destination: "https://thepixelcurve.com/edubin/lp/wp-content/uploads/sites/2/2024/01/:file" },
      ],
    };
  },
};

module.exports = nextConfig;
