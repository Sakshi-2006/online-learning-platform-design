# Online Learning Platform

A modern online learning platform for browsing courses, enrolling, completing lessons, tracking progress, managing a wishlist, and receiving course recommendations.

## Live Application

[Open the live app](https://online-learning-platform-design.vercel.app)

## Features

- Browse and search the course catalog
- Filter courses by difficulty level
- View course details, lessons, and curriculum
- Create an account and sign in
- Enroll in courses
- Complete lessons and track learning progress
- Add courses to a wishlist
- Submit course ratings
- View personalized course recommendations
- Responsive, accessible interface

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Better Auth
- Drizzle ORM
- PostgreSQL
- Vercel Analytics
- shadcn/ui and Base UI

## Getting Started

### Prerequisites

- Node.js 20 or later
- pnpm
- A PostgreSQL database

### Installation

1. Clone the repository:

```bash
git clone https://github.com/Sakshi-2006/online-learning-platform-design.git
cd online-learning-platform-design
```

2. Install dependencies:

```bash
pnpm install
```

3. Configure the required environment variables for authentication and PostgreSQL.

4. Start the development server:

```bash
pnpm dev
```

5. Open `http://localhost:3000` in your browser.

## Available Scripts

- `pnpm dev` — Start the development server
- `pnpm build` — Create a production build
- `pnpm start` — Start the production server

## Project Structure

```text
app/          Next.js routes and pages
components/   Reusable UI and feature components
lib/          Data access, authentication, and utilities
public/       Static assets
```

## Deployment

The application is deployed on Vercel:

https://online-learning-platform-design.vercel.app
