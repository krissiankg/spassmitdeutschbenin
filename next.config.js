/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: "/register", destination: "/inscription", permanent: false },
      { source: "/register/simple", destination: "/inscription/simple", permanent: false },
      { source: "/register/osd", destination: "/inscription/osd", permanent: false },
    ];
  },
};

module.exports = nextConfig;
