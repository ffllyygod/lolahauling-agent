import { z } from "zod";
import { isTeam } from "@/lib/auth";
import { getEnquiry } from "@/lib/db";
import { readPhoto } from "@/lib/photos";

export async function GET(_: Request, { params }: { params: Promise<{ id: string; index: string }> }) {
  if (!(await isTeam())) return new Response("Not allowed", { status: 401 });
  const { id, index } = await params;
  if (!z.uuid().safeParse(id).success) return new Response("Not found", { status: 404 });
  const pathname = (await getEnquiry(id))?.photos[Number(index)];
  const photo = pathname ? await readPhoto(pathname) : null;
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(photo), {
    headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600" },
  });
}
