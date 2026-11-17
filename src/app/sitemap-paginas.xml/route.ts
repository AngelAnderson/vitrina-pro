import { headers } from "next/headers";
import { supabase } from "@/lib/supabase";

// Mapa del sitio de las paginas de salud (17 nov 2026). Solo en pagina.registromedicopr.com
// y solo las que tienen chat_config.ficha.indexable === true. En cualquier otro host: 404.
// Se usa una ruta propia porque public/sitemap.xml ya existe (es el de draanamariaramirez.com).
export const dynamic = "force-dynamic";

const HOST = "pagina.registromedicopr.com";

export async function GET() {
  const host = ((await headers()).get("host") || "").toLowerCase();
  if (!host.startsWith(HOST)) return new Response("No encontrado", { status: 404 });

  const slugs: { slug: string; creado: string | null }[] = [];
  try {
    for (let desde = 0; desde < 5000; desde += 1000) {
      const { data, error } = await supabase
        .from("professionals")
        .select("slug,created_at,chat_config")
        .eq("is_active", true)
        .not("chat_config->ficha", "is", null)
        .order("slug", { ascending: true })
        .range(desde, desde + 999);
      if (error || !data) break;
      for (const r of data as { slug: string; created_at: string | null; chat_config: unknown }[]) {
        const f = (r.chat_config as { ficha?: { indexable?: unknown } } | null)?.ficha;
        if (f && typeof f === "object" && f.indexable === true && /^[a-z0-9][a-z0-9-]*$/.test(r.slug || "")) {
          slugs.push({ slug: r.slug, creado: r.created_at });
        }
      }
      if (data.length < 1000) break;
    }
  } catch {
    // falla cerrada: mapa vacio
  }

  const urls = slugs
    .map((s) => `  <url><loc>https://${HOST}/${s.slug}</loc>${s.creado ? `<lastmod>${s.creado.slice(0, 10)}</lastmod>` : ""}</url>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
