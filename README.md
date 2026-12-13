# VeterinariaApp

Aplicación móvil de gestión veterinaria **Tramana**, desarrollada con React Native y Expo Router.

## Requisitos

- Node.js (versión LTS)
- npm
- Expo Go en el celular (opcional) o un emulador de Android/iOS

## Instalación

```bash
cd VeterinariaApp
npm install
```

## Ejecución

```bash
npm start        # inicia el servidor de desarrollo de Expo
npm run android  # abre la app en Android
npm run ios      # abre la app en iOS
npm run web      # abre la app en el navegador
```

## Configuración de la API

La URL del backend se define en `VeterinariaApp/constants/api.ts`:

```ts
export const API_URL = 'http://192.168.1.62:5080';
```

- En desarrollo, conviene usar la IP de la computadora que ejecuta la API; `localhost` no funciona desde un celular físico.
- Para generar un APK, la URL debe apuntar a una dirección IP accesible desde el dispositivo.

## Estructura del proyecto

```
VeterinariaApp/
├── app/          Rutas y pantallas (Expo Router)
├── components/   Componentes reutilizables
├── services/     Llamadas a la API y manejo de sesión
├── models/       Tipos e interfaces
├── constants/    Configuración (URL del API)
├── styles/       Estilos y tema
├── hooks/        Hooks compartidos
└── utils/        Funciones auxiliares
```

## Navegación

- `app/_layout.tsx`: Stack raíz de la aplicación.
- `app/index.tsx`: ruta inicial; restaura la sesión y redirige según el rol.
- `app/login.tsx` y `app/registro.tsx`: inicio de sesión y registro.
- `app/admin/...`: panel de administración.
- `app/cliente/...`: área del cliente.

## Scripts útiles

```bash
npm run lint     # análisis de estilo
npx tsc --noEmit # verificación de tipos
```
