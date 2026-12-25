// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
async function GET() {
  // SVG for Open Graph image
  const svg = `
    <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#050510;stop-opacity:1" />
          <stop offset="50%" style="stop-color:#050510;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#050510;stop-opacity:1" />
        </linearGradient>
        <linearGradient id="purple-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style="stop-color:#9333EA;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#4F46E5;stop-opacity:1" />
        </linearGradient>
      </defs>
      
      <!-- Background -->
      <rect width="1200" height="630" fill="url(#grad)"/>
      
      <!-- Grid Pattern -->
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(147, 51, 234, 0.1)" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="1200" height="630" fill="url(#grid)"/>
      
      <!-- Logo -->
      <rect x="80" y="80" width="120" height="120" rx="24" fill="url(#purple-grad)"/>
      <text x="140" y="165" font-family="Arial, sans-serif" font-size="64" font-weight="bold" fill="white" text-anchor="middle">S</text>
      
      <!-- Company Name -->
      <text x="220" y="140" font-family="Arial, sans-serif" font-size="48" font-weight="bold" fill="white">SiteBuildUp</text>
      
      <!-- Tagline -->
      <text x="80" y="280" font-family="Arial, sans-serif" font-size="36" font-weight="600" fill="white">Digital Solutions &amp; Web Development</text>
      
      <!-- Features -->
      <text x="80" y="360" font-family="Arial, sans-serif" font-size="24" fill="rgba(255,255,255,0.8)">✓ Custom Websites &amp; Mobile Apps</text>
      <text x="80" y="410" font-family="Arial, sans-serif" font-size="24" fill="rgba(255,255,255,0.8)">✓ AI Automation &amp; Integration</text>
      <text x="80" y="460" font-family="Arial, sans-serif" font-size="24" fill="rgba(255,255,255,0.8)">✓ SEO &amp; Digital Marketing</text>
      
      <!-- CTA -->
      <rect x="80" y="510" width="340" height="60" rx="12" fill="url(#purple-grad)"/>
      <text x="250" y="550" font-family="Arial, sans-serif" font-size="28" font-weight="bold" fill="white" text-anchor="middle">Get Free Consultation →</text>
    </svg>
  `;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
