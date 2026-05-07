# TRUST Project Dashboard

A modern, high-performance Project Management Dashboard built with Laravel 11, Inertia.js, and React. This application provides a comprehensive suite of tools for tracking projects, deliverables, bottlenecks, and weekly activities with a premium "Enterprise SaaS" aesthetic.

## 🚀 Tech Stack

- **Backend:** [Laravel 11](https://laravel.com)
- **Frontend:** [React](https://reactjs.org) with [Inertia.js](https://inertiajs.com)
- **Language:** [TypeScript](https://www.typescriptlang.org)
- **Styling:** [Tailwind CSS](https://tailwindcss.com) & [Shadcn UI](https://ui.shadcn.com)
- **Icons:** [Lucide React](https://lucide.dev)
- **Data Fetching:** [TanStack Query (React Query)](https://tanstack.com/query)
- **Charts:** [Recharts](https://recharts.org)
- **Forms:** [React Hook Form](https://react-hook-form.com) with [Zod](https://zod.dev) validation

## ✨ Features

- **Project Tracking:** Comprehensive overview of all projects with status, timelines, and metadata.
- **Dynamic Filtering:** Advanced AJAX-powered filtering for projects by client, status, partner, and more.
- **Sub-resource Management:** Manage project deliverables, bottlenecks, and weekly updates seamlessly.
- **Enterprise UI:** Premium, responsive design system with dark mode support and smooth transitions.
- **Role-Based Access Control (RBAC):** Secure access to resources based on user roles.
- **Interactive Dashboards:** Visual data representation using Recharts for better project insights.

## 🛠️ Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/project-dashboard.git
   cd project-dashboard
   ```

2. **Install PHP dependencies:**
   ```bash
   composer install
   ```

3. **Install JavaScript dependencies:**
   ```bash
   npm install
   ```

4. **Environment Setup:**
   ```bash
   cp .env.example .env
   # Update your database and other credentials in .env
   php artisan key:generate
   ```

5. **Run Migrations & Seeders:**
   ```bash
   php artisan migrate --seed
   ```

6. **Build Assets:**
   ```bash
   # For development
   npm run dev

   # For production
   npm run build
   ```

7. **Start the Server:**
   ```bash
   php artisan serve
   ```

## 📂 Project Structure

- `app/Http/Controllers`: Backend logic and API endpoints.
- `resources/js/Pages`: React page components for Inertia.js.
- `resources/js/Components`: Reusable UI components (buttons, cards, forms, etc.).
- `routes/web.php`: Application routes and Inertia rendering logic.
- `database/migrations`: Database schema definitions.

## 📄 License

This project is open-sourced software licensed under the [MIT license](LICENSE).
