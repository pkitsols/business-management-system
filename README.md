# Feed Unit & Petrol Pump Management Demo

This is a Next.js demo app for a single-dashboard management system covering:

- Feed Unit: partners investment, ingredients purchase, feed production, cash/credit sales, expenses, stock summary.
- Petrol Pump: petrol/diesel purchase, machine left/right readings, liters sold auto-calculation, cash/regular credit/temporary credit, expenses, stock summary.
- Staff: staff list and monthly salary.
- Reports: daily report, overall/monthly summary, print screen, audit/change log.
- Access: demo admin and staff login.

## Demo logins

Admin:
- Email: `admin@demo.com`
- Password: `admin123`

Staff:
- Email: `staff@demo.com`
- Password: `staff123`

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploy on Vercel

1. Upload this project to GitHub.
2. Open Vercel and click **New Project**.
3. Import the GitHub repo.
4. Framework will be detected as **Next.js**.
5. Click **Deploy**.

## Important note

This is a demo using browser `localStorage`, so data is saved in the browser only. For the final client system, connect a real database such as Supabase or Neon PostgreSQL and add server-side authentication, permission rules, PDF/Excel exports, backup, and invoice/receipt printing.
