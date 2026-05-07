import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  seedBottlenecks,
  seedDeliverableStatuses,
  seedDeliverables,
  seedMasterParameters,
  seedProjects,
  seedWeeklyUpdates,
} from "./mock-data";
import type {
  MasterDeliverableStatus,
  MasterParameter,
  Project,
  ProjectBottleneck,
  ProjectDeliverable,
  ProjectWeeklyUpdate,
} from "./types";

// Lightweight in-memory store, API-shaped. Mutations are synchronous for
// frontend-only mode but the interface mirrors a real client.

interface StoreState {
  projects: Project[];
  deliverables: ProjectDeliverable[];
  bottlenecks: ProjectBottleneck[];
  weeklyUpdates: ProjectWeeklyUpdate[];
  masterParameters: MasterParameter[];
  deliverableStatuses: MasterDeliverableStatus[];
}

interface StoreActions {
  addProject: (p: Omit<Project, "id">) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  addDeliverable: (d: Omit<ProjectDeliverable, "id">) => void;
  addBottleneck: (b: Omit<ProjectBottleneck, "id">) => void;
  addWeeklyUpdate: (u: Omit<ProjectWeeklyUpdate, "id">) => void;
  addMasterParameter: (m: Omit<MasterParameter, "id">) => void;
  updateMasterParameter: (id: string, patch: Partial<MasterParameter>) => void;
  toggleMasterParameterActive: (id: string) => void;
  addDeliverableStatus: (s: Omit<MasterDeliverableStatus, "id">) => void;
  updateDeliverableStatus: (
    id: string,
    patch: Partial<MasterDeliverableStatus>,
  ) => void;
  toggleDeliverableStatusActive: (id: string) => void;
}

type StoreContextValue = StoreState & StoreActions;

const StoreContext = createContext<StoreContextValue | null>(null);

const newId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

/**
 * Lightweight in-memory store (legacy/mock-ready).
 * Provides centralized state and actions for the frontend.
 */
export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [projects, setProjects] = useState<Project[]>(seedProjects);
  const [deliverables, setDeliverables] =
    useState<ProjectDeliverable[]>(seedDeliverables);
  const [bottlenecks, setBottlenecks] =
    useState<ProjectBottleneck[]>(seedBottlenecks);
  const [weeklyUpdates, setWeeklyUpdates] =
    useState<ProjectWeeklyUpdate[]>(seedWeeklyUpdates);
  const [masterParameters, setMasterParameters] = useState<MasterParameter[]>(
    seedMasterParameters,
  );
  const [deliverableStatuses, setDeliverableStatuses] = useState<
    MasterDeliverableStatus[]
  >(seedDeliverableStatuses);

  const addProject = useCallback(
    (p: Omit<Project, "id">) =>
      setProjects((cur) => [...cur, { ...p, id: newId("p") }]),
    [],
  );
  const updateProject = useCallback(
    (id: string, patch: Partial<Project>) =>
      setProjects((cur) =>
        cur.map((x) => (x.id === id ? { ...x, ...patch } : x)),
      ),
    [],
  );
  const addDeliverable = useCallback(
    (d: Omit<ProjectDeliverable, "id">) =>
      setDeliverables((cur) => [...cur, { ...d, id: newId("d") }]),
    [],
  );
  const addBottleneck = useCallback(
    (b: Omit<ProjectBottleneck, "id">) =>
      setBottlenecks((cur) => [...cur, { ...b, id: newId("b") }]),
    [],
  );
  const addWeeklyUpdate = useCallback(
    (u: Omit<ProjectWeeklyUpdate, "id">) =>
      setWeeklyUpdates((cur) => [{ ...u, id: newId("u") }, ...cur]),
    [],
  );

  const addMasterParameter = useCallback(
    (m: Omit<MasterParameter, "id">) =>
      setMasterParameters((cur) => [...cur, { ...m, id: newId("mp") }]),
    [],
  );
  const updateMasterParameter = useCallback(
    (id: string, patch: Partial<MasterParameter>) =>
      setMasterParameters((cur) =>
        cur.map((x) => (x.id === id ? { ...x, ...patch } : x)),
      ),
    [],
  );
  const toggleMasterParameterActive = useCallback(
    (id: string) =>
      setMasterParameters((cur) =>
        cur.map((x) => (x.id === id ? { ...x, active: !x.active } : x)),
      ),
    [],
  );

  const addDeliverableStatus = useCallback(
    (s: Omit<MasterDeliverableStatus, "id">) =>
      setDeliverableStatuses((cur) => [...cur, { ...s, id: newId("ds") }]),
    [],
  );
  const updateDeliverableStatus = useCallback(
    (id: string, patch: Partial<MasterDeliverableStatus>) =>
      setDeliverableStatuses((cur) =>
        cur.map((x) => (x.id === id ? { ...x, ...patch } : x)),
      ),
    [],
  );
  const toggleDeliverableStatusActive = useCallback(
    (id: string) =>
      setDeliverableStatuses((cur) =>
        cur.map((x) => (x.id === id ? { ...x, active: !x.active } : x)),
      ),
    [],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      projects,
      deliverables,
      bottlenecks,
      weeklyUpdates,
      masterParameters,
      deliverableStatuses,
      addProject,
      updateProject,
      addDeliverable,
      addBottleneck,
      addWeeklyUpdate,
      addMasterParameter,
      updateMasterParameter,
      toggleMasterParameterActive,
      addDeliverableStatus,
      updateDeliverableStatus,
      toggleDeliverableStatusActive,
    }),
    [
      projects,
      deliverables,
      bottlenecks,
      weeklyUpdates,
      masterParameters,
      deliverableStatuses,
      addProject,
      updateProject,
      addDeliverable,
      addBottleneck,
      addWeeklyUpdate,
      addMasterParameter,
      updateMasterParameter,
      toggleMasterParameterActive,
      addDeliverableStatus,
      updateDeliverableStatus,
      toggleDeliverableStatusActive,
    ],
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
};
