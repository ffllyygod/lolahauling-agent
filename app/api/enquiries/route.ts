import { after } from "next/server";
import { z } from "zod";
import { hashIp } from "@/lib/auth";
import { insertEnquiry, recentCounts, setAnalysis, setPhotos } from "@/lib/db";
import { isJpeg, MAX_PHOTO_BYTES, MAX_PHOTOS, savePhotos } from "@/lib/photos";
import { processEnquiry } from "@/lib/process";

export const maxDuration = 120;

const MAX_PER_IP_PER_HOUR = 8;
/** Above this, enquiries are still saved but not sent to the AI, which caps the daily bill. */
const MAX_ANALYSED_PER_DAY = 100;

const formSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((v) => /^\d{10,15}$/.test(v.replace(/[\s().+-]/g, "")), "Please enter a full phone number"),
  zip: z.string().trim().regex(/^\d{5}$/, "Please enter a 5-digit zip code"),
  email: z.union([z.literal(""), z.email("Please check the email address").max(200)]),
  jobType: z.enum(["Residential", "Commercial"]),
  description: z.string().trim().min(3, "Please tell us what needs to go").max(3000),
});

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  if (!form) return fail("Something went wrong. Please try again.", 400);

  const parsed = formSchema.safeParse(Object.fromEntries(["name", "phone", "zip", "email", "jobType", "description"].map((k) => [k, form.get(k) ?? ""])));
  if (!parsed.success) return fail(parsed.error.issues[0].message, 400);

  const files = form.getAll("photos").filter((f) => f instanceof File);
  if (files.length > MAX_PHOTOS) return fail(`Please add up to ${MAX_PHOTOS} photos`, 400);
  if (files.some((f) => f.size > MAX_PHOTO_BYTES)) return fail("One of the photos is too large", 400);
  const photos = await Promise.all(files.map(async (f) => new Uint8Array(await f.arrayBuffer())));
  if (!photos.every(isJpeg)) return fail("One of the photos could not be read", 400);

  const ipHash = hashIp(request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown");
  const counts = await recentCounts(ipHash);
  if (counts.fromIp >= MAX_PER_IP_PER_HOUR) return fail("Too many requests. Please call us instead.", 429);

  // Save the lead first. Photo or AI trouble after this point must not lose it.
  const id = await insertEnquiry({ ...parsed.data, email: parsed.data.email || null }, ipHash);
  try {
    if (photos.length) await setPhotos(id, await savePhotos(id, photos));
  } catch (error) {
    console.error(`Could not store photos for enquiry ${id}:`, error);
  }

  if (counts.today >= MAX_ANALYSED_PER_DAY) await setAnalysis(id, "skipped", null);
  else after(() => processEnquiry(id, photos));

  return Response.json({ ok: true }, { status: 201 });
}
