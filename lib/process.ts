import { analyse } from "./analysis";
import { getEnquiry, setAnalysis } from "./db";
import { readPhoto } from "./photos";

/** Analyses a saved enquiry. Failure is recorded, never thrown: the lead stays on the team's list. */
export async function processEnquiry(id: string, inMemoryPhotos?: Uint8Array[]) {
  try {
    const enquiry = await getEnquiry(id);
    if (!enquiry) return;
    const photos = inMemoryPhotos ?? (await Promise.all(enquiry.photos.map(readPhoto))).filter((p) => p !== null);
    const { description, jobType, zip } = enquiry;
    await setAnalysis(id, "done", await analyse({ description, jobType, zip }, photos));
  } catch (error) {
    console.error(`Analysis failed for enquiry ${id}:`, error instanceof Error ? error.message : error);
    await setAnalysis(id, "failed", null).catch((e) => console.error(`Could not record failure for ${id}:`, e));
  }
}
