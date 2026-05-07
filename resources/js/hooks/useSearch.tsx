import { createContext, useContext, useState, type ReactNode } from "react";

interface SearchCtx {
  query: string;
  setQuery: (q: string) => void;
}
const Ctx = createContext<SearchCtx | null>(null);

/**
 * Context Provider for the global search state.
 */
export const SearchProvider = ({ children }: { children: ReactNode }) => {
  const [query, setQuery] = useState("");
  return <Ctx.Provider value={{ query, setQuery }}>{children}</Ctx.Provider>;
};

/**
 * Custom hook to access the global search query and setter.
 * Must be used within a SearchProvider.
 */
export const useSearch = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSearch must be inside SearchProvider");
  return ctx;
};
