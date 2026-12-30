import { del, get, put } from "@vercel/blob";

export const MAX_PHOTOS = 6;
export const MAX_PHOTO_BYTES = 1_000_000;

/** The browser always converts to JPEG, so anything else did not come from our form. */
export const isJpeg = (b: Uint8Array) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;

export async function savePhotos(enquiryId: string, photos: Uint8Array[]): Promise<string[]> {
  const saved = await Promise.all(
    photos.map((p, i) =>
      put(`enquiries/${enquiryId}/${i}.jpg`, Buffer.from(p), { access: "private", contentType: "image/jpeg", addRandomSuffix: true }),
    ),
  );
  return saved.map((b) => b.pathname);
}

export async function deletePhotos(pathnames: string[]) {
  if (pathnames.length) await del(pathnames);
}

export async function readPhoto(pathname: string): Promise<Uint8Array | null> {
  const result = await get(pathname, { access: "private" });
  if (result?.statusCode !== 200) return null;
  return new Uint8Array(await new Response(result.stream).arrayBuffer());
}
