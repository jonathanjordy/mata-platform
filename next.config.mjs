/** @type {import('next').NextConfig} */
const nextConfig = {
  // Stop `next dev` from generating AGENTS.md; CLAUDE.md is the only instructions file.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // Bulk upload sends an Excel file of up to 4 MB (MAX_FILE_SIZE in the Business Metadata module) to a server action.
    serverActions: { bodySizeLimit: '4.5mb' },
  },
  // Loaded from node_modules rather than bundled: it asks for optional packages that aren't installed.
  serverExternalPackages: ['exceljs'],
  // `next build` also writes .next/standalone: a small server with only the files the app uses, for the Docker image
  // (deployment/Dockerfile). `npm run dev` and `npm start` are unchanged.
  output: 'standalone',
};

export default nextConfig;
