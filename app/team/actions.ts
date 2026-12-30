"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { isTeam, logIn } from "@/lib/auth";
import { setStatus, STATUSES } from "@/lib/db";
import { processEnquiry } from "@/lib/process";

export async function logInAction(form: FormData) {
  redirect((await logIn(String(form.get("password") ?? ""))) ? "/team" : "/team?wrong=1");
}

const statusSchema = z.object({
  id: z.uuid(),
  status: z.enum(STATUSES),
  finalPrice: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().int().min(0).max(100_000).nullable()),
});

export async function setStatusAction(form: FormData) {
  if (!(await isTeam())) redirect("/team");
  const { id, status, finalPrice } = statusSchema.parse({ id: form.get("id"), status: form.get("status"), finalPrice: form.get("finalPrice") });
  await setStatus(id, status, status === "booked" ? finalPrice : null);
  revalidatePath("/team");
}

export async function retryAction(form: FormData) {
  if (!(await isTeam())) redirect("/team");
  await processEnquiry(z.uuid().parse(form.get("id")));
  revalidatePath("/team");
}
