// pm2 processes for the VPS (started/reloaded by deploy/vps/deploy.sh).
// Secrets live in /www/wwwroot/spassmitdeutschbenin.com/shared/.env (never in git).
// Two Node 22 processes behind nginx (ports 3070 and 3072), restarted one after the other.
const fs = require("node:fs");
const { parseEnv } = require("node:util");

const envFile = "/www/wwwroot/spassmitdeutschbenin.com/shared/.env";
const secrets = fs.existsSync(envFile) ? parseEnv(fs.readFileSync(envFile, "utf8")) : {};

// HOSTNAME must be "localhost": with 127.0.0.1, Next.js takes the middleware rewrites for an external site and fails.
const app = (name, port) => ({
  name,
  cwd: "/www/wwwroot/spassmitdeutschbenin.com/current",
  script: "/www/wwwroot/spassmitdeutschbenin.com/current/server.js",
  interpreter: "/opt/node22/bin/node",
  exec_mode: "fork",
  max_memory_restart: "700M",
  kill_timeout: 8000,
  env: { ...secrets, NODE_ENV: "production", HOSTNAME: "localhost", NODE_OPTIONS: "--dns-result-order=ipv4first", PORT: String(port), INTERNAL_ORIGIN: `http://127.0.0.1:${port}` },
});

module.exports = { apps: [app("smd-a", 3070), app("smd-b", 3072)] };
