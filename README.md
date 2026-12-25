<p align="center">
  <a href="https://albertolara.dev">
    <picture>
      <source media="(max-width: 900px)" srcset="https://raw.githubusercontent.com/albertogxrcia/albertogxrcia/main/assets/movil/portada.svg">
      <img src="assets/portada.svg" width="100%" alt="Alberto García Lara, ingeniero de software en Granada. Hago software que usan negocios cada día.">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://albertolara.dev"><b>albertolara.dev</b></a>
  ·
  <a href="https://www.linkedin.com/in/alberto-garc%C3%ADa-lara-32b753253">LinkedIn</a>
  ·
  <a href="mailto:albertogrlara@gmail.com">albertogrlara@gmail.com</a>
  ·
  <a href="https://albertolara.dev/cv-alberto-garcia-lara.pdf">CV en PDF</a>
</p>

Soy ingeniero de software en NTT DATA y Lead Product Engineer en Autonomea. Diseño, programo y mantengo productos con IA,
de hablar con el cliente a cuidar el servidor. El código de estos tres proyectos es privado, pero en
[mi web](https://albertolara.dev) se ven por dentro: los tres con capturas y dos también con vídeo.

## Proyectos

<p>
<a href="https://albertolara.dev/sofia-care">
  <picture>
    <source media="(max-width: 900px)" srcset="https://raw.githubusercontent.com/albertogxrcia/albertogxrcia/main/assets/movil/crm-medico.svg">
    <img src="assets/crm-medico.svg" width="100%" alt="CRM médico. Un hospital privado de Santa Fe, Argentina, llevaba las citas con una libreta y un Excel. Hoy todo el equipo trabaja con este programa: 8.618 citas en la agenda desde julio de 2026.">
  </picture>
</a>
</p>

Agenda, pacientes, precios de cada seguro y caja del día en el mismo sitio. Durante 62 días un asistente de WhatsApp dio,
cambió y canceló citas en esa agenda: 843, una de cada cinco del hospital, y atendió a más de 2.300 personas.

Mi primera versión del asistente tenía tres agentes de IA que decían «le paso con una persona» sin haber avisado a nadie. Los
quité. Desde entonces la IA entiende el mensaje y escribe la respuesta, y todo lo que no puede fallar lo decide el código.
Que dos pacientes no se queden con el mismo hueco lo impide la base de datos, y cada regla de negocio tiene su prueba en SQL.

<p>
<picture>
  <source media="(max-width: 900px)" srcset="https://raw.githubusercontent.com/albertogxrcia/albertogxrcia/main/assets/movil/por-dentro.svg">
  <img src="assets/por-dentro.svg" width="100%" alt="Lo que pasa por dentro. WhatsApp: entra el mensaje. IA: entiende qué pide. Código: aplica las reglas. Agenda: guarda el turno.">
</picture>
</p>

Next.js, React, TypeScript, PostgreSQL con RLS, Supabase, WhatsApp Cloud API, Gemini, Redis ·
[Leer el caso entero](https://albertolara.dev/sofia-care)

<br>

<p>
<a href="https://albertolara.dev/panel">
  <picture>
    <source media="(max-width: 900px)" srcset="https://raw.githubusercontent.com/albertogxrcia/albertogxrcia/main/assets/movil/crm-ia.svg">
    <img src="assets/crm-ia.svg" width="100%" alt="CRM con IA para formadores online. Quien vende cursos por llamada tiene los datos en cinco sitios. Aquí ve en uno solo qué anuncio le trae ventas, quién las cierra y qué falta por cobrar. 20 personas con acceso, en dos equipos de venta.">
  </picture>
</a>
</p>

Lo han usado los equipos de Carlotta Sabina y Mario Harriero. Junta GoHighLevel, Meta Ads, Stripe y las llamadas grabadas, y
cada noche comprueba que una misma cifra sale igual en todas las pantallas. Le puse un servidor MCP con OAuth para que cada
cliente pregunte por sus cifras a su Claude o a su ChatGPT, que solo ven lo que puede ver esa persona.

En noviembre lo pasé a un servidor propio: 1,4 millones de filas y 12 minutos de parada. La integración continua levanta
todas las migraciones en limpio y las prueba contra un doble de la API de GoHighLevel.

React, Vite, PostgreSQL con RLS, Supabase, MCP, Docker, GoHighLevel, Stripe, Meta Ads, Fathom ·
[Leer el caso entero y ver el vídeo](https://albertolara.dev/panel)

<br>

<p>
<a href="https://albertolara.dev/anonimizador">
  <picture>
    <source media="(max-width: 900px)" srcset="https://raw.githubusercontent.com/albertogxrcia/albertogxrcia/main/assets/movil/anonimizador.svg">
    <img src="assets/anonimizador.svg" width="100%" alt="Anonimizador de documentos jurídicos. Un despacho de litigación tributaria quería usar IA con sus expedientes sin que saliera un solo dato. Probado con 1.315 archivos de un expediente real.">
  </picture>
</a>
</p>

Lo usa Salcedo Tax Litigation, en Valencia. Tapa nombres, DNI, direcciones y cuentas en el ordenador del despacho, y lo que
no consigue leer lo aparta para que lo revise una persona. Tiene 1.289 pruebas automáticas, con el mismo resultado en macOS y
Windows, y leer también los documentos escaneados subió las detecciones un 147 %.

> Un anonimizador que cumple con todas las expectativas.
>
> José María Salcedo, socio director de Salcedo Tax Litigation

Python, PyMuPDF, spaCy, Tesseract OCR, PyInstaller, pytest ·
[Leer el caso entero y ver el vídeo](https://albertolara.dev/anonimizador)

## Proyectos propios

<p>
<picture>
  <source media="(max-width: 900px)" srcset="https://raw.githubusercontent.com/albertogxrcia/albertogxrcia/main/assets/movil/propios.svg">
  <img src="assets/propios.svg" width="100%" alt="Skool en segundo plano: app de Android para escuchar las clases con el móvil bloqueado. Mi servidor de agentes de IA, 24/7: un Ubuntu en casa que lee mis mensajes de trabajo cuatro veces al día y me deja las respuestas preparadas. Una app para concentrarme: bloquea en mi Android lo que me distrae. AuraHealth, mi trabajo de fin de grado: asistente de salud con el modelo de IA dentro del teléfono. Tercer puesto en el Hackathon de Telefónica.">
</picture>
</p>

## Lo que uso cada día

<p>
<picture>
  <source media="(max-width: 900px)" srcset="https://raw.githubusercontent.com/albertogxrcia/albertogxrcia/main/assets/movil/stack.svg">
  <img src="assets/stack.svg" width="100%" alt="TypeScript, Next.js, React, Supabase, PostgreSQL, Python, Gemini, Claude, MCP, n8n, WhatsApp, Docker, Redis, Snowflake, Vercel, Cloudflare, Tailwind CSS y Git.">
</picture>
</p>

## Trayectoria

- Desde septiembre de 2026, Lead Product Engineer en Autonomea. Llevo entero su CRM con IA.
- Desde julio de 2026, Software Engineer en NTT DATA, con contrato indefinido y en remoto. Modelos analíticos en Snowflake y
  dbt sobre millones de registros. Antes, de febrero a junio, prácticas de Data Engineer.
- Desde enero de 2026, software con IA para negocios por mi cuenta.
- Desde 2023, Ingeniería Informática en la Universidad de Granada.

## Escríbeme

Busco una startup donde entrar pronto, hacerme cargo de una parte del producto y aprender de gente buena. Trabajo en remoto
desde Granada: [albertogrlara@gmail.com](mailto:albertogrlara@gmail.com).

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/albertogxrcia/albertogxrcia/output/serpiente-oscura.svg">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/albertogxrcia/albertogxrcia/output/serpiente.svg">
    <img src="https://raw.githubusercontent.com/albertogxrcia/albertogxrcia/output/serpiente.svg" width="100%" alt="Serpiente recorriendo el calendario de contribuciones">
  </picture>
</p>

Las capturas y las conversaciones llevan datos inventados. Los dibujos son SVG que genera
[`tools/build-svg.mjs`](tools/build-svg.mjs), sin dependencias ni servicios de fuera.
