# DESIGN.md · vitrina-pro, páginas de salud (`src/components/PaginaSalud.tsx`)

Escrito el 16 nov 2026 a partir de la versión A que Angel escogió. Parte del sistema del Registro
(`MapaDeCaboRojo-v1.0/DESIGN.md`, sección Registro). La plantilla de negocio (`ciclica`, Dra. Ana) no usa esto todavía.

| Rol | Valor |
|---|---|
| Fondo de página | `#faf9f7` |
| Texto | `#0f172a`; secundario `#334155` y `#475569` |
| Líneas | `#e2e8f0`; borde de fichas `#cbd5e1` |
| Color de marca (`ficha.tinta`) | El de la oficina, tomado de su material. Tiene que dar 4.5:1 o más con blanco. Sin dato: `#134e4a` |
| Tinte claro (`ficha.hoja`) | El claro de esa marca. Sin dato: `#f0fdfa` |
| Franja de vista previa | fondo `#fef3c7`, texto `#451a03` (hex, no clases: el auditor no lee oklch) |
| Tipo | Fraunces 300 para el nombre y titulares de cierre, 600 para títulos de sección; Source Sans 3 para todo lo demás |
| Tamaños | nombre 40 px (60 en escritorio); títulos 28; cuerpo 17-18; nada bajo 16 |
| Botones | 56 px de alto, redondos, 19 px en negrita; el teléfono siempre es botón |
| Layout | 1 columna, `max-w-3xl`, 20 px de margen |

Orden de la página: franja · portada de la oficina entera (sin recortar) · foto redonda · nombre comercial · quién y pueblo ·
Llamar y Cómo llegar · frase de firma · servicios numerados 01-06 · menú propio · Antes de ir · planes · cierre · de dónde sale cada dato.

Reglas: cada dato sale de `professionals.chat_config.ficha` y cada sección dice su fuente. Nada inventado. Nunca "verificado" ni
"acepta tu plan". Sin material propio de la oficina (nombre comercial, servicios, foto o portada) no se hace página.
Las fotos de la oficina viven en `public/previa/<slug>/` y solo se usan en la vista previa hasta que ella las confirme.
Dominio: `pagina.registromedicopr.com/<nombre-corto>`; la raíz da 404.
