# Next.js Auth Template

A reusable authentication template built with **Next.js 16, TypeScript, Prisma 7, and PostgreSQL**.

This project implements cookie-based JWT authentication with access and refresh tokens. It uses Next.js Route Handlers for HTTP endpoints and keeps authentication logic inside a dedicated feature.

## Features

- User registration and sign-in.
- JWT access and refresh tokens.
- HttpOnly cookie-based authentication.
- Refresh token rotation.
- Session revocation on sign-out.
- Current-user endpoint.
- Password hashing.
- Request validation with Zod.
- Authentication rate limiting.
- User status checks (`ACTIVE`, `INACTIVE`, `SUSPENDED`).
- PostgreSQL database with Prisma.
- Environment validation.
- Structured logging.
- ESLint, Prettier, and TypeScript checks.
- GitHub Actions CI and dependency security audit.

## Tech Stack

| Technology     | Purpose                        |
| -------------- | ------------------------------ |
| Next.js 16     | Application framework          |
| React 19       | UI                             |
| TypeScript     | Type safety                    |
| PostgreSQL     | Database                       |
| Prisma 7       | Database access and migrations |
| Zod            | Input validation               |
| jose           | JWT signing and verification   |
| Argon2         | Password hashing               |
| Tailwind CSS 4 | Styling                        |
| Pino           | Logging                        |
| ESLint         | Code linting                   |
| Prettier       | Code formatting                |
| pnpm           | Package management             |

## Requirements

- Node.js 24.x
- pnpm 12.x
- Docker and Docker Compose
- PostgreSQL 17 (provided through Docker Compose)

## Getting Started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Copy the example environment file:

```bash
cp .env.example .env
```

Configure the values in `.env`:

```env
# Public (Client & Server)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Server
NODE_ENV=development
APP_ORIGIN=http://localhost:3000

# Database
POSTGRES_USER=postgres_user_name
POSTGRES_PASSWORD=postgres_password
POSTGRES_DB=database_name

DATABASE_URL="postgresql://postgres_user_name:postgres_password@127.0.0.1:5432/database_name?schema=public"

# JWT
JWT_ACCESS_SECRET_KEY=your_access_secret_key_here
JWT_ACCESS_SECRET_KEY_EXPIRES_IN=900

JWT_REFRESH_SECRET_KEY=your_refresh_secret_key_here
JWT_REFRESH_SECRET_KEY_EXPIRES_IN=604800

COOKIE_SECRET=your_cookie_secret_here
```

Generate strong secrets instead of using the example values:

```bash
openssl rand -base64 48
```

Use separate secrets for access tokens, refresh tokens, and cookies.

Token expiration values are expressed in seconds:

| Variable                            | Default example | Duration   |
| ----------------------------------- | --------------: | ---------- |
| `JWT_ACCESS_SECRET_KEY_EXPIRES_IN`  |           `900` | 15 minutes |
| `JWT_REFRESH_SECRET_KEY_EXPIRES_IN` |        `604800` | 7 days     |

The refresh-token lifetime can be adjusted to suit the application's session requirements.

### 3. Start PostgreSQL

```bash
docker compose up -d
```

This starts the PostgreSQL 17 development database and persists its data in a Docker volume.

### 4. Generate Prisma Client

```bash
pnpm prisma:generate
```

### 5. Run database migrations

```bash
pnpm prisma:migrate
```

### 6. Start the development server

```bash
pnpm dev
```

The application will be available at:

```text
http://localhost:3000
```

## Environment Variables

| Variable                            | Description                       |
| ----------------------------------- | --------------------------------- |
| `NEXT_PUBLIC_APP_URL`               | Public application URL            |
| `NODE_ENV`                          | Application environment           |
| `APP_ORIGIN`                        | Trusted application origin        |
| `POSTGRES_USER`                     | PostgreSQL username               |
| `POSTGRES_PASSWORD`                 | PostgreSQL password               |
| `POSTGRES_DB`                       | PostgreSQL database name          |
| `DATABASE_URL`                      | PostgreSQL connection string      |
| `JWT_ACCESS_SECRET_KEY`             | Access-token signing secret       |
| `JWT_ACCESS_SECRET_KEY_EXPIRES_IN`  | Access-token lifetime in seconds  |
| `JWT_REFRESH_SECRET_KEY`            | Refresh-token signing secret      |
| `JWT_REFRESH_SECRET_KEY_EXPIRES_IN` | Refresh-token lifetime in seconds |
| `COOKIE_SECRET`                     | Cookie-related secret             |

Keep secrets on the server. Only variables prefixed with `NEXT_PUBLIC_` should be exposed to the browser.

## Available Scripts

| Command                | Description                              |
| ---------------------- | ---------------------------------------- |
| `pnpm dev`             | Start the development server             |
| `pnpm build`           | Build the production application         |
| `pnpm start`           | Start the production server              |
| `pnpm lint`            | Run ESLint                               |
| `pnpm typecheck`       | Run TypeScript checks                    |
| `pnpm format`          | Format project files                     |
| `pnpm format:check`    | Check formatting without modifying files |
| `pnpm check`           | Run lint, formatting, and type checks    |
| `pnpm prisma:generate` | Generate Prisma Client                   |
| `pnpm prisma:migrate`  | Create and apply development migrations  |
| `pnpm prisma:deploy`   | Apply existing migrations in deployment  |

Run the complete local code checks with:

```bash
pnpm check
```

Build the application with:

```bash
pnpm build
```

## Docker

The Docker Compose configuration provides a PostgreSQL 17 development database.

Start the database:

```bash
docker compose up -d
```

Stop the database:

```bash
docker compose down
```

Stop the database and remove its persisted volume:

```bash
docker compose down -v
```

**Database testing:** A separate PostgreSQL test service is currently included as a commented-out configuration in `docker-compose.yml`. It is intentionally not enabled by default. Enable and configure it when the application requires an isolated database for integration or endpoint tests.

Do not run tests against a database containing development or production data.

## Authentication API

Base URL:

```text
/api/auth
```

| Method | Endpoint            | Description                        |
| ------ | ------------------- | ---------------------------------- |
| `POST` | `/api/auth/signup`  | Register a user                    |
| `POST` | `/api/auth/signin`  | Authenticate a user                |
| `POST` | `/api/auth/signout` | Revoke the current session         |
| `POST` | `/api/auth/refresh` | Refresh the authentication session |
| `GET`  | `/api/auth/me`      | Retrieve the authenticated user    |

### Example requests

Register:

```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "fullName": "Example User",
    "password": "a-strong-password"
  }'
```

Sign in:

```bash
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "a-strong-password"
  }'
```

Retrieve the current user:

```bash
curl http://localhost:3000/api/auth/me \
  -b cookies.txt
```

Sign out:

```bash
curl -X POST http://localhost:3000/api/auth/signout \
  -b cookies.txt \
  -c cookies.txt
```

The examples use a cookie jar to retain cookies between requests. The browser handles the HttpOnly cookies automatically.

### Response structure

Successful data responses use:

```json
{
  "data": {
    "id": "user-id",
    "email": "user@example.com",
    "fullName": "Example User",
    "status": "ACTIVE",
    "createdAt": "2026-12-11T10:00:00.000Z"
  }
}
```

The sign-out endpoint clears authentication cookies; its response body is not part of the client-facing user data contract.

## Authentication Flow

### Registration

1. The client submits registration details.
2. The Route Handler validates the request.
3. The password is hashed before persistence.
4. A user account is created.
5. Authentication cookies are issued.

### Sign-in

1. The client submits credentials.
2. The request is validated.
3. The user is retrieved from the database.
4. The password is verified.
5. The account status is checked.
6. Access and refresh tokens are issued through HttpOnly cookies.

### Session refresh

1. The client makes a request requiring authentication.
2. If the access token has expired, the client attempts a refresh.
3. The refresh token is verified and its stored record checked.
4. The old refresh-token record is revoked.
5. A new token pair is issued.

### Sign-out

1. The refresh token is identified.
2. Its stored record is revoked when present.
3. Authentication cookies are cleared.

### User status

Authentication does not depend on token validity alone. The user's account status is also checked.

| Status      | Authentication |
| ----------- | -------------- |
| `ACTIVE`    | Allowed        |
| `INACTIVE`  | Rejected       |
| `SUSPENDED` | Rejected       |

## Frontend Session Handling

The application checks the current session through `/api/auth/me`.

When the access token is no longer valid, the client attempts to refresh the session and checks the current user again.

If refresh fails, the application returns to the sign-in screen without displaying a background refresh error. Errors from an actual sign-in or registration attempt are displayed to the user.

Authentication tokens are not stored in local storage or session storage. The browser sends the HttpOnly cookies with requests.

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   └── auth/
│   │       ├── me/
│   │       ├── refresh/
│   │       ├── signin/
│   │       ├── signout/
│   │       └── signup/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── auth/
│   │   └── auth-form.tsx
│   └── dashboard/
│       └── dashboard.tsx
│
├── core/
│   ├── base/
│   │   ├── base-db.ts
│   │   ├── base-error.ts
│   │   ├── base-rate-limit.ts
│   │   ├── base-result.ts
│   │   └── base-validator.ts
│   └── utils/
│       ├── utils-env-public.ts
│       ├── utils-env-server.ts
│       └── utils-logger.ts
│
├── features/
│   └── auth/
│       ├── auth-client.ts
│       ├── auth-constants.ts
│       ├── auth-schema.ts
│       ├── http/
│       ├── middlewares/
│       ├── primitives/
│       └── services/
│
└── types/
    └── app.d.ts
```

### Folder responsibilities

| Directory                    | Responsibility                             |
| ---------------------------- | ------------------------------------------ |
| `app/`                       | Next.js pages, layouts, and Route Handlers |
| `components/`                | UI components                              |
| `core/base/`                 | Shared infrastructure and base utilities   |
| `core/utils/`                | General application utilities              |
| `features/auth/`             | Authentication-specific implementation     |
| `features/auth/http/`        | HTTP-related authentication helpers        |
| `features/auth/middlewares/` | Reusable authentication checks             |
| `features/auth/primitives/`  | Cookie, password, and token operations     |
| `features/auth/services/`    | Authentication business logic              |
| `types/`                     | Application-wide TypeScript declarations   |

## Architecture

This template uses Next.js conventions rather than recreating an Express application structure.

### Request handling

An authentication request follows this general flow:

```text
Client
  ↓
Next.js Route Handler
  ↓
Request validation
  ↓
Authentication / HTTP checks
  ↓
Authentication service
  ↓
Database
  ↓
HTTP response
```

### Route Handlers

Route Handlers expose HTTP endpoints using the Next.js App Router.

They handle request-specific responsibilities such as parsing input, invoking the required feature logic, and returning HTTP responses.

### Services

Services contain authentication operations and business logic.

They should not depend on Express request or response objects. This keeps the authentication logic independent of the HTTP framework.

### Core

The `core/` directory contains reusable application infrastructure.

It should remain independent of individual features. Feature-specific logic belongs inside its respective feature directory.

### Server and Client Components

The application uses Next.js Server Components by default.

- **Server Components:** Render server-side content and access server-side application logic.
- **Route Handlers:** Provide HTTP endpoints for browser requests and external clients.
- **Client Components:** Handle browser interactions and local UI state.

Server Components should call server-side services or database functions directly when they need application data, rather than making HTTP requests to the application's own Route Handlers unnecessarily.

## Adding a New Endpoint

When adding an endpoint, keep the implementation within the relevant feature.

For example, adding a profile update endpoint would involve:

1. Define the request schema.
2. Implement the profile update operation in the appropriate service.
3. Add the Route Handler.
4. Apply the necessary authentication and validation checks.
5. Return the appropriate HTTP response.
6. Add tests for the endpoint and relevant database behavior when testing is configured.

Avoid introducing Express-style controller classes or a central route-registration system. Next.js already provides the routing structure through the App Router.

## Continuous Integration

The project includes a GitHub Actions workflow named `TEMPLATE_CI`.

It runs on:

- Pushes to `develop`.
- Pull requests targeting `develop`.
- A scheduled weekly run.

### Code quality and build job

The `check` job:

1. Checks out the repository.
2. Sets up pnpm.
3. Sets up Node.js 24.
4. Installs dependencies using the lockfile.
5. Generates Prisma Client.
6. Runs `pnpm check`.
7. Runs `pnpm build`.

### Dependency security job

The `security` job:

1. Installs dependencies using the lockfile.
2. Runs `pnpm audit --audit-level high`.

The workflow uses read-only repository permissions and cancels outdated runs for the same Git reference.

CI uses dedicated environment values for validation and build steps. It does not connect to the development database.

## Database Testing

The current Docker Compose file includes a commented-out PostgreSQL test service.

This is intentional: database testing infrastructure should be enabled when the project requirements call for it.

For projects that need integration or endpoint tests, configure an isolated test database and ensure test execution cannot affect development or production data.

## Production Considerations

Before deploying this template:

- Configure production environment variables.
- Use strong, unique secrets.
- Set the correct application origin.
- Use HTTPS.
- Ensure authentication cookies use secure production settings.
- Use a production PostgreSQL database.
- Apply migrations with `pnpm prisma:deploy`.
- Configure persistent rate limiting if the application runs across multiple instances.
- Review logging and error handling for production.
- Configure deployment-specific database backups and monitoring.

## License

This project is licensed under the ISC License.
