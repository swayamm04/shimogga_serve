import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vishwaas — Verified Local Services & Business Directory",
    short_name: "Vishwaas",
    description:
      "Verified local business and essential services directory across Shivamogga, Bengaluru, Mysuru, and 12 Karnataka cities.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#044324",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
  };
}
