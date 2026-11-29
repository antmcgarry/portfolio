This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

See [Search visibility](docs/search-visibility.md) for SEO checks, canonical-domain
details and the remaining Google/Bing ownership-verification steps.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

Set these server environment variables before deploying the contact form.

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | A sending-only Resend key restricted to your verified sending domain |
| `RESEND_FROM` | The verified sender address |
| `RESEND_TO` | The address that receives contact messages |
| `UPSTASH_REDIS_REST_URL` | The HTTPS REST endpoint for the contact rate-limit database |
| `UPSTASH_REDIS_REST_TOKEN` | The database REST token with write access |

The Vercel Marketplace integration can supply the Redis variables as
`KV_REST_API_URL` and `KV_REST_API_TOKEN`.

The contact form returns `503` while its mail service or rate-limit configuration is
missing, or while Redis is unavailable. The site and CV download continue to work.
The rate limiter allows five send attempts per client IP in a 10-minute window
and 50 send attempts across the whole deployment environment in a 24-hour window.
Use separate credentials for previews and production.

In Vercel Firewall, restrict `POST /api/contact` to five requests per IP per
10 minutes with the `429` action. This blocks excess traffic before it runs the
function. Remove the obsolete Resend credentials from GitHub Actions once the
GitHub Pages workflow is retired.

The production CSP uses per-request script nonces and renders the homepage on each
request. Set `CSP_REPORT_ONLY=1` on a preview deployment to evaluate the policy in
the browser console before enforcing it there.

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
