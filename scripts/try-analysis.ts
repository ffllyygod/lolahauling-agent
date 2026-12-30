/** Runs the analysis on local photos: npx tsx --env-file=.env.local scripts/try-analysis.ts "message" photo.jpg ... */
import { readFileSync } from "node:fs";
import { company } from "../config/company";
import { analyse } from "../lib/analysis";
import { scoreJob } from "../lib/score";

const [description, ...files] = process.argv.slice(2);
analyse({ description, jobType: "Residential", zip: "75201" }, files.map((f) => new Uint8Array(readFileSync(f)))).then(
  (a) => console.log(JSON.stringify({ ...a, score: scoreJob(a, company.prices) }, null, 1)),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
