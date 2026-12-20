# Heladería Club — Frontend

Panel web de fidelización construido con Vue 3 + Vite.

## Desarrollo
```bash
npm install
npm run dev
npm run build
```

## API Laravel + Passport
La API se publicará en el repositorio separado `perudev3/heladerias-fidelizacion-api`.

Variable configurada en Vercel:
```env
VITE_API_BASE_URL=https://contectservicios-com.us.stackstaging.com/api-fidelizacion/public/api/v1
```

El cliente HTTP de `src/api.js` admite tokens OAuth2 Bearer de Laravel Passport mediante `setAccessToken(token)`. Nunca incluyas secretos de Passport ni credenciales SMS en variables VITE.

La pantalla de resumen sigue mostrando datos de demostración; el cliente comprueba el endpoint público `GET /health` y muestra el estado de disponibilidad de la API. Los módulos de negocio se conectarán cuando sus endpoints estén implementados.
