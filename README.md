# Macros & Pasos

Aplicación móvil de salud para rastrear macros y pasos diarios. React Native + Expo (frontend) con Express + PostgreSQL (backend).

## Estructura del proyecto

```
macros-pasos/
├── backend/          Express API + PostgreSQL
└── frontend/         React Native + Expo
```

---

## Backend

### Requisitos
- Node.js 18+
- Docker y Docker Compose

### Pasos para correr el backend

```bash
cd backend

# 1. Levantar PostgreSQL con Docker
docker compose up -d

# 2. Instalar dependencias
npm install

# 3. Correr el servidor (las migraciones se ejecutan automáticamente)
npm run dev
```

El servidor corre en `http://localhost:3000`

### Endpoints disponibles

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Registro de usuario |
| POST | `/api/auth/login` | No | Inicio de sesión |
| GET | `/api/goals` | Sí | Obtener metas |
| PUT | `/api/goals` | Sí | Actualizar metas |
| GET | `/api/steps/today` | Sí | Pasos de hoy |
| PUT | `/api/steps/today` | Sí | Actualizar pasos de hoy |
| GET | `/api/steps/weekly` | Sí | Resumen semanal |
| GET | `/api/recommendations` | Sí | Lista de recomendaciones |

---

## Frontend

### Requisitos
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Para iOS: Mac con Xcode
- Para Android: Android Studio o dispositivo físico

### Pasos para correr el frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Correr con Expo
npm start

# O directamente por plataforma:
npm run ios
npm run android
```

### Nota sobre la URL del backend

En `constants/api.ts`, la URL se ajusta automáticamente:
- **iOS Simulator**: `localhost:3000`
- **Android Emulator**: `10.0.2.2:3000` (equivale a localhost del host)
- **Dispositivo físico**: Cambia manualmente al IP local de tu máquina, ej: `192.168.1.x:3000`

---

## Pantallas de la app

| Pantalla | Ruta |
|----------|------|
| Portada/Splash | `/` |
| Inicio de sesión | `/(auth)/login` |
| Registro de usuario | `/(auth)/register` |
| Registro de metas | `/(app)/goals` |
| Registro exitoso | `/(app)/success` |
| Inicio (Home) | `/(app)/home` |
| Resumen semanal | `/(app)/weekly-summary` |
| Recomendaciones | `/(app)/recommendations` |

---

## Variables de entorno del backend

Ver `backend/.env.example`:

```
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=macros_pasos
DB_USER=postgres
DB_PASSWORD=postgres123
JWT_SECRET=tu_clave_secreta
JWT_EXPIRES_IN=7d
```
# macro
