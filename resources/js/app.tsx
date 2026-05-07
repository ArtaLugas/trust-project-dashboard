import './bootstrap';
import '../css/app.css';

import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/Components/ui/tooltip";
import { Toaster as Sonner } from "@/Components/ui/sonner";
import { Toaster } from "@/Components/ui/toaster";
import { AppLayout } from "@/Components/layout/AppLayout";
/**
 * Entry point for the Inertia.js application.
 * Configures the QueryClient, TooltipProvider, and persistent AppLayout.
 */
import { ReactNode } from 'react';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';
const queryClient = new QueryClient();

// Halaman yang TIDAK menggunakan AppLayout (sidebar + topbar)
const pagesWithoutLayout = ['Welcome', 'NotFound', 'TestLovable', 'Auth/Login', 'Auth/Register'];

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: async (name) => {
        const page = await resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx')
        );

        // Pastikan kita mengambil default export dari module
        const pageComponent = (page as any).default;

        // Jika halaman tidak memiliki layout sendiri dan tidak dikecualikan
        if (pageComponent && !pageComponent.layout && !pagesWithoutLayout.includes(name)) {
            pageComponent.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
        }

        return page;
    },
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <QueryClientProvider client={queryClient}>
                <TooltipProvider>
                    <App {...props} />
                    <Toaster />
                    <Sonner />
                </TooltipProvider>
            </QueryClientProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});
