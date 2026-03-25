# Arohak LMS

Learning Management System for Arohak — built with Next.js and PostgreSQL.

## Stack

- **Frontend + API**: Next.js 15 (App Router, API Routes)
- **Database**: PostgreSQL (via `pg`)
- **Auth**: JWT + bcrypt
- **Email**: Nodemailer (OTP verification)
- **Styling**: Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL running on port 5432

### Setup

```bash
cd nextapp
npm install
cp .env.example .env.local
# Edit .env.local with your DATABASE_URL and JWT_SECRET
npm run dev
```

App runs at `http://localhost:3000`

### Seed Admin User

```bash
cd nextapp
node scripts/create-admin.js
```

Admin credentials: `admin@arohak.com` / `Admin@123`

### Seed Courses

```bash
cd nextapp
node scripts/seed-courses.js
```

### Environment Variables

```
DATABASE_URL=postgresql://user:password@localhost:5432/lms
JWT_SECRET=your-secret-key
JWT_EXPIRE_DAYS=7
ALLOWED_EMAIL_DOMAIN=arohak.com
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
```

## Docker (PostgreSQL only)

```bash
docker-compose up -d
```

This starts only the PostgreSQL container. The Next.js app runs locally via `npm run dev`.
