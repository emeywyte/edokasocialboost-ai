# SocialBoost AI — Ultimate Advanced Edition

This is an upgraded Next.js starter for the SocialBoost AI project. It is a responsive website and installable Progressive Web App (PWA), with a local-first draft workspace, universal post composer, AI caption optimization endpoint, platform connection centre UI, and a PostgreSQL data model.

## What works in this starter
- Responsive creator dashboard for desktop and mobile.
- PWA manifest and service worker for app-shell caching.
- Offline draft creation, editing and local browser persistence.
- Local publishing queue (queueing is not the same as publishing).
- Universal composer with destination selection.
- AI optimization endpoint using OpenAI when `OPENAI_API_KEY` is configured.
- Safe fallback recommendations when no AI key is configured.
- Platform connection centre UI and integration-ready account schema.
- Health endpoint at `/api/health`.

## Important integration status
The Connect buttons are UI scaffolding, not live OAuth connections. Direct publishing is not enabled yet. Each social network requires its own developer application, OAuth consent, approved scopes, token storage, platform-specific media handling and API compliance. Never collect users' social passwords. Do not assume every network supports every post type or third-party publishing.

Before production, implement:
1. Authentication and account ownership (e.g. Auth.js or a managed identity provider).
2. OAuth routes separately for each approved platform.
3. Server-side encrypted token storage and refresh/revocation.
4. Media storage (e.g. S3-compatible object storage); do not rely on local filesystem on serverless hosting.
5. Per-platform publishing adapters and upload status callbacks.
6. Persistent post scheduling with a worker/queue (e.g. Redis + BullMQ or managed job service).
7. Rate limits, audit logs, CSRF protection, validation, monitoring and privacy controls.
8. Trend ingestion from official/approved APIs and scheduled sources.
9. Automated tests and staging environment before enabling unattended updates.

## Run locally
Requirements: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env.local
# Add OPENAI_API_KEY if you want live AI optimization
npm run dev
```

Open http://localhost:3000

Build check:
```bash
npm run build
```

## Database
A PostgreSQL schema is included in `prisma/schema.prisma`. Configure `DATABASE_URL`, then run:

```bash
npx prisma generate
npx prisma db push
```

The current UI intentionally stores drafts in browser localStorage so the offline workflow can be tested before authentication and database sync are added.

## Deploy
Recommended first deployment: Vercel (native Next.js support).
1. Push this project to a GitHub repository.
2. Import the repository into Vercel.
3. Framework preset: Next.js; build command: `npm run build`.
4. Add `OPENAI_API_KEY` and `OPENAI_MODEL` in project environment variables if using AI.
5. Deploy and test `/api/health`.
6. Add a managed PostgreSQL database before enabling persistent user accounts.

Render can also host the app as a Node web service with build command `npm install && npm run build` and start command `npm start`. Set `NODE_ENV=production`.

## Offline limitations
The PWA caches the application shell and saves drafts locally in the browser. Offline mode cannot provide live AI inference through OpenAI, current trend discovery, remote analytics, OAuth, cloud media upload or actual social publishing. A queued item is only a local queued item until an online publishing worker and platform adapters are implemented. Browser background sync is not guaranteed on every device, so the app should synchronize when opened or when connectivity returns.

## Automatic trend/software updates
Trend and strategy data can be refreshed by scheduled backend jobs once approved sources are connected. Software updates should use CI tests, staged rollout, monitoring and rollback. Do not allow an AI model to deploy arbitrary code directly to production.
