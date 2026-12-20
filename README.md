# PitchMint

Turn a prospect's outdated website into a personalized redesign pitch.
Built Dec 2026 for Hackmas by Context.dev. New product, $0 build.

## Run
Static landing in public/, serverless API in api/generate.js, engine in lib/generate.js.
Deploy folder to Vercel. Set env CONTEXT_DEV_API_KEY (Context.dev dashboard, server-side only, never commit).
Without key: Context.dev keyless scrape attempted first, direct-fetch fallback labelled in output.

## Test
npm test · npm run samples
