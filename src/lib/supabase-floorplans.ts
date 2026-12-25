import type { FloorplanModel } from "@/data/floorplans";
import type { ConceptId } from "./types";
import { getSupabaseClient } from "./supabase";

const STORAGE_KEY = "luxora_saved_floorplans_v1";

export interface SavedFloorplan extends FloorplanModel {
  conceptId: ConceptId;
  createdAt: string;
}

export function loadLocalFloorplans(): SavedFloorplan[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedFloorplan[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalFloorplans(list: SavedFloorplan[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore quota errors
  }
}

export async function fetchFloorplansFromCloud(): Promise<SavedFloorplan[]> {
  const local = loadLocalFloorplans();
  const supabase = getSupabaseClient();
  if (!supabase) return local;

  try {
    const { data, error } = await supabase
      .from("floorplans")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !data) return local;

    const mapped: SavedFloorplan[] = data.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      description: String(row.description ?? ""),
      areaSqm: Number(row.area_sqm ?? 90),
      conceptId: (row.concept_id as ConceptId) ?? "champagne-elegance",
      rooms: Array.isArray(row.rooms) ? row.rooms : [],
      createdAt: String(row.created_at ?? new Date().toISOString()),
    }));

    saveLocalFloorplans(mapped);
    return mapped;
  } catch {
    return local;
  }
}

export async function saveFloorplanEverywhere(
  model: FloorplanModel,
  conceptId: ConceptId
): Promise<{ saved: SavedFloorplan[]; syncedCloud: boolean }> {
  const entry: SavedFloorplan = {
    ...model,
    id: model.id.startsWith("saved-") ? model.id : `saved-${Date.now()}`,
    conceptId,
    createdAt: new Date().toISOString(),
  };

  const current = loadLocalFloorplans().filter((f) => f.id !== entry.id);
  const next = [entry, ...current];
  saveLocalFloorplans(next);

  const supabase = getSupabaseClient();
  if (!supabase) return { saved: next, syncedCloud: false };

  try {
    const { error } = await supabase.from("floorplans").upsert(
      {
        id: entry.id,
        name: entry.name,
        description: entry.description,
        area_sqm: entry.areaSqm,
        concept_id: entry.conceptId,
        rooms: entry.rooms,
        created_at: entry.createdAt,
      },
      { onConflict: "id" }
    );
    return { saved: next, syncedCloud: !error };
  } catch {
    return { saved: next, syncedCloud: false };
  }
}
