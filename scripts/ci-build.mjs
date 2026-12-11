// Cloudflare Workers Builds sets WORKERS_CI=1. Build right after install so
// `wrangler deploy` works without a build command in the dashboard.
import { execSync } from 'node:child_process';

if (process.env.WORKERS_CI === '1') {
  execSync('npm run build', { stdio: 'inherit' });
}
