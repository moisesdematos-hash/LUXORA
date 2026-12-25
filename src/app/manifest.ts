import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LUXORA HOSPITALITY AI",
    short_name: "LUXORA AI",
    description:
      "Estúdio inteligente de design de interiores para hotéis de 5 estrelas.",
    start_url: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#F6F3ED",
    theme_color: "#171717",
    lang: "pt",
    categories: ["business", "design", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
