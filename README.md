# Absensi WFH Frontend

React single-page application for a work-from-home attendance system. Employees submit a daily attendance with a photo; HRD administrators manage employees and departments and monitor attendance records.

The frontend consumes the `absensi-backend` NestJS API.

## Live Demo

The app is deployed at [absensi-frontend-liard.vercel.app](https://absensi-frontend-liard.vercel.app). The backend runs on Render, so the **first request may take a long time** (cold start) while the server wakes up. Subsequent requests are fast.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build tool:** Vite 8
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite`)
- **Routing:** React Router 7
- **Server state:** TanStack Query 5
- **HTTP client:** Axios
- **Forms:** React Hook Form + Zod
- **Lint:** oxlint

## Features

- Email/password login with JWT stored in `localStorage`.
- Session restore through `GET /auth/me` on page load.
- Route protection by authentication and by admin role.
- Every account, including HRD admins, lands on the attendance page after login. Admins get an **Admin** link in the navbar to open the admin area, and an **Absen Saya** link there to return.
- Employee attendance page:
  - Submit today's WFH attendance with a camera/photo upload.
  - JPEG, PNG, or WebP source photo up to 3 MB, compressed to about 300 KB before upload.
  - View the last 7 days of attendance history and open each record read-only.
- Admin attendance monitoring:
  - Search by employee number, name, or email.
  - Filter by department and date range.
  - View attendance photo evidence.
- Employee management:
  - Searchable, filterable, paginated employee table.
  - Create, edit, and activate/deactivate employees.
  - Edit form fetches fresh employee detail from the API.
  - Link from an employee to their filtered attendance records.
- Department management:
  - Searchable, paginated department table with employee counts.
  - Create, edit, and delete departments.

## Prerequisites

- Node.js 20.19+ or 22.12+
- npm
- The backend API running at `http://localhost:3000` (recommended for local development)

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the API URL (optional)

By default, Axios uses `/api`, and Vite proxies it to `http://localhost:3000`.

To point the app at another backend, create `.env` in `absensi-frontend/`:

```dotenv
VITE_API_URL=http://localhost:3000/api
```

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL. Defaults to `/api` and uses the Vite proxy. |

Do not commit local environment files.

### 3. Start the backend

From `absensi-backend/`, start PostgreSQL and SeaweedFS, run migrations/seed, then start the API:

```bash
docker compose up -d
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

See the backend README for details.

### 4. Start the frontend

```bash
npm run dev
```

Open `http://localhost:5173`.

The backend CORS configuration allows this origin by default.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite dev server on port `5173`. |
| `npm run build` | Type-check and build the production bundle into `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run oxlint. |

There is no frontend test script configured.

## Routes

| Route | Access | Page |
|---|---|---|
| `/login` | Public | Login |
| `/` | Any signed-in employee (including HRD admin) | Submit attendance and view history |
| `/admin` | HRD admin | Attendance monitoring |
| `/admin/employees` | HRD admin | Employee management |
| `/admin/departments` | HRD admin | Department management |
| `*` | — | Redirects to `/` |

## Project Structure

```text
src/
  main.tsx               App entry, QueryClient, AuthProvider, BrowserRouter
  App.tsx                Route definitions
  pages/
    LoginPage.tsx        Login form
    AttendancePage.tsx   Employee attendance submission and history
    AdminPage.tsx        HRD attendance monitoring
    EmployeesPage.tsx    Employee table and actions
    DepartmentsPage.tsx  Department table and CRUD modals
  components/
    AdminShell.tsx       Admin header and navigation
    ProtectedRoute.tsx   Auth and role route guards
    EmployeeFormModal.tsx
    CreateEmployeeForm.tsx
    EditEmployeeForm.tsx
    PhotoCapture.tsx     Camera/file photo picker with validation
    PhotoModal.tsx
    LiveClock.tsx
  hooks/                 TanStack Query hooks for API calls
  lib/
    axios.ts             Axios instance, auth header, 401 handling
    auth.tsx             Auth context, login/logout/session restore
  schemas/               Zod validation schemas
```

## Authentication Flow

1. `POST /auth/login` returns an access token and employee profile.
2. The token is saved under the `localStorage` key `token`.
3. `AuthProvider` restores the session on load with `GET /auth/me`.
4. Axios adds `Authorization: Bearer <token>` to every request.
5. A `401` response clears the token and redirects to `/login` (except for the login request itself).
6. Logout removes the token and clears the TanStack Query cache.

Roles are mapped as:

- `HRD_ADMIN` → `user.role === "admin"`
- `EMPLOYEE` → `user.role === "employee"`

An `HRD_ADMIN` is also an employee. After login, both roles are redirected to `/` (the attendance page) unless they were sent to `/login` from a protected route, in which case they return there. The admin area is reachable from the **Admin** link shown in the attendance navbar for admins only.

## API Usage

The app talks to these backend endpoints:

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/login`, `GET /auth/me` |
| Attendance | `POST /attendances`, `GET /attendances/me` |
| Admin attendance | `GET /attendances` |
| Employees | `GET /employees`, `GET /employees/:id`, `POST /employees`, `PATCH /employees/:id` |
| Departments | `GET /departments`, `GET /departments/dropdown`, `POST/PATCH/DELETE /departments` |
| Roles | `GET /roles` |

Query hooks live in `src/hooks/` and cache data under keys such as `["employees"]`, `["departments"]`, and `["attendances"]`.

## Attendance Photo Rules

- Accepted formats: JPEG, PNG, WebP.
- Source photo maximum: 3 MB (larger files are rejected before processing).
- Photos are compressed in the browser to about 300 KB (max 1600px, JPEG) before upload. If compression fails, the original photo (still up to 3 MB) is uploaded instead.
- On phones, `capture="user"` opens the front camera.
- Photos are uploaded as `multipart/form-data` with an optional `notes` field.
- Only one attendance is allowed per employee per work date.

## Development Proxy

`vite.config.ts` proxies:

| Path | Target |
|---|---|
| `/api` | `http://localhost:3000` |
| `/storage` | `http://localhost:8333` |

This avoids CORS issues in local development and keeps the default `VITE_API_URL=/api`.

## Build and Preview

```bash
npm run build
npm run preview
```

The production build is written to `dist/`. Serve it behind any static host that forwards `/api` to the backend, or set `VITE_API_URL` to the backend's full URL at build time.

## Troubleshooting

**Login fails or requests return `401`**

Make sure the backend is running and the email/password account exists. The backend seed creates a default `HRD_ADMIN` account (`admin@mail.com` / `adminpassword`); see the backend README.

**API requests hit the wrong server**

Either run the backend on `localhost:3000` so the Vite proxy works, or set `VITE_API_URL` to the correct API base URL and restart the dev server.

**CORS errors**

Use the dev server on `http://localhost:5173`, or update the backend CORS origin in `absensi-backend/src/main.ts`.

**Camera capture does not open**

Camera access generally requires `localhost` or HTTPS. File selection still works as a fallback.

**Photo upload is rejected**

Check that the file is JPEG, PNG, or WebP and no larger than 3 MB before compression. The backend still enforces a 10 MB maximum on the uploaded file.
