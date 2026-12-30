# Hauler enquiry ranking

Helps a junk removal team decide which quote request to call first.

Customers send a message and photos from the front page. AI lists what is in them, the code works out what the job is worth, and the team sees the best jobs on top.

**Demo:** https://lolohauling-agent.vercel.app (the team list needs a password)

> This is a demo built for Lolo Hauling. It is not their official site. The sample requests are made up and the prices are estimates.

## How it works

1. On the front page, a customer says what needs to go and can add up to 6 photos.
2. The request is saved before the AI runs, so a failed AI call never loses a lead.
3. The AI describes the job: items, condition, resale price, truck space, access problems and urgency.
4. Plain code turns that into dollars and ranks the list. The AI never sets the rank.

```
job worth = hauling fee + (resale price × condition) − dump, visit and labour cost
```

The team list also shows:

- extra fees for pianos, hot tubs, fridges and very heavy items
- items the company does not accept, such as paint, oil and chemicals
- valuable items the customer should be told about before removal
- unclear or failed requests, under "Needs a look"

Customers never see the job worth or resale prices.

## Run it

You need Node.js 22 or later and a Vercel project with a Postgres database, a private Blob store and AI Gateway credit.

```bash
npm install
npx vercel link
npx vercel env pull .env.local   # then add TEAM_PASSWORD, see .env.example
npm run seed                     # creates the table and sample requests, costs a few cents of AI credit
npm run dev
```

Open http://localhost:3000 for the front page and http://localhost:3000/team for the ranked list.

Run the scoring tests:

```bash
npm test
```

Try the AI on your own photos:

```bash
npx tsx --env-file=.env.local scripts/try-analysis.ts "Old sofa and a fridge" photo1.jpg photo2.jpg
```

## Set it up for another company

Change the name, phone and prices in `config/company.ts`, and the front page text, reviews and hours in `config/site.ts`. The rules for what is not accepted are in `lib/analysis.ts`.

## Where things are

| Path | What it does |
|---|---|
| `config/company.ts` | Company name, phone and prices |
| `config/site.ts` | Front page text, services, reviews and hours |
| `lib/analysis.ts` | AI instructions and model call |
| `lib/score.ts` | Job worth and ranking |
| `lib/db.ts`, `lib/photos.ts` | Database and private photo storage |
| `app/page.tsx`, `app/before-after.tsx` | Front page and before-and-after slider |
| `app/quote-form.tsx` | Quote form |
| `app/team/page.tsx` | Ranked team list |
| `scripts/seed.ts` | Sample requests |

Built with Next.js, the AI SDK, Claude through Vercel AI Gateway, Neon Postgres and Vercel Blob.

## Photo credits

The front page expects the company's own photos in `public/lolo/`. They belong to Lolo Hauling, so they are not in this repo.

The sample photos are from Wikimedia Commons. See [samples/CREDITS.md](samples/CREDITS.md).
