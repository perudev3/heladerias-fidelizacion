# Heladería Club — Frontend

Panel web de fidelización construido con Vue 3 + Vite.

## Desarrollo
```bash
npm install
npm run dev
```

## API Laravel
Configura en Vercel y en el entorno local:
```env
VITE_API_BASE_URL=https://contectservicios-com.us.stackstaging.com/api-fidelizacion/public/api/v1
```

El cliente HTTP de `src/api.js` admite tokens OAuth2 Bearer de Laravel Passport mediante `setAccessToken(token)`. Nunca incluyas secretos de Passport ni credenciales SMS en variables VITE.

La interfaz conserva datos de demostración hasta conectar cada módulo con sus endpoints definitivos.
