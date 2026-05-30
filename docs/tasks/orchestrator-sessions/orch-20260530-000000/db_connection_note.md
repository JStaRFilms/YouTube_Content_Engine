# Database Connection Note

User created `.env.local` with PostgreSQL connection details.

Expected local connection:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/ytcontentengine?schema=public"
```

Build guidance:
- Do not add authentication yet.
- Do not perform destructive database operations without explicit approval.
- Prefer mocked/local state until a task explicitly requires DB persistence.
- If adding Prisma/Drizzle later, first inspect existing tables/schema or confirm the DB is empty/safe to use.
