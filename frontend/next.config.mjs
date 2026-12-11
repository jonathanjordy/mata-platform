/** @type {import('next').NextConfig} */
const nextConfig = {
  // Stop `next dev` from generating AGENTS.md; CLAUDE.md is the only instructions file.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
