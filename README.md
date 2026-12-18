# DORA Resilience Simulator

Corporate training web app for **Days 1, 3 and 4** of an EU Digital Operational Resilience Act (Regulation (EU) 2022/2554) workshop. Session-code multi-tenant cohorts, Neon Postgres, Prisma, Next.js App Router, Tailwind CSS v4, shadcn/ui + Magic UI + Animate UI + Aceternity polish.

> Practical training guidance only — not legal advice. TLPT/TIBER-EU content is framing only; specialist testers required where mandated.

## Quick start

```bash
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and enter demo code **`DORA-KL-01`**.

### Environment

Copy `.env.example` to `.env` and set Neon URLs:

```env
DATABASE_URL="postgresql://…-pooler.…/neondb?sslmode=require"
DIRECT_URL="postgresql://….…/neondb?sslmode=require"
```

## Modules

| Route | Purpose |
|-------|---------|
| `/` | Session code entry |
| `/sessions/[code]` | Trainer lobby, day switcher, KPI strip, exports |
| `/sessions/[code]/day-1` | Pillar & RACI mapper + CSV for Day 5 remediation |
| `/sessions/[code]/day-3` | Incident classification engine + authority report drafts |
| `/sessions/[code]/day-4` | Register of Information, Article 30, exit readiness |

Export evidence: `GET /api/sessions/[code]/export?format=json|csv`

## Classroom projection

Use the **Projector** toggle in the header to switch from dark classroom theme to high-contrast light mode.

## Trainer

Arwin Kumar Sivakumar — Days 1, 3 & 4 delivery (HRD Corp TTT; Arwindpianist Multimedia & Consulting).
