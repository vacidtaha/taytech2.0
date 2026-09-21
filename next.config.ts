import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// HubSpot (izleme kodu + gömülü formlar) için izin verilen kaynaklar.
// Bölge alt alan adlarını (js-eu1.*, api-eu1.* vb.) kapsamak için joker kullanılır.
const HS_SCRIPT =
  "https://*.hs-scripts.com https://*.hs-analytics.net https://*.hscollectedforms.net " +
  "https://*.hsforms.net https://*.hsadspixel.net https://*.hsleadflows.net " +
  "https://*.hs-banner.com https://*.usemessages.com https://*.hubspot.com";
const HS_CONNECT =
  "https://*.hubspot.com https://*.hubapi.com https://*.hs-analytics.net " +
  "https://*.hscollectedforms.net https://*.hsforms.com https://*.hs-banner.com " +
  "https://*.hsadspixel.net";
const HS_IMG =
  "https://*.hsforms.com https://*.hubspot.com https://track.hubspot.com " +
  "https://*.hs-analytics.net https://*.hsadspixel.net";
const HS_FRAME =
  "https://*.hsforms.net https://*.hsforms.com https://app.hubspot.com https://app-eu1.hubspot.com";

// Content Security Policy — nonce kullanmadan (statik render korunur).
// Dev'de React 'unsafe-eval' ve HMR için ws: gerektirir.
const csp = [
  `default-src 'self'`,
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} ${HS_SCRIPT}`,
  `style-src 'self' 'unsafe-inline'`,
  `img-src 'self' data: blob: ${HS_IMG}`,
  `font-src 'self' data:`,
  `connect-src 'self' https://api.emailjs.com ${HS_CONNECT}${isDev ? " ws: http://localhost:*" : ""}`,
  `frame-src https://www.google.com ${HS_FRAME}`,
  `media-src 'self'`,
  `worker-src 'self' blob:`,
  `object-src 'none'`,
  `base-uri 'self'`,
  `form-action 'self'`,
  `frame-ancestors 'none'`,
  ...(isDev ? [] : [`upgrade-insecure-requests`]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  ...(isDev
    ? []
    : [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]),
];

const nextConfig: NextConfig = {
  // better-sqlite3 native bir modül; sunucu tarafında bundle'a girmemeli.
  serverExternalPackages: ["better-sqlite3"],
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      // Statik medya bir yıl önbelleğe alınır; tarayıcı tekrar indirmez.
      // DİKKAT: Bu dosyalardan birinin içeriği değişirse dosya ADI da
      // değiştirilmeli (örn. video-v2.mp4), yoksa ziyaretçiler eskisini görür.
      {
        source: "/:file*.(mp4|webm|webp|jpg|jpeg|png|avif|ico)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
