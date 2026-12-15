/** @type {import('next').NextConfig} */
const nextConfig = {
  // Stop `next dev` from generating AGENTS.md; CLAUDE.md is the only instructions file.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // `next build` also writes .next/standalone: a small server with only the files the app uses, for the Docker image
  // (deployment/Dockerfile). `npm run dev` and `npm start` are unchanged.
  output: 'standalone',
};

export default nextConfig;
