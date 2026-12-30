import { Pool } from "pg";
import type { Analysis } from "./types";

const globalForPool = globalThis as unknown as { pool?: Pool };
const pool = (globalForPool.pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 5 }));

export const STATUSES = ["new", "called", "booked", "lost"] as const;
export type Status = (typeof STATUSES)[number];
export type AnalysisState = "pending" | "done" | "failed" | "skipped";

/** Only samples have one: the free-licence photos must show their author. */
export type PhotoCredit = { author: string; licence: string; licenceUrl: string; source: string };

export type EnquiryRow = {
  id: string;
  createdAt: Date;
  name: string;
  phone: string;
  zip: string;
  email: string | null;
  jobType: string;
  description: string;
  photos: string[];
  analysis: Analysis | null;
  analysisState: AnalysisState;
  status: Status;
  finalPrice: number | null;
  isSample: boolean;
  photoCredit: PhotoCredit | null;
};

const COLUMNS = `id, created_at as "createdAt", name, phone, zip, email, job_type as "jobType", description, photos,
  analysis, analysis_state as "analysisState", status, final_price as "finalPrice", is_sample as "isSample", photo_credit as "photoCredit"`;

export async function setupDatabase() {
  await pool.query(`
    create table if not exists enquiries (
      id uuid primary key default gen_random_uuid(),
      created_at timestamptz not null default now(),
      name text not null,
      phone text not null,
      zip text not null,
      email text,
      job_type text not null,
      description text not null,
      photos jsonb not null default '[]',
      analysis jsonb,
      analysis_state text not null default 'pending',
      status text not null default 'new',
      final_price integer,
      is_sample boolean not null default false,
      ip_hash text
    );
    alter table enquiries add column if not exists photo_credit jsonb;
    create index if not exists enquiries_created_at on enquiries (created_at);
  `);
}

export type NewEnquiry = Pick<EnquiryRow, "name" | "phone" | "zip" | "email" | "jobType" | "description">;

export async function insertEnquiry(e: NewEnquiry, ipHash: string): Promise<string> {
  const { rows } = await pool.query(
    `insert into enquiries (name, phone, zip, email, job_type, description, ip_hash) values ($1,$2,$3,$4,$5,$6,$7) returning id`,
    [e.name, e.phone, e.zip, e.email, e.jobType, e.description, ipHash],
  );
  return rows[0].id;
}

export async function recentCounts(ipHash: string) {
  const { rows } = await pool.query(
    `select count(*) filter (where ip_hash = $1 and created_at > now() - interval '1 hour')::int as "fromIp",
            count(*) filter (where not is_sample)::int as "today"
     from enquiries where created_at > now() - interval '1 day'`,
    [ipHash],
  );
  return rows[0] as { fromIp: number; today: number };
}

export async function getEnquiry(id: string): Promise<EnquiryRow | null> {
  const { rows } = await pool.query(`select ${COLUMNS} from enquiries where id = $1`, [id]);
  return rows[0] ?? null;
}

export async function listEnquiries(): Promise<EnquiryRow[]> {
  const { rows } = await pool.query(`select ${COLUMNS} from enquiries order by created_at desc limit 300`);
  return rows;
}

export async function setPhotos(id: string, photos: string[]) {
  await pool.query(`update enquiries set photos = $2 where id = $1`, [id, JSON.stringify(photos)]);
}

export async function setAnalysis(id: string, state: AnalysisState, analysis: Analysis | null) {
  await pool.query(`update enquiries set analysis_state = $2, analysis = $3 where id = $1`, [id, state, analysis && JSON.stringify(analysis)]);
}

export async function setStatus(id: string, status: Status, finalPrice: number | null) {
  await pool.query(`update enquiries set status = $2, final_price = $3 where id = $1`, [id, status, finalPrice]);
}

type Sample = NewEnquiry & Pick<EnquiryRow, "photos" | "photoCredit" | "analysis"> & { hoursAgo: number };

/** Swaps all sample rows in one step and returns the photo paths that are no longer used. */
export async function replaceSamples(samples: Sample[]): Promise<string[]> {
  const client = await pool.connect();
  try {
    await client.query("begin");
    const { rows } = await client.query(`delete from enquiries where is_sample returning photos`);
    for (const s of samples) {
      await client.query(
        `insert into enquiries (name, phone, zip, email, job_type, description, photos, photo_credit, analysis, analysis_state, is_sample, created_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,'done',true, now() - make_interval(hours => $10))`,
        [s.name, s.phone, s.zip, s.email, s.jobType, s.description, JSON.stringify(s.photos), s.photoCredit && JSON.stringify(s.photoCredit), JSON.stringify(s.analysis), s.hoursAgo],
      );
    }
    await client.query("commit");
    return rows.flatMap((r) => r.photos as string[]);
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}

export const closeDatabase = () => pool.end();
