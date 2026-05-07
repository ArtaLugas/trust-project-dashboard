import { useStore } from "@/lib/store";
import type { MasterCategory } from "@/lib/types";

// API-shaped read hooks. Real implementations would return loading/error.
export const useProjects = () => {
  const { projects } = useStore();
  return { data: projects, isLoading: false, error: null as null };
};

export const useProject = (id: string | undefined) => {
  const { projects } = useStore();
  return {
    data: id ? projects.find((p) => p.id === id) : undefined,
    isLoading: false,
    error: null as null,
  };
};

export const useDeliverables = (projectId: string) => {
  const { deliverables } = useStore();
  return {
    data: deliverables.filter((d) => d.projectId === projectId),
    isLoading: false,
    error: null as null,
  };
};

export const useBottlenecks = (projectId: string) => {
  const { bottlenecks } = useStore();
  return {
    data: bottlenecks.filter((b) => b.projectId === projectId),
    isLoading: false,
    error: null as null,
  };
};

export const useWeeklyUpdates = (projectId: string) => {
  const { weeklyUpdates } = useStore();
  return {
    data: weeklyUpdates
      .filter((u) => u.projectId === projectId)
      .slice()
      .sort((a, b) => (a.weekOf < b.weekOf ? 1 : -1)),
    isLoading: false,
    error: null as null,
  };
};

export const useMasterData = (category: MasterCategory) => {
  const { masterParameters } = useStore();
  return {
    data: masterParameters.filter((m) => m.category === category && m.active),
    isLoading: false,
    error: null as null,
  };
};

export const useDeliverableStatuses = () => {
  const { deliverableStatuses } = useStore();
  return {
    data: deliverableStatuses.filter((s) => s.active),
    isLoading: false,
    error: null as null,
  };
};
