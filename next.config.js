/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['avatars.githubusercontent.com', 'github.com', 'images.unsplash.com', 'lh3.googleusercontent.com'],
  },
  // Disable static optimization to prevent cookie access during build
  experimental: {
    runtime: 'nodejs',
  },
  // Force all pages to be dynamic
  output: 'standalone',
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https:; media-src 'self' blob: data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co;"
          }
        ]
      }
    ]
  }
}

module.exports = nextConfig