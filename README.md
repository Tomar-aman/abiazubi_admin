# UniRegional – Admin panel

Admin panel for super admins and company users.

Stack: Next.js 16, React 19, MUI 9, TypeScript. Languages: English (default) and German, switched with the EN/DE toggle.

Backend: https://github.com/Tomar-aman/uniregional_backend

## Run

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=<backend URL>, baked in at build time
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

The panel renders in the browser only. The session token is stored in `localStorage`.

## Pages

**Super admin**
- Dashboard
- Company accounts: logins with a typed or generated password, welcome e-mail, QR code and login URL
- Companies, Jobs
- Job types, Industries, Cities
- Admins
- Settings: own password and SMTP

**Company user**
- My company
- My jobs
- Settings: own password

All lists can show deleted items ("Show deleted") and restore them.

Texts are written in English in the code. German translations live in `src/lib/de.ts`.
