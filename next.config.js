/** @type {import('next').NextConfig} */
const WP_ORIGIN = process.env.WP_ORIGIN || "https://www.spassmitdeutschbenin.com";

const nextConfig = {
  async redirects() {
    return [
      { source: "/register", destination: "/inscription", permanent: false },
      { source: "/register/simple", destination: "/inscription/simple", permanent: false },
      { source: "/register/osd", destination: "/inscription/osd", permanent: false },
    ];
  },
  async rewrites() {
    return {
      // Photos du site vitrine : un fichier présent dans public/site-images est servi
      // en priorité ; sinon on le récupère sur l'ancien site WordPress.
      fallback: [
        { source: "/site-images/demo/:file", destination: "https://thepixelcurve.com/edubin/lp/wp-content/uploads/sites/2/2024/01/:file" },
        { source: "/site-images/:path*", destination: `${WP_ORIGIN}/wp-content/uploads/:path*` },
      ],
    };
  },
};

module.exports = nextConfig;
