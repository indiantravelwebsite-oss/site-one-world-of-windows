/** The admin page's reads and status updates, as the vectis_admin role (db/enquiries.sql). */
import { ADMIN_DATABASE_URL } from 'astro:env/server';
import type { Answers } from './trip-questions';

export const STATUSES = ['new', 'contacted', 'quoted', 'closed'] as const;
export type Status = (typeof STATUSES)[number];
export type Enquiry = {
  reference: string;
  received_at: string;
  status: Status;
  status_changed_at: string | null;
  notes: string;
  name: string;
  email: string;
  phone: string;
  places: { slug: string; name: string; country: string }[];
  activities: { id: string; slug: string; name: string }[];
  answers: Answers;
};

async function db() {
  if (!ADMIN_DATABASE_URL) return null;
  const { neon } = await import('@neondatabase/serverless');
  return neon(ADMIN_DATABASE_URL);
}
export const adminConfigured = () => !!ADMIN_DATABASE_URL;

export async function listEnquiries(status?: Status): Promise<Enquiry[]> {
  const sql = await db();
  if (!sql) return [];
  const rows = status
    ? await sql`select reference, received_at, status, status_changed_at, notes, name, email, phone, places, activities, answers from enquiries where status = ${status} order by received_at desc limit 500`
    : await sql`select reference, received_at, status, status_changed_at, notes, name, email, phone, places, activities, answers from enquiries order by received_at desc limit 500`;
  return rows as Enquiry[];
}

export async function getEnquiry(reference: string): Promise<Enquiry | null> {
  const sql = await db();
  if (!sql) return null;
  const rows = await sql`select reference, received_at, status, status_changed_at, notes, name, email, phone, places, activities, answers from enquiries where reference = ${reference} limit 1`;
  return (rows[0] as Enquiry) ?? null;
}

export async function updateEnquiry(reference: string, status: Status, notes: string): Promise<boolean> {
  const sql = await db();
  if (!sql) return false;
  const rows = await sql`update enquiries set status = ${status}, notes = ${notes.slice(0, 4000)},
    status_changed_at = case when status is distinct from ${status} then now() else status_changed_at end
    where reference = ${reference} returning reference`;
  return rows.length === 1;
}
