# SocialBoost AI

A deployable Next.js app for ethical, organic social media content and SEO optimisation.

## Included
- Platform-aware content generator for Instagram, TikTok, YouTube, Facebook, LinkedIn and X.
- Captions, hooks, titles, descriptions, keyword and hashtag suggestions.
- Organic growth checklist and practical playbook.
- Built-in fallback generator works without an API key.
- Optional server-side OpenAI integration. The API key is never exposed to the browser.

## Requirements
- Node.js 18.17+ (Node 20 LTS recommended)
- npm
- Optional OpenAI API key for AI-generated suggestions.

## Run locally
1. Install Node.js from https://nodejs.org/
2. Extract this project.
3. Open a terminal in the `socialboost-ai` folder.
4. Run `npm install`
5. Copy `.env.example` to `.env.local`.
6. Add your key to `OPENAI_API_KEY` if you have one. Leave it blank to use built-in generation.
7. Run `npm run dev`
8. Visit http://localhost:3000

## Deploy to Vercel
1. Create a GitHub repository named `socialboost-ai`.
2. Upload the contents of this folder (not the outer ZIP) to the repository.
3. Sign in at https://vercel.com/ and choose **Add New → Project**.
4. Import the `socialboost-ai` GitHub repository.
5. Framework preset should detect **Next.js**. Keep the default build command `next build`.
6. In **Environment Variables**, add `OPENAI_API_KEY` and optionally `OPENAI_MODEL` (`gpt-4o-mini`). Do not add the key as a `NEXT_PUBLIC_` variable.
7. Click **Deploy**. Vercel will provide a live URL.
8. After future GitHub pushes, Vercel automatically redeploys.

## API
`POST /api/generate`
JSON body:
```json
{"topic":"beginner volleyball drills","platform":"YouTube","goal":"Reach new audiences","tone":"Helpful and engaging"}
```
Returns a content package. If no key is configured, the built-in generator responds with `aiPowered:false`.

## Important scope and production notes
This starter is a working content/SEO assistant, not a service that directly increases account likes, followers, views or watch time. It does not automate engagement or connect to social accounts. Social analytics shown by the app are not fabricated; account analytics integrations, publishing, user accounts, saved projects, billing and team features require additional implementation and platform/API approvals.
Use official platform APIs and respect each platform's terms, privacy rules and rate limits when adding account connections.
