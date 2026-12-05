# Pet Adoption frontend

React + Vite. Talks to the API gateway (default `http://localhost:8080`; override with `VITE_API_BASE_URL`).

```
npm install
npm run dev     # http://localhost:5173
npm run build
```

Routes use the URL hash, so there's nothing to configure on a static host:
`#/` `#/pets` `#/shelters` `#/my-requests` `#/login` `#/register` `#/about`
and, for admins, `#/admin`, `#/admin/requests`, `#/admin/pets`, `#/admin/shelters`, `#/admin/users`.

Source layout: `src/pages` (public), `src/admin` (admin panel), `src/components`, `src/api.js`, `src/auth.jsx`, `src/router.jsx`, `src/styles.css`.
