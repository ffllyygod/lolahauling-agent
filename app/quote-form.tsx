"use client";

import { useEffect, useRef, useState } from "react";

const MAX_PHOTOS = 6;
const MAX_SIDE = 1400;

/** Shrinks a phone photo (often 5 MB+) to roughly 250 KB. Also strips location data. */
async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  for (const quality of [0.78, 0.5]) {
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (blob && blob.size < 700_000) return blob;
  }
  throw new Error("Photo could not be shrunk");
}

type Photo = { blob: Blob; url: string };

export function QuoteForm({ phoneDisplay, phoneHref, isDemo }: { phoneDisplay: string; phoneHref: string; isDemo: boolean }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "adding" | "sending" | "sent">("idle");
  const doneRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (state === "sent") doneRef.current?.focus();
  }, [state]);

  async function addPhotos(files: File[]) {
    setMessage("");
    setState("adding");
    const room = MAX_PHOTOS - photos.length;
    const results = await Promise.allSettled(files.slice(0, room).map(shrink));
    const added = results.flatMap((r) => (r.status === "fulfilled" ? [{ blob: r.value, url: URL.createObjectURL(r.value) }] : []));
    setPhotos((current) => [...current, ...added].slice(0, MAX_PHOTOS));
    if (results.some((r) => r.status === "rejected")) setMessage("One photo could not be opened. Try a JPG or a screenshot of it.");
    else if (files.length > room) setMessage(`Only the first ${MAX_PHOTOS} photos were added.`);
    setState("idle");
  }

  function removePhoto(photo: Photo) {
    URL.revokeObjectURL(photo.url);
    setPhotos((current) => current.filter((p) => p !== photo));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    photos.forEach((p, i) => form.append("photos", p.blob, `${i}.jpg`));
    setMessage("");
    setState("sending");
    try {
      const response = await fetch("/api/enquiries", { method: "POST", body: form });
      if (response.ok) return setState("sent");
      const body = await response.json().catch(() => null);
      setMessage(body?.error ?? "Your request did not go through. Please try again or call us.");
    } catch {
      setMessage("No connection. Please check your internet and try again.");
    }
    setState("idle");
  }

  if (state === "sent") {
    return (
      <section className="sent">
        <h2 ref={doneRef} tabIndex={-1}>
          Got it. Thank you.
        </h2>
        <p>{isDemo ? "This is a demo, so nobody will call. The request now appears on the team's list." : "We'll look at your request and call you back with a price."}</p>
        {!isDemo && (
          <p>
            In a hurry? Call <a href={`tel:${phoneHref}`}>{phoneDisplay}</a>
          </p>
        )}
      </section>
    );
  }

  return (
    <form onSubmit={submit}>
      <fieldset className="photos">
        <legend>Photos</legend>
        <p className="hint">Up to {MAX_PHOTOS}. One wide shot plus anything big or heavy works best.</p>
        <div className="photo-grid">
          {photos.map((p, i) => (
            <div key={p.url} className="photo">
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
              <img src={p.url} alt={`Photo ${i + 1}`} />
              <button type="button" onClick={() => removePhoto(p)} aria-label={`Remove photo ${i + 1}`}>
                ×
              </button>
            </div>
          ))}
          {photos.length < MAX_PHOTOS && (
            <label className="add-photo">
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={state !== "idle"}
                onChange={(e) => {
                  const files = [...(e.target.files ?? [])];
                  e.target.value = "";
                  if (files.length) void addPhotos(files);
                }}
              />
              {state === "adding" ? "Adding…" : photos.length ? "Add more" : "Add photos"}
            </label>
          )}
        </div>
      </fieldset>

      <label>
        What needs to go?
        <textarea name="description" rows={4} required maxLength={3000} placeholder="Old couch, washer, about 10 boxes. Second floor, no elevator." />
      </label>
      <div className="pair">
        <label>
          Name
          <input name="name" autoComplete="name" required maxLength={100} />
        </label>
        <label>
          Phone
          <input name="phone" type="tel" autoComplete="tel" required maxLength={30} />
        </label>
      </div>
      <div className="pair">
        <label>
          Zip code
          <input name="zip" inputMode="numeric" autoComplete="postal-code" required pattern="\d{5}" title="5-digit zip code" />
        </label>
        <label>
          Email (optional)
          <input name="email" type="email" autoComplete="email" maxLength={200} />
        </label>
      </div>
      <fieldset className="job-type">
        <legend>Type of job</legend>
        <label>
          <input type="radio" name="jobType" value="Residential" defaultChecked /> Home
        </label>
        <label>
          <input type="radio" name="jobType" value="Commercial" /> Business
        </label>
      </fieldset>

      <p className="form-message" role="alert">
        {message}
      </p>
      <button className="primary" disabled={state !== "idle"}>
        {state === "sending" ? "Sending…" : "Get my free quote"}
      </button>
    </form>
  );
}
