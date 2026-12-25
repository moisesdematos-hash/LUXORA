import type { Project } from "./types";
import { DEMO_PROJECTS } from "@/data/demo-projects";
import {
  deleteProjectFromSupabase,
  fetchProjectsFromSupabase,
  upsertManyProjectsToSupabase,
  upsertProjectToSupabase,
} from "./supabase-projects";

const STORAGE_KEY = "luxora_projects_v1";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function loadProjects(): Project[] {
  if (!isBrowser()) return DEMO_PROJECTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_PROJECTS));
      return DEMO_PROJECTS;
    }
    const parsed = JSON.parse(raw) as Project[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEMO_PROJECTS;
  } catch {
    return DEMO_PROJECTS;
  }
}

export function saveProjects(projects: Project[], syncCloud = true): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch {
    // Handle quota exceeded silently for large base64 previews
  }
  if (syncCloud) {
    void upsertManyProjectsToSupabase(projects);
  }
}

export async function syncProjectsFromCloud(): Promise<Project[]> {
  const local = loadProjects();
  const remote = await fetchProjectsFromSupabase();

  if (remote === null) {
    return local;
  }

  // First connection: seed local/demo projects into empty cloud table
  if (remote.length === 0) {
    await upsertManyProjectsToSupabase(local);
    return local;
  }

  saveProjects(remote, false);
  return remote;
}

export function addProject(project: Project): Project[] {
  const current = loadProjects();
  const updated = [project, ...current];
  saveProjects(updated, false);
  void upsertProjectToSupabase(project);
  return updated;
}

export function updateProject(updatedProject: Project): Project[] {
  const current = loadProjects();
  const updated = current.map((item) =>
    item.id === updatedProject.id ? updatedProject : item
  );
  saveProjects(updated, false);
  void upsertProjectToSupabase(updatedProject);
  return updated;
}

export function deleteProject(id: string): Project[] {
  const current = loadProjects();
  const updated = current.filter((item) => item.id !== id);
  saveProjects(updated, false);
  void deleteProjectFromSupabase(id);
  return updated;
}

export function getProjectById(id: string): Project | undefined {
  return loadProjects().find((p) => p.id === id);
}

export function createProjectId(): string {
  return `proj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
