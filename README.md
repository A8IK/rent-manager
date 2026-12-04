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

---

## Local development

```bash
npm install
cp .env.example .env.local   # then fill in values
npm run dev
```

Open http://localhost:3000. On first visit it asks you to create the admin account.

### Required env vars
| Name | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Random string for signing session tokens (`openssl rand -hex 48`) |
| `RESEND_API_KEY` | API key from resend.com (free tier) |
| `RESEND_FROM` | `"Name <you@example.com>"` — use `onboarding@resend.dev` until a domain is verified |
| `APP_URL` | Public base URL — used in password reset links |

---

## Free hosting — step by step

### 1. MongoDB Atlas (free)
1. Sign up at https://cloud.mongodb.com.
2. Create a free **M0** cluster (any region).
3. **Database Access** → add a user with a password.
4. **Network Access** → add IP `0.0.0.0/0` (allow from anywhere — required for Vercel).
5. **Clusters → Connect → Drivers** → copy the connection string.
6. Replace `<password>` and append `/rent-manager` as the database name.

### 2. Resend (free)
1. Sign up at https://resend.com.
2. Go to **API Keys** → create one and copy it.
3. For now, use `onboarding@resend.dev` as `RESEND_FROM`. The password-reset email will arrive from that address. To send from your own domain, add and verify it in Resend.

### 3. Push to GitHub
```bash
cd rent-manager
git init
git add .
git commit -m "Initial commit"
# Create a new empty repo on github.com, then:
git branch -M main
git remote add origin git@github.com:YOUR_USER/rent-manager.git
git push -u origin main
```

### 4. Deploy to Vercel (free)
1. Go to https://vercel.com, sign in with GitHub, click **Add New → Project**.
2. Select the `rent-manager` repo. Vercel auto-detects Next.js.
3. Expand **Environment Variables** and add all 5 from `.env.example`.
   - `APP_URL` should be your Vercel URL (e.g. `https://rent-manager-yourname.vercel.app`). You can leave it blank for the first deploy and add it afterwards.
4. Click **Deploy**.
5. Open the deployed URL — the first visit will prompt you to create the admin account.

### 5. (Optional) Custom domain
In Vercel → **Settings → Domains** → add your domain. Free with any domain you own.

---

## Notes
- The admin account is created the first time anyone visits `/login`. After that, the setup form disappears.
- Rotating `JWT_SECRET` in Vercel invalidates all existing sessions — useful if you suspect a leak.
- The electricity rate on old records is **frozen** — changing the rate in Settings only affects new records. Old totals stay historically correct.
- Deleting a flat with existing records is blocked. Archive it instead (toggles `active` to false).
# rent-manager
