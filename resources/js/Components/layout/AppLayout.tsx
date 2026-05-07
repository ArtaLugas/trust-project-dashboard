import { ReactNode } from "react";
import { SidebarProvider } from "@/Components/ui/sidebar";
import { AppSidebar } from "@/Components/layout/AppSidebar";
import { Topbar } from "@/Components/layout/Topbar";
import { SearchProvider } from "@/hooks/useSearch";
import { StoreProvider } from "@/lib/store";
import { FlashNotifications } from "@/Components/common/FlashNotifications";

interface Props {
  children: React.ReactNode;
}

/**
 * AppLayout Component
 * 
 * The persistent wrapper for all authenticated pages. Provides the Sidebar,
 * Topbar, and various context providers (Store, Search).
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - The page content to be rendered inside the layout
 */
export const AppLayout = ({ children }: Props) => {
  return (
    <StoreProvider>
      <SearchProvider>
        <FlashNotifications />
        <SidebarProvider>
          <div className="flex min-h-screen w-full bg-background">
            <AppSidebar />
            <div className="flex flex-1 flex-col">
              <Topbar />
              <main className="flex-1 px-6 py-6 lg:px-8 lg:py-8">
                {children}
              </main>
            </div>
          </div>
        </SidebarProvider>
      </SearchProvider>
    </StoreProvider>
  );
};

export default AppLayout;
