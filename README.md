# Next Era Fitness

[Signature design decisions and interactive previews for phases 1–39](design/signature/README.md)

SmartGym turns traditional gyms into data-driven, AI-ready environments. Members scan QR codes on gym machines to instantly see setup instructions, target muscles, and safety cues, then log their workouts in real time. Owners and trainers manage equipment and programs through a dedicated web admin panel.

## Tech Stack

- **Mobile App** -- Expo SDK 55 (React Native 0.83) with Expo Router, expo-camera for QR scanning
- **Web Admin** -- Next.js 16 (App Router)
- **Backend** -- Supabase (PostgreSQL, Auth, Row-Level Security)
- **Shared Packages** -- `@nexera/types` (TypeScript interfaces), `@nexera/utils` (slug generation, QR parsing, formatters)
- **Monorepo** -- pnpm workspaces

## Quick Start

### Prerequisites

- Node.js 22.13 or newer
- pnpm 10.29.1
- A Supabase project (free tier works for development)

### Install Dependencies

```bash
pnpm install --frozen-lockfile
```

### Configure Environment Variables

```bash
cp .env.example .env
cp apps/mobile/.env.example apps/mobile/.env
cp apps/web-admin/.env.example apps/web-admin/.env
```

Use the same Supabase project for both clients. Keep server credentials in the web server environment only. See the [release guide](docs/RELEASE.md) for configuration, device builds, checks and rollback.

### Set Up the Database

Use a dedicated development project. Apply [the numbered migrations](supabase/migrations) in order from 001 through 049, including the access policies. For an existing project, compare remote migration history before applying pending files. Run `pnpm test:db` to check the migrations locally without contacting Supabase.

### Run the Mobile App

```bash
pnpm dev:mobile
```

This starts the Expo web preview. Use the [device profile](apps/mobile/eas.json) for physical iOS and Android checks.

### Run the Web Admin

```bash
pnpm dev:web
```

Opens the admin panel at http://localhost:3000.

## Project Structure

```
Smart-Gym-/
  apps/
    mobile/                 # Expo (React Native) mobile app
      app/                  # Expo Router file-based routes
        (tabs)/             # Bottom tab navigator
          index.tsx         # Home screen
          scan.tsx          # QR scanner screen
          profile.tsx       # Profile screen
        machine/
          [slug].tsx        # Machine detail screen (dynamic route)
        _layout.tsx         # Root stack navigator
      src/
        lib/supabase.ts     # Supabase client with SecureStore adapter
        theme/colors.ts     # Design tokens
      app.json              # Expo configuration
      eas.json              # EAS Build configuration
    web-admin/              # Next.js admin panel
      src/
        app/                # Next.js App Router pages
          page.tsx          # Dashboard
          sidebar.tsx       # Navigation sidebar
          layout.tsx        # Root layout
          machines/page.tsx # Machines management
          programs/page.tsx # Programs management
          members/page.tsx  # Members management
        lib/supabase.ts     # Supabase client (browser)
      next.config.js        # Next.js configuration
  packages/
    types/                  # @nexera/types -- shared TypeScript interfaces
      src/index.ts          # Gym, Profile, Machine, Workout, etc.
    utils/                  # @nexera/utils -- shared utility functions
      src/index.ts          # generateSlug, generateQrSlug, parseQrCode, etc.
  supabase/
    migrations/
      001_nexera_schema.sql  # Base schema, followed by numbered migrations
  docs/                     # Project documentation
    PRD.md                  # Product Requirements Document
    DATA_MODEL.md           # Database schema and RLS checklist
    API.md                  # API reference and QR code format
    WIREFRAMES.md           # Text-based screen wireframes
    RELEASE.md              # Setup, build, and deployment guide
  package.json              # Root workspace configuration
  pnpm-workspace.yaml       # Workspace package definitions
  tsconfig.base.json        # Shared TypeScript configuration
  .eslintrc.json            # Shared ESLint configuration
  .prettierrc               # Shared Prettier configuration
  .env.example              # Environment variable template
```

## Documentation

| Document | Description |
|----------------------------------------------|----------------------------------------------|
| [Product Requirements](docs/PRD.md) | Vision, MVP scope, user roles, core flows, success metrics, roadmap |
| [Data Model](docs/DATA_MODEL.md) | All database tables, columns, relationships, and RLS verification checklist |
| [API Reference](docs/API.md) | Machine lookup, QR code format, parsing logic, auth flow, future endpoints |
| [Wireframes](docs/WIREFRAMES.md) | Text wireframes for all mobile and web admin screens |
| [Release Guide](docs/RELEASE.md) | Prerequisites, local setup, Supabase config, EAS builds, deep linking |

## Scripts

| Command | Description |
|--------------------------|----------------------------------------------|
| `pnpm install` | Install all dependencies across workspaces |
| `pnpm dev:mobile` | Start the Expo development server |
| `pnpm dev:web` | Start the Next.js development server |
| `pnpm build:web` | Build the Next.js admin panel for production |
| `pnpm lint` | Run ESLint across all packages |
| `pnpm typecheck` | Run TypeScript type checking across all packages |
| `pnpm mobile:build:android` | Build Android APK via EAS (preview profile) |
| `pnpm mobile:build:ios` | Build for the iOS simulator via EAS (preview profile) |

## License

Private. All rights reserved.
