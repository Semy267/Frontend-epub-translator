import { configs } from "@/lib/config";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = configs.DOMAIN || process.env.NEXT_PUBLIC_APP_URL;
  return origin ? [{ url: origin, priority: 1 }] : [];
}
