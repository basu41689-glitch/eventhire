# EventHire — Indian Event Staffing Marketplace

A full-stack platform connecting event organizers with skilled workers across India. Built with React, TypeScript, Vite, Tailwind CSS, and Supabase.

## Features

- **Quick Sign-Up**: Just enter your name and pick a role (Worker, Organizer, or Admin). Email and password are auto-generated.
- **Role-Based Dashboards**: Separate interfaces for Workers, Organizers, and Admins.
- **Admin-Only Access**: The admin dashboard is restricted to admins only — workers and organizers cannot access it.
- **Category-Wise Monitoring**: Admin dashboard shows events grouped by Wedding, Seminar, Conference, Concert, Corporate, Exhibition, and Other with fill-rate tracking.
- **Full Admin Control**: Admins can edit all events, users, applications, and site content.
- **Event Browsing & Applications**: Workers can browse events, apply with a cover note, and track application status.
- **Organizer Tools**: Organizers can create events, view applicants, and manage applications.
- **Messaging & Notifications**: Users can message each other and receive notifications.
- **Profiles**: Users can manage their profile, skills, experience, and bio.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, RLS)
- **Icons**: lucide-react
- **Routing**: react-router-dom

## Getting Started

1. Install dependencies:
   ```
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your Supabase credentials:
   ```
   cp .env.example .env
   ```

3. Start the dev server:
   ```
   npm run dev
   ```

4. Build for production:
   ```
   npm run build
   ```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon key |

## Project Structure

```
src/
  components/    Shared UI components (Navbar, Footer, Avatar, etc.)
  lib/           Supabase client, types, utils, auth context
  pages/         All page components
  App.tsx        Main app with routing
  main.tsx       Entry point
```

## Roles

- **Worker**: Browses events, applies for jobs, tracks applications, manages profile.
- **Organizer**: Creates events, manages applicants, views dashboard analytics.
- **Admin**: Full platform control — manages all events, users, applications, and site content. Admin dashboard is admin-only.
