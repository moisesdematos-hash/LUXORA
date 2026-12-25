"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Copy,
  Pencil,
  Trash2,
  ExternalLink,
  RotateCcw,
  X,
} from "lucide-react";
import type { Project, ProjectStatus } from "@/lib/types";
import { getConceptById } from "@/data/concepts";
import { DEMO_PROJECTS } from "@/data/demo-projects";
import {
  createProjectId,
  deleteProject,
  loadProjects,
  saveProjects,
  syncProjectsFromCloud,
  updateProject,
} from "@/lib/storage";
import { STATUS_META, formatDatePT, cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

const STATUS_FILTERS: Array<{ value: "todos" | ProjectStatus; label: string }> = [
  { value: "todos", label: "Todos" },
  { value: "concluido", label: "Concluídos" },
  { value: "apresentado", label: "Apresentados" },
  { value: "em_revisao", label: "Em Revisão" },
  { value: "rascunho", label: "Rascunhos" },
];

export function ProjectsLibrary() {
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"todos" | ProjectStatus>("todos");
  const [editing, setEditing] = useState<Project | null>(null);
  const [editName, setEditName] = useState("");
  const [editHotel, setEditHotel] = useState("");
  const [editStatus, setEditStatus] = useState<ProjectStatus>("concluido");
  const [deleting, setDeleting] = useState<Project | null>(null);

  useEffect(() => {
    setProjects(loadProjects());
    setHydrated(true);
    void syncProjectsFromCloud().then((remote) => setProjects(remote));
  }, []);

  const flash = (msg: string) => {
    toast(msg);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== "todos" && p.status !== statusFilter) return false;
      if (!q) return true;
      const conceptName = getConceptById(p.conceptId).name.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.hotelName.toLowerCase().includes(q) ||
        conceptName.includes(q)
      );
    });
  }, [projects, query, statusFilter]);

  const handleDuplicate = (project: Project) => {
    const now = new Date().toISOString();
    const copy: Project = {
      ...project,
      id: createProjectId(),
      name: `${project.name} (Cópia)`,
      status: "rascunho",
      createdAt: now,
      updatedAt: now,
      isDemo: false,
    };
    const next = [copy, ...projects];
    saveProjects(next);
    setProjects(next);
    flash(`Projeto duplicado: ${copy.name}.`);
  };

  const openEdit = (project: Project) => {
    setEditing(project);
    setEditName(project.name);
    setEditHotel(project.hotelName);
    setEditStatus(project.status);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editName.trim() || !editHotel.trim()) return;
    const updated: Project = {
      ...editing,
      name: editName.trim(),
      hotelName: editHotel.trim(),
      status: editStatus,
      updatedAt: new Date().toISOString(),
    };
    const next = updateProject(updated);
    setProjects(next);
    setEditing(null);
    flash(`Informações atualizadas: ${updated.name}.`);
  };

  const handleConfirmDelete = () => {
    if (!deleting) return;
    const next = deleteProject(deleting.id);
    setProjects(next);
    flash(`Projeto eliminado: ${deleting.name}.`);
    setDeleting(null);
  };

  const handleRestoreDemo = () => {
    saveProjects(DEMO_PROJECTS);
    setProjects(DEMO_PROJECTS);
    flash("Projetos de demonstração restaurados.");
  };

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Biblioteca de Projetos"
        title="Meus Projetos"
        description="Gira todas as propostas guardadas localmente: abra no Estúdio Antes & Depois, duplique, edite informações ou elimine com confirmação."
        actions={
          <Link href="/novo-projeto">
            <Button variant="champagne" size="md">
              <Plus className="h-4 w-4" />
              Novo Projeto
            </Button>
          </Link>
        }
      />

      {/* Search & filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858585]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar por projeto, hotel ou conceito..."
            className="w-full rounded-sm border border-[#D8CBB8] bg-white py-2 pl-9 pr-3 text-sm text-[#171717] placeholder:text-[#858585]/70 focus:border-[#C5A46D] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setStatusFilter(f.value)}
              className={cn(
                "rounded-sm border px-3 py-1.5 text-[11px] font-medium transition-colors cursor-pointer",
                statusFilter === f.value
                  ? "border-[#171717] bg-[#171717] text-[#F6F3ED]"
                  : "border-[#D8CBB8] bg-white text-[#858585] hover:border-[#C5A46D] hover:text-[#171717]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {!hydrated ? (
        <Card className="p-10 text-sm text-[#858585]">A carregar biblioteca...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="font-serif text-2xl font-medium text-[#171717]">
            Nenhum projeto encontrado
          </p>
          <p className="mt-1.5 text-sm text-[#858585]">
            Ajuste os filtros ou crie um novo projeto no estúdio.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Button variant="secondary" size="sm" onClick={handleRestoreDemo}>
              <RotateCcw className="h-3.5 w-3.5" />
              Restaurar Exemplos
            </Button>
            <Link href="/novo-projeto">
              <Button variant="primary" size="sm">
                Criar Novo Projeto
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => {
            const concept = getConceptById(project.conceptId);
            const statusMeta = STATUS_META[project.status];

            return (
              <Card
                key={project.id}
                className="flex flex-col overflow-hidden transition-all duration-200 hover:border-[#C5A46D]/70"
              >
                <Link href={`/projetos/${project.id}`} className="group block">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#D8CBB8]/30">
                    <img
                      src={project.proposedImage}
                      alt={project.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute left-3 top-3">
                      <Badge className={cn("backdrop-blur-sm", statusMeta.className)}>
                        {statusMeta.label}
                      </Badge>
                    </div>
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
                    {concept.name}
                  </p>
                  <Link href={`/projetos/${project.id}`}>
                    <h2 className="mt-1 font-serif text-xl font-medium text-[#171717] transition-colors hover:text-[#8A6D3B]">
                      {project.name}
                    </h2>
                  </Link>
                  <p className="mt-0.5 text-xs text-[#858585]">{project.hotelName}</p>
                  <p className="mt-1 text-[11px] text-[#858585]">
                    {formatDatePT(project.updatedAt)}
                  </p>

                  <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-[#D8CBB8]/50 pt-4">
                    <Link href={`/projetos/${project.id}`} className="flex-1">
                      <Button variant="primary" size="sm" className="w-full">
                        <ExternalLink className="h-3.5 w-3.5" />
                        Abrir
                      </Button>
                    </Link>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleDuplicate(project)}
                      title="Duplicar projeto"
                      aria-label={`Duplicar ${project.name}`}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => openEdit(project)}
                      title="Editar informações"
                      aria-label={`Editar ${project.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleting(project)}
                      title="Eliminar projeto"
                      aria-label={`Eliminar ${project.name}`}
                      className="text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Editar informações do projeto"
        >
          <div className="w-full max-w-md rounded-sm border border-[#D8CBB8] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#D8CBB8]/60 pb-3">
              <h3 className="font-serif text-2xl font-medium text-[#171717]">
                Editar projeto
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-[#858585] hover:text-[#171717] cursor-pointer"
                aria-label="Fechar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]">
                  Nome do projeto
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-[#D8CBB8] px-3.5 py-2 text-sm focus:border-[#C5A46D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]">
                  Nome do hotel
                </label>
                <input
                  type="text"
                  required
                  value={editHotel}
                  onChange={(e) => setEditHotel(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-[#D8CBB8] px-3.5 py-2 text-sm focus:border-[#C5A46D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]">
                  Estado
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as ProjectStatus)}
                  className="mt-1.5 w-full rounded-sm border border-[#D8CBB8] px-3.5 py-2 text-sm focus:border-[#C5A46D] focus:outline-none"
                >
                  <option value="rascunho">Rascunho</option>
                  <option value="em_revisao">Em Revisão</option>
                  <option value="concluido">Concluído</option>
                  <option value="apresentado">Apresentado</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" size="sm" onClick={() => setEditing(null)}>
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Guardar alterações
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleting && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Confirmar eliminação"
        >
          <div className="w-full max-w-md rounded-sm border border-[#D8CBB8] bg-white p-6 shadow-xl">
            <h3 className="font-serif text-2xl font-medium text-[#171717]">
              Eliminar projeto?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#858585]">
              Tem a certeza que pretende eliminar <strong className="text-[#171717]">{deleting.name}</strong> da biblioteca local? Esta ação não pode ser desfeita.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setDeleting(null)}>
                Cancelar
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleConfirmDelete}
                className="border-red-700 bg-red-700 hover:bg-red-800"
              >
                Eliminar definitivamente
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
