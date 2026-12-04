# Rent Manager

A simple, responsive building rent record manager. Single admin, dark mode, free to host.

## Stack
- Next.js 16 (App Router) + TypeScript + Tailwind v4
- MongoDB via Mongoose
- JWT sessions in HttpOnly cookies
- Resend for password reset email
- next-themes for dark mode

## Features
- Login with email + password (first run = one-time setup form)
- Forgot password → email reset link (1-hour expiry)
- Change password while logged in
- **Flats** — create, edit, archive, delete (delete blocked if the flat has records)
- **Records** — add monthly bill per flat; auto-fills previous reading, carries forward any unpaid balance
- Live total calculation: `(present − prev) × rate + water + rent + service + others + carried-over`
- Payment status (paid / partial / unpaid) derived automatically from `paidAmount` vs `total`
- Filters by month, year, flat, status
- Dashboard with totals and monthly summary
- Settings — building name, electricity rate, default service charge
- Fully responsive — tables collapse into cards on mobile
- Dark / light / system theme toggle


