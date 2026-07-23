import { supabase } from "@/integrations/supabase/client";
import type { Priority, Status } from "./format";

export type Complaint = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category_id: string | null;
  department_id: string | null;
  status: Status;
  priority: Priority;
  location_text: string | null;
  latitude: number | null;
  longitude: number | null;
  image_urls: string[] | null;
  ai_summary: string | null;
  upvote_count: number;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Category = { id: string; slug: string; name: string; name_te: string | null; icon: string | null; default_department_id: string | null };
export type Department = { id: string; name: string; name_te: string | null };

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await supabase.from("complaint_categories").select("*").order("name");
  return (data ?? []) as Category[];
}
export async function fetchDepartments(): Promise<Department[]> {
  const { data } = await supabase.from("departments").select("*").order("name");
  return (data ?? []) as Department[];
}

export async function fetchMyComplaints(userId: string): Promise<Complaint[]> {
  const { data } = await supabase.from("complaints").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  return (data ?? []) as Complaint[];
}

export async function fetchAllComplaints(): Promise<Complaint[]> {
  const { data } = await supabase.from("complaints").select("*").order("created_at", { ascending: false }).limit(500);
  return (data ?? []) as Complaint[];
}

export async function fetchComplaint(id: string): Promise<Complaint | null> {
  const { data } = await supabase.from("complaints").select("*").eq("id", id).maybeSingle();
  return (data as Complaint) ?? null;
}

export async function fetchStatusHistory(complaintId: string) {
  const { data } = await supabase.from("complaint_status_history").select("*").eq("complaint_id", complaintId).order("created_at");
  return data ?? [];
}

export async function fetchMyVotes(userId: string): Promise<Set<string>> {
  const { data } = await supabase.from("votes").select("complaint_id").eq("user_id", userId);
  return new Set((data ?? []).map((v) => v.complaint_id as string));
}

export async function toggleVote(complaintId: string, userId: string, has: boolean) {
  if (has) {
    await supabase.from("votes").delete().eq("complaint_id", complaintId).eq("user_id", userId);
  } else {
    await supabase.from("votes").insert({ complaint_id: complaintId, user_id: userId });
  }
}

export async function fetchNotifications(userId: string) {
  const { data } = await supabase.from("notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(50);
  return data ?? [];
}