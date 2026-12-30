/**
 * Creates the table and replaces the sample enquiries. Real enquiries are never touched.
 * Every sample is assessed by the real AI, so running this costs a few cents.
 */
import { readFileSync } from "node:fs";
import { analyse } from "../lib/analysis";
import { closeDatabase, replaceSamples, setupDatabase, type PhotoCredit } from "../lib/db";
import { deletePhotos, savePhotos } from "../lib/photos";

const LICENCES = {
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
  "Public domain": "https://creativecommons.org/publicdomain/mark/1.0/",
};
const credit = (author: string, licence: keyof typeof LICENCES, file: string): PhotoCredit => ({
  author,
  licence,
  licenceUrl: LICENCES[licence],
  source: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`,
});

// 555-01xx numbers are reserved for fiction. Every photo needs a credit.
const samples: { name: string; n: string; zip: string; hoursAgo: number; jobType?: string; description: string; photo?: { file: string; credit: PhotoCredit } }[] = [
  { name: "Pat Example", n: "10", zip: "75204", hoursAgo: 1, description: "One old chair, sitting outside. Can you take it?",
    photo: { file: "chair", credit: credit("Fumikas Sagisavas", "CC0", "Abandoned gray sofa.jpg") } },
  { name: "Robin Sample", n: "12", zip: "75062", hoursAgo: 3, description: "Please clear this whole garage, everything goes. We hand over the keys on Friday.",
    photo: { file: "garage", credit: credit("Garage2020", "CC BY-SA 4.0", "Gregrage canadiana garage 2023.jpg") } },
  { name: "Alex Demo", n: "13", zip: "75115", hoursAgo: 9, description: "Cleaning out my grandfather's barn. Everything in the photo has to go, no rush.",
    photo: { file: "barn", credit: credit("Moyan Brenn", "CC BY 2.0", "Chaos (6930838882).jpg") } },
  { name: "Sam Placeholder", n: "11", zip: "75025", hoursAgo: 6, description: "Just the piano. The other things in the room are staying. Ground floor, wide door.",
    photo: { file: "piano", credit: credit("Heylenny", "CC BY-SA 4.0", "Old upright brown piano IMG1471.jpg") } },
  { name: "Casey Test", n: "14", zip: "75001", hoursAgo: 2, jobType: "Commercial", description: "Three old fridges behind our building. None of them work. Need them gone today.",
    photo: { file: "fridges", credit: credit("ŠJů", "CC BY 4.0", "Řehenice-Babice, lednice s nápisem Lednice neberu.jpg") } },
  { name: "Morgan Madeup", n: "16", zip: "76065", hoursAgo: 20, description: "Rotten couch at the back of our land.",
    photo: { file: "couch", credit: credit("Dev Dharm Khalsa / NPS", "Public domain", "Abandoned couch at Nondalton (090e6763-8e46-4a81-967d-6bc4fe30abde).jpg") } },
  { name: "Jamie Fictional", n: "15", zip: "75150", hoursAgo: 5, description: "need stuff gone pls call" },
];

async function main() {
  await setupDatabase();
  // Assess everything first: if the AI fails, the current samples stay as they are.
  const ready = await Promise.all(
    samples.map(async ({ name, n, zip, hoursAgo, jobType = "Residential", description, photo }) => {
      const bytes = photo ? [new Uint8Array(readFileSync(`samples/${photo.file}.jpg`))] : [];
      const analysis = await analyse({ description, jobType, zip }, bytes);
      return { name: `${name} (sample)`, phone: `214-555-01${n}`, zip, email: null, jobType, description, hoursAgo, analysis, photoCredit: photo?.credit ?? null, bytes, file: photo?.file };
    }),
  );
  const rows = await Promise.all(ready.map(async ({ bytes, file, ...row }) => ({ ...row, photos: file ? await savePhotos(`sample-${file}`, bytes) : [] })));
  await deletePhotos(await replaceSamples(rows));
  console.log(`Table ready, ${rows.length} sample enquiries in place.`);
}
main().then(closeDatabase, async (e) => {
  console.error(e);
  await closeDatabase();
  process.exit(1);
});
