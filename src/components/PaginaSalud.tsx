/* eslint-disable @next/next/no-img-element */
import { Fraunces, Source_Sans_3 } from "next/font/google";
import TrackPageView from "@/components/TrackPageView";

// Pagina de salud hecha con el material que la misma oficina publico (16 nov 2026).
// Sistema: DESIGN.md de este repo. Cada dato sale de `ficha` y cada seccion dice su fuente.
// Nada aqui dice "verificado" ni "acepta tu plan".

const display = Fraunces({ subsets: ["latin"], weight: ["300", "400", "600"], variable: "--f-display" });
const cuerpo = Source_Sans_3({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--f-cuerpo" });

export type FichaSalud = {
  pueblo?: string;
  direccion?: string;
  horario?: string;
  horario_dias?: { dia: string; horas: string }[];
  planes?: string[];
  pacientes_nuevos?: boolean;
  video?: boolean;
  registro_url?: string;
  indicado_el?: string;
  // Lo que la oficina publico por su cuenta
  nombre_comercial?: string;
  quien?: string;
  lema?: string;
  servicios?: { titulo: string; detalle?: string }[];
  servicios_fuente?: string;
  menu?: { titulo: string; nota?: string; items: string[]; fuente?: string };
  foto?: string;
  foto_alt?: string;
  portada?: string;
  firma?: string;
  tinta?: string; // color oscuro de la marca
  hoja?: string; // tinte claro de la marca
  fuentes?: { que: string; de: string; url?: string }[];
  // Enlace con el directorio (17 nov 2026). Todos opcionales: si faltan, no se pinta nada.
  npi?: string;
  registro_slug?: string; // slug de la ficha en registromedicopr.com/especialista/<slug>
  indexable?: boolean; // true solo cuando el dueno dijo que si
};

export type OtroProfesional = { slug: string; nombre: string; detalle: string };

type Props = {
  id: string;
  nombre: string;
  telefono: string;
  ficha: FichaSalud;
  sinPermiso: boolean;
  otros?: OtroProfesional[];
};

function soloDigitos(t: string) {
  return t.replace(/\D/g, "");
}

function Icono({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
const TEL = "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2z";
const PIN = "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z M12 10m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0";

const SLUG_OK = /^[a-z0-9][a-z0-9-]*$/;

export default function PaginaSalud({ id, nombre, telefono, ficha, sinPermiso, otros }: Props) {
  const tinta = ficha.tinta || "#134e4a";
  const hoja = ficha.hoja || "#f0fdfa";
  const marca = ficha.nombre_comercial || nombre;
  const tel = soloDigitos(telefono);
  const mapa = ficha.direccion
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${marca}, ${ficha.direccion}, Puerto Rico`)}`
    : null;

  const slugRegistro =
    typeof ficha.registro_slug === "string" && SLUG_OK.test(ficha.registro_slug) ? ficha.registro_slug : null;
  const enlacesRegistro: { href: string; texto: string }[] = [];
  if (slugRegistro) {
    enlacesRegistro.push({
      href: `https://registromedicopr.com/especialista/${slugRegistro}`,
      texto: "Su ficha en el Registro",
    });
  }
  const otrosVisibles = Array.isArray(otros) ? otros.slice(0, 6) : [];

  const botonLlamar = (
    <a
      href={`tel:${tel}`}
      className="flex min-h-14 w-full items-center justify-center gap-3 rounded-full px-6 text-[19px] font-bold sm:w-auto"
      style={{ backgroundColor: tinta, color: "#ffffff" }}
    >
      <Icono d={TEL} />
      Llamar al {telefono}
    </a>
  );

  const botonMapa = mapa ? (
      <a
        href={mapa}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-14 w-full items-center justify-center gap-3 rounded-full border-2 px-6 text-[19px] font-bold sm:w-auto"
        style={{ borderColor: tinta, color: tinta }}
      >
        <Icono d={PIN} />
        Cómo llegar
      </a>
    ) : null;

  return (
    <main
      className={`${display.variable} ${cuerpo.variable} min-h-screen bg-[#faf9f7] text-[17px] leading-relaxed text-[#0f172a]`}
      style={{ fontFamily: "var(--f-cuerpo), system-ui, sans-serif" }}
    >
      <TrackPageView professionalId={id} />

      {sinPermiso && (
        <p className="px-5 py-3 text-center text-base" style={{ backgroundColor: "#fef3c7", color: "#451a03" }}>
          Vista previa. Solo la ve quien tiene este enlace. No sale en Google. Usted corrige lo que quiera antes de publicarla.
        </p>
      )}

      {/* ENCABEZADO */}
      <header>
        {ficha.portada && (
          <div className="w-full" style={{ backgroundColor: hoja }}>
            <img src={ficha.portada} alt="" width={1600} height={902} className="mx-auto block h-auto w-full max-w-5xl" />
          </div>
        )}
        <div className="mx-auto max-w-3xl px-5">
          {ficha.foto && (
            <img
              src={ficha.foto}
              alt={ficha.foto_alt || marca}
              className={`h-32 w-32 rounded-full border-4 border-[#faf9f7] object-cover shadow-md sm:h-40 sm:w-40 ${ficha.portada ? "-mt-10 sm:-mt-16" : "mt-8"}`}
            />
          )}
          <h1
            className="mt-4 text-[40px] font-light leading-[1.05] sm:text-[60px]"
            style={{ fontFamily: "var(--f-display), Georgia, serif", color: tinta }}
          >
            {marca}
          </h1>
          <p className="mt-2 text-[19px] font-semibold text-[#0f172a]">
            {[ficha.quien, ficha.pueblo].filter(Boolean).join(" · ")}
          </p>
          {ficha.lema && <p className="mt-3 max-w-2xl text-[18px] text-[#334155]">{ficha.lema}</p>}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {botonLlamar}
            {botonMapa}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-5">
        {/* FIRMA */}
        {ficha.firma && (
          <p
            className="mt-10 border-l-4 pl-4 text-[26px] font-normal leading-snug sm:text-[32px]"
            style={{ fontFamily: "var(--f-display), Georgia, serif", borderColor: tinta, color: tinta }}
          >
            {ficha.firma}
          </p>
        )}

        {/* SERVICIOS */}
        {ficha.servicios && ficha.servicios.length > 0 && (
          <section className="mt-12">
            <h2 className="text-[28px] font-semibold" style={{ fontFamily: "var(--f-display), Georgia, serif" }}>
              Qué se atiende aquí
            </h2>
            <ol className="mt-4 divide-y divide-[#e2e8f0] border-y border-[#e2e8f0]">
              {ficha.servicios.map((s, i) => (
                <li key={i} className="flex gap-5 py-4">
                  <span
                    className="w-12 shrink-0 text-[34px] font-light leading-none"
                    style={{ fontFamily: "var(--f-display), Georgia, serif", color: tinta }}
                    aria-hidden="true"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block text-[20px] font-bold">{s.titulo}</span>
                    {s.detalle && <span className="block text-[17px] text-[#334155]">{s.detalle}</span>}
                  </span>
                </li>
              ))}
            </ol>
            {ficha.servicios_fuente && <p className="mt-3 text-base text-[#475569]">{ficha.servicios_fuente}</p>}
          </section>
        )}

        {/* MENU PROPIO (ej. sueros) */}
        {ficha.menu && ficha.menu.items.length > 0 && (
          <section className="mt-12 rounded-3xl p-6 sm:p-8" style={{ backgroundColor: hoja }}>
            <h2 className="text-[26px] font-semibold" style={{ fontFamily: "var(--f-display), Georgia, serif", color: tinta }}>
              {ficha.menu.titulo}
            </h2>
            {ficha.menu.nota && <p className="mt-2 text-[18px]">{ficha.menu.nota}</p>}
            <ul className="mt-4 flex flex-wrap gap-2">
              {ficha.menu.items.map((m, i) => (
                <li key={i} className="rounded-full bg-white px-4 py-2 text-[17px] font-semibold" style={{ color: tinta }}>
                  {m}
                </li>
              ))}
            </ul>
            {ficha.menu.fuente && <p className="mt-4 text-base text-[#475569]">{ficha.menu.fuente}</p>}
          </section>
        )}

        {/* LO PRACTICO */}
        <section className="mt-12">
          <h2 className="text-[28px] font-semibold" style={{ fontFamily: "var(--f-display), Georgia, serif" }}>
            Antes de ir
          </h2>
          <dl className="mt-4 divide-y divide-[#e2e8f0] border-y border-[#e2e8f0]">
            {typeof ficha.pacientes_nuevos === "boolean" && (
              <div className="flex items-baseline justify-between gap-4 py-4">
                <dt className="text-[17px] text-[#475569]">Pacientes nuevos</dt>
                <dd className="text-right text-[20px] font-bold" style={{ color: tinta }}>
                  {ficha.pacientes_nuevos ? "Sí acepta" : "Por ahora no"}
                </dd>
              </div>
            )}
            {ficha.video && (
              <div className="flex items-baseline justify-between gap-4 py-4">
                <dt className="text-[17px] text-[#475569]">Citas por video</dt>
                <dd className="text-right text-[20px] font-bold">Sí atiende por video</dd>
              </div>
            )}
            {ficha.horario_dias && ficha.horario_dias.length > 0
              ? ficha.horario_dias.map((h, i) => (
                  <div key={i} className="flex items-baseline justify-between gap-4 py-4">
                    <dt className="text-[17px] text-[#475569]">{h.dia}</dt>
                    <dd className="text-right text-[20px] font-bold">{h.horas}</dd>
                  </div>
                ))
              : ficha.horario && (
                  <div className="flex items-baseline justify-between gap-4 py-4">
                    <dt className="text-[17px] text-[#475569]">Horario</dt>
                    <dd className="text-right text-[20px] font-bold">{ficha.horario}</dd>
                  </div>
                )}
            {ficha.direccion && (
              <div className="flex items-baseline justify-between gap-4 py-4">
                <dt className="text-[17px] text-[#475569]">Dirección</dt>
                <dd className="text-right text-[19px] font-bold">{ficha.direccion}</dd>
              </div>
            )}
          </dl>
        </section>

        {/* PLANES */}
        {ficha.planes && ficha.planes.length > 0 && (
          <section className="mt-12">
            <h2 className="text-[28px] font-semibold" style={{ fontFamily: "var(--f-display), Georgia, serif" }}>
              Planes que la oficina indicó
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {ficha.planes.map((p, i) => (
                <li key={i} className="rounded-full border border-[#cbd5e1] bg-white px-4 py-2 text-[17px] font-semibold">
                  {p}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[17px] text-[#334155]">Antes de ir, llama y confirma tu plan con la oficina.</p>
          </section>
        )}

        {/* CIERRE */}
        <section className="mt-14 rounded-3xl p-7 text-center text-white sm:p-10" style={{ backgroundColor: tinta }}>
          <p className="text-[28px] font-light leading-tight sm:text-[34px]" style={{ fontFamily: "var(--f-display), Georgia, serif" }}>
            Para una cita, llama a la oficina
          </p>
          <a
            href={`tel:${tel}`}
            className="mx-auto mt-6 flex min-h-14 max-w-sm items-center justify-center gap-3 rounded-full bg-white px-6 text-[19px] font-bold"
            style={{ color: tinta }}
          >
            <Icono d={TEL} />
            Llamar al {telefono}
          </a>
        </section>

        {/* EN EL REGISTRO Y OTROS CON PAGINA */}
        {enlacesRegistro.length > 0 && (
          <section className="mt-12">
            <h2 className="text-[28px] font-semibold" style={{ fontFamily: "var(--f-display), Georgia, serif" }}>
              En el Registro Médico de Puerto Rico
            </h2>
            <ul className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {enlacesRegistro.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="flex min-h-12 items-center rounded-full border-2 px-5 text-[17px] font-bold"
                    style={{ borderColor: tinta, color: tinta }}
                  >
                    {l.texto}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {otrosVisibles.length > 0 && (
          <section className="mt-12">
            <h2 className="text-[28px] font-semibold" style={{ fontFamily: "var(--f-display), Georgia, serif" }}>
              Otros profesionales con página
            </h2>
            <ul className="mt-4 divide-y divide-[#e2e8f0] border-y border-[#e2e8f0]">
              {otrosVisibles.map((o) => (
                <li key={o.slug}>
                  <a href={`/${o.slug}`} className="flex min-h-12 flex-col justify-center py-3">
                    <span className="text-[20px] font-bold" style={{ color: tinta }}>{o.nombre}</span>
                    {o.detalle && <span className="text-[17px] text-[#334155]">{o.detalle}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* DE DONDE SALE CADA COSA */}
        <footer className="mt-10 pb-16 text-base text-[#475569]">
          <p className="font-semibold text-[#0f172a]">De dónde sale cada dato</p>
          <ul className="mt-2 space-y-1">
            {ficha.indicado_el && <li>Pacientes nuevos, planes y teléfono: lo que la oficina indicó el {ficha.indicado_el}.</li>}
            {(ficha.fuentes || []).map((f, i) => (
              <li key={i}>
                {f.que}:{" "}
                {f.url ? (
                  <a href={f.url} className="underline" target="_blank" rel="noopener noreferrer">
                    {f.de}
                  </a>
                ) : (
                  f.de
                )}
                .
              </li>
            ))}
            {ficha.registro_url && (
              <li>
                <a href={ficha.registro_url} className="underline">
                  Ver la ficha en el Registro Médico PR
                </a>
              </li>
            )}
          </ul>
        </footer>
      </div>
    </main>
  );
}
