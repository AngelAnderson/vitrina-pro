import { supabase } from "@/lib/supabase";
import { tienePermisoPublico } from "@/lib/consentimiento";
import type { Professional, GalleryItem } from "@/lib/supabase";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ChatWidget from "@/components/ChatWidget";
import Gallery from "@/components/Gallery";
import CTAButton from "@/components/CTAButton";
import TrackPageView from "@/components/TrackPageView";
import PaginaSalud, { type FichaSalud, type OtroProfesional } from "@/components/PaginaSalud";

// Ficha de salud (16 nov 2026): datos que el mismo profesional puso en su reclamo
// del Registro Medico PR. Viven en chat_config.ficha para no cambiar la tabla.
// Con ficha, la pagina NO dice "en Cabo Rojo" (son de todo PR), no trae chat
// (nadie autorizo un asistente que conteste por un consultorio medico) y ensena
// horario, direccion y planes tal como la oficina los indico.
type Ficha = FichaSalud;

function leerFicha(pro: Professional): Ficha | null {
  const f = (pro.chat_config as unknown as { ficha?: Ficha } | null)?.ficha;
  return f && typeof f === "object" ? f : null;
}

// Otros profesionales con pagina (17 nov 2026). Solo los que ya son publicos (indexable o con
// permiso): una vista previa no se anuncia desde otra pagina. Falla cerrada: error = [].
async function getOtros(slugActual: string): Promise<OtroProfesional[]> {
  try {
    const { data, error } = await supabase
      .from("professionals")
      .select("slug,name,profession,chat_config")
      .eq("is_active", true)
      .neq("slug", slugActual)
      .not("chat_config->ficha", "is", null)
      .order("name", { ascending: true })
      .range(0, 199);
    if (error || !data) return [];
    const out: OtroProfesional[] = [];
    for (const r of data as Pick<Professional, "slug" | "name" | "profession" | "chat_config">[]) {
      const f = leerFicha(r as Professional);
      if (!f || !r.slug || r.slug === slugActual) continue;
      if (!(f.indexable === true || tienePermisoPublico(r.slug))) continue;
      out.push({
        slug: r.slug,
        nombre: f.nombre_comercial || r.name,
        detalle: [r.profession, f.pueblo].filter(Boolean).join(" · "),
      });
      if (out.length >= 6) break;
    }
    return out;
  } catch {
    return [];
  }
}

async function getProfessional(slug: string): Promise<Professional | null> {
  const { data } = await supabase
    .from("professionals")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();
  return data as Professional | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pro = await getProfessional(slug);
  if (!pro) return { title: "No encontrado" };
  // Sin permiso del dueno la pagina existe pero NO se indexa. 6 de las 7 filas de
  // `professionals` son plantillas de demostracion de personas reales que nunca
  // pidieron una pagina. Ver src/lib/consentimiento.ts.
  // 17 nov 2026: una pagina de salud tambien es publica con ficha.indexable === true
  // (el dueno dijo que si). Lo que no es de salud no cambia.
  const fichaRobots = leerFicha(pro);
  const robots = tienePermisoPublico(slug) || fichaRobots?.indexable === true
    ? undefined
    : { index: false, follow: false, nocache: true,
        googleBot: { index: false, follow: false } };

  const ficha = leerFicha(pro);
  const lugar = ficha ? ficha.pueblo || "Puerto Rico" : "Cabo Rojo";

  return {
    ...(robots ? { robots } : {}),
    title: `${ficha?.nombre_comercial || pro.name} - ${pro.profession} en ${lugar}`,
    description:
      pro.tagline ||
      `${pro.name}, ${pro.profession} en ${lugar}, Puerto Rico. Llama al ${pro.phone}.`,
    openGraph: {
      title: `${pro.name} - ${pro.profession}`,
      description: pro.tagline || `${pro.profession} en ${lugar}`,
      type: "website",
    },
  };
}

export default async function ProfessionalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pro = await getProfessional(slug);
  if (!pro) notFound();

  const accentColor = pro.accent_color || "#0d9488";
  const ficha = leerFicha(pro);

  if (ficha) {
    const otros = await getOtros(slug);
    return (
      <PaginaSalud
        id={pro.id}
        nombre={pro.name}
        telefono={pro.phone}
        ficha={ficha}
        sinPermiso={!(tienePermisoPublico(slug) || ficha.indexable === true)}
        otros={otros}
      />
    );
  }

  return (
    <main className="min-h-screen bg-white">
      <TrackPageView professionalId={pro.id} />

      {/* Hero */}
      <section
        className="px-6 py-16 text-center text-white"
        style={{ backgroundColor: accentColor }}
      >
        <h1 className="text-3xl font-bold sm:text-4xl">{pro.name}</h1>
        <p className="mt-2 text-lg opacity-90">{pro.profession}</p>
        {pro.tagline && (
          <p className="mx-auto mt-4 max-w-md text-base opacity-80">
            {pro.tagline}
          </p>
        )}
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <CTAButton
            type="call"
            phone={pro.phone}
            professionalId={pro.id}
            accentColor={accentColor}
          />
          {pro.whatsapp_url && (
            <CTAButton
              type="whatsapp"
              url={pro.whatsapp_url}
              professionalId={pro.id}
              accentColor={accentColor}
            />
          )}
        </div>
      </section>

      {/* Gallery */}
      {pro.gallery && pro.gallery.length > 0 && (
        <section className="px-6 py-12">
          <h2
            className="mb-8 text-center text-2xl font-bold"
            style={{ color: accentColor }}
          >
            Resultados
          </h2>
          <Gallery items={pro.gallery} />
        </section>
      )}

      {/* Services */}
      {pro.services && pro.services.length > 0 && (
        <section className="bg-gray-50 px-6 py-12">
          <h2
            className="mb-8 text-center text-2xl font-bold"
            style={{ color: accentColor }}
          >
            Servicios
          </h2>
          <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
            {pro.services.map((service, i) => (
              <div key={i} className="rounded-lg bg-white p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900">{service.name}</h3>
                <p className="mt-1 text-sm text-gray-600">
                  {service.description}
                </p>
                <p
                  className="mt-2 text-sm font-medium"
                  style={{ color: accentColor }}
                >
                  {service.price_range}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Bottom CTA */}
      <section className="px-6 py-12 text-center">
        <p className="mb-4 text-lg text-gray-700">
          Agenda tu cita hoy
        </p>
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <CTAButton
            type="call"
            phone={pro.phone}
            professionalId={pro.id}
            accentColor={accentColor}
          />
          {pro.whatsapp_url && (
            <CTAButton
              type="whatsapp"
              url={pro.whatsapp_url}
              professionalId={pro.id}
              accentColor={accentColor}
            />
          )}
        </div>
        <p className="mt-6 text-xs text-gray-400">
          Vitrina por{" "}
          <a href="https://caborojo.com" className="underline">
            CaboRojo.com
          </a>
        </p>
      </section>

      {/* Chat Widget */}
      <ChatWidget professional={pro} />
    </main>
  );
}
