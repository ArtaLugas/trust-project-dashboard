import { Search } from "lucide-react";
import { SidebarTrigger } from "@/Components/ui/sidebar";
import { Input } from "@/Components/ui/input";
import {
  Avatar,
  AvatarFallback,
} from "@/Components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import { useSearch } from "@/hooks/useSearch";
import { Link, usePage } from "@inertiajs/react"; // 1. Import Link dan usePage

export const Topbar = () => {
  const { query, setQuery } = useSearch();
  
  // 2. Ambil data autentikasi dari shared props Inertia
  // Type 'any' digunakan untuk mempermudah akses, idealnya buatkan interface User
  const { auth } = usePage<any>().props;
  const user = auth?.user;

  // 3. Logika untuk mendapatkan inisial nama (contoh: "Dr. Reza Anwar" -> "DR")
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "??";

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-card/80 px-4 backdrop-blur">
      <SidebarTrigger />
      <div className="relative flex-1 max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects, hospitals, managers…"
          className="pl-9 h-9 bg-background"
        />
      </div>
      <div className="ml-auto flex items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-full focus:outline-none focus:ring-2 focus:ring-ring">
            <Avatar className="h-8 w-8">
              {/* Gunakan AvatarImage jika Anda memiliki kolom foto di DB */}
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="text-sm font-medium">{user?.name || 'Guest'}</span>
                <span className="text-xs text-muted-foreground truncate">
                  {user?.email || 'No email provided'}
                </span>
                {/* Tampilkan role jika ada di model user Anda */}
                {user?.role && (
                  <span className="text-[10px] uppercase tracking-wider text-indigo-600 font-bold mt-1">
                    {user.role}
                  </span>
                )}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            
            {/* 4. Link ke halaman Profile (mengacu pada route di web.php) */}
            <DropdownMenuItem asChild>
              <Link href={route('profile.edit')} className="w-full cursor-pointer">
                Profile
              </Link>
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />
            
            {/* 5. Handle Logout (mengacu pada route di auth.php) */}
            {/* Logout di Laravel memerlukan request POST demi keamanan */}
            <DropdownMenuItem asChild>
              <Link 
                href={route('logout')} 
                method="post" 
                as="button" 
                className="w-full text-left cursor-pointer text-red-600 focus:text-red-600"
              >
                Sign out
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
