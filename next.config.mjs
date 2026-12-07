const staticExport = process.env.ENUNPUNTO_CLOUDFLARE_EXPORT === '1';

/** @type {import('next').NextConfig} */
const nextConfig = staticExport ? {
  output: 'export',
  // The existing commercial renderer writes its route handlers as HTML after Next exports its pages.
  pageExtensions: ['tsx'],
  images: { unoptimized: true }
} : {
  async redirects() {
    return [
      { source: "/es", destination: "/", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
