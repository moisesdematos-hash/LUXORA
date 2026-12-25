import type { ConceptId, CustomizationConfig, Project, ProjectStatus, RefinementEntry } from "./types";
import { getSupabaseClient } from "./supabase";

interface ProjectRow {
  id: string;
  name: string;
  hotel_name: string;
  establishment_type: string;
  category: string;
  room_type: string;
  desired_style: string;
  concept_id: string;
  status: string;
  original_image: string;
  proposed_image: string;
  summary: string;
  customization: CustomizationConfig;
  refinements: RefinementEntry[];
  variation_index: number;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

function rowToProject(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    hotelName: row.hotel_name,
    establishmentType: row.establishment_type,
    category: row.category,
    roomType: row.room_type,
    desiredStyle: row.desired_style,
    conceptId: row.concept_id as ConceptId,
    status: row.status as ProjectStatus,
    originalImage: row.original_image,
    proposedImage: row.proposed_image,
    summary: row.summary,
    customization: row.customization,
    refinements: Array.isArray(row.refinements) ? row.refinements : [],
    variationIndex: row.variation_index ?? 0,
    isDemo: Boolean(row.is_demo),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function projectToRow(project: Project): ProjectRow {
  return {
    id: project.id,
    name: project.name,
    hotel_name: project.hotelName,
    establishment_type: project.establishmentType,
    category: project.category,
    room_type: project.roomType,
    desired_style: project.desiredStyle,
    concept_id: project.conceptId,
    status: project.status,
    original_image: project.originalImage,
    proposed_image: project.proposedImage,
    summary: project.summary,
    customization: project.customization,
    refinements: project.refinements,
    variation_index: project.variationIndex,
    is_demo: Boolean(project.isDemo),
    created_at: project.createdAt,
    updated_at: project.updatedAt,
  };
}

export async function fetchProjectsFromSupabase(): Promise<Project[] | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error || !data) return null;
  return (data as ProjectRow[]).map(rowToProject);
}

export async function upsertProjectToSupabase(project: Project): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  const { error } = await supabase
    .from("projects")
    .upsert(projectToRow(project), { onConflict: "id" });

  return !error;
}

export async function upsertManyProjectsToSupabase(projects: Project[]): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase || projects.length === 0) return false;

  const { error } = await supabase
    .from("projects")
    .upsert(projects.map(projectToRow), { onConflict: "id" });

  return !error;
}

export async function deleteProjectFromSupabase(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  const { error } = await supabase.from("projects").delete().eq("id", id);
  return !error;
}
