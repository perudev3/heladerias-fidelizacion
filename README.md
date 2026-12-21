# LOOPI CLUB — Frontend

> Visita, acumula y disfruta.

Panel web de fidelización construido con Vue 3, Vite y Vue Router.

## Desarrollo

```bash
npm install
npm run dev
npm run build
```

## API Laravel + Passport

Configura en Vercel la variable:

```env
VITE_API_BASE_URL=https://contectservicios-com.us.stackstaging.com/api-fidelizacion/public/api/v1
```

El frontend implementa inicio y cierre de sesión con Laravel Passport, guarda el token solo durante la sesión del navegador y protege las rutas privadas. El panel consulta `GET /me` y `GET /health`.

## Estado funcional

La API actual proporciona autenticación, consulta del usuario y estado del servicio. Los módulos de programas, clientes, tarjetas, compras, recompensas, sucursales y personal aún requieren endpoints y reglas de negocio en el backend. Las vistas muestran explícitamente ese estado y no inventan cifras ni simulan operaciones.

No incluyas credenciales, secretos OAuth ni archivos `.env` en el repositorio.

## Identidad visual

- Tokens de color y todos los componentes: `src/style.css`.
- Logo y mascota: `src/assets/` (recortados del logo oficial).
- Componentes compartidos: `src/components/`.
