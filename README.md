# Campeonato de Pádel 🎾

Web simple para seguir una liga de pádel (todos contra todos).

- **Todos** los que entran al link ven la tabla de posiciones y los partidos (se actualiza sola cada 30 s).
- **El organizador** entra con una clave ("Modo organizador") para cargar nombres y resultados.

Archivos:
- `index.html`: la página.
- `api/data.js`: guarda y lee los datos en la base de datos (Upstash Redis conectada desde Vercel).

Variables de entorno en Vercel:
- `ADMIN_PASSWORD`: la clave del organizador (la defines tú).
- `KV_REST_API_URL` y `KV_REST_API_TOKEN`: las agrega Vercel sola al conectar la base de datos.
