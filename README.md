# TINYNEWS

Portal de noticias. Local con JSON. Producción en Cloud Run + Firestore.

## Local

```bash
npm run install:all
npm install
npm run dev
```

- Front: http://localhost:5173
- Admin: http://localhost:5173/admin
- Token local: `tinynews`

## Deploy

Cuenta: `almendraivan210814@gmail.com`
Proyecto: `proyecto-laboratorio-467421`

```bash
npm run deploy
```

- URL: https://tinynews-51469636905.us-central1.run.app
- Admin: https://tinynews-51469636905.us-central1.run.app/admin
- Token: variable `ADMIN_TOKEN` en Cloud Run

## Foto

Pegar URL pública en el form de admin.
