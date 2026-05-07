import { useMemo, useState } from "react";
import { Head, router } from "@inertiajs/react";
import { Plus, Pencil, Trash2, Shield, User as UserIcon } from "lucide-react";
import { PageHeader } from "@/Components/common/PageHeader";
import { Button } from "@/Components/ui/button";
import { Card } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Badge } from "@/Components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/Components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/Components/ui/alert-dialog";
import { UserFormDialog } from "@/Components/users/UserFormDialog";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { useSearch } from "@/hooks/useSearch";
import { fmtDate } from "@/lib/dates";
import { User } from "@/lib/types";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const Users = ({ users }: { users: User[] }) => {
  const { query, setQuery } = useSearch();
  const { projects } = useStore();
  const { user: currentUser } = useAuth();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<User | undefined>();
  const [deleting, setDeleting] = useState<User | undefined>();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;

    return users.filter(
        (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q),
    );
  }, [users, query]);

  const onEdit = (u: User) => {
    setEditing(u);
    setFormOpen(true);
  };
  
  const onAdd = () => {
    setEditing(undefined);
    setFormOpen(true);
  };
  
  const onDelete = (u: User) => setDeleting(u);

  const confirmDelete = () => {
    if (!deleting) return;

    router.delete(`/users/${deleting.id}`, {
      onSuccess: () => {
        setDeleting(undefined);
      },
      onError: (errors) => {
        toast({ 
          title: "Error", 
          description: Object.values(errors)[0] || "Failed to delete user", 
          variant: "destructive" 
        });
      }
    });
  };

  const projectCountFor = (userName: string) => {
    return projects.filter(p => p.projectManager === userName).length;
  };

  return (
    <div className="space-y-6">
        <Head title="Users Management" />
        <PageHeader
        eyebrow="Administration"
        title="User Management"
        description="Manage accounts, assign roles, and reset passwords."
        actions={
            <Button onClick={onAdd}>
            <Plus className="mr-2 h-4 w-4" /> Add User
            </Button>
        }
        />

        <Card className="p-4">
        <Input
            placeholder="Search by name, email, or role…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-background max-w-md"
        />
        </Card>

        <Card className="overflow-hidden">
        <Table>
            <TableHeader>
            <TableRow className="bg-muted/40">
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Projects</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="w-[140px] text-right">Actions</TableHead>
            </TableRow>
            </TableHeader>
            <TableBody>
            {filtered.length === 0 && (
                <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-sm text-muted-foreground">
                    No users found.
                </TableCell>
                </TableRow>
            )}
            {filtered.map((u) => {
                const isMe = u.id === currentUser?.id;
                return (
                <TableRow key={u.id} className="hover:bg-muted/30">
                    <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                        <span>{u.name}</span>
                        {isMe && (
                        <Badge variant="outline" className="text-[10px]">you</Badge>
                        )}
                    </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell>
                    <Badge
                        className={cn(
                        "border-transparent gap-1",
                        u.role === "admin"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground",
                        )}
                    >
                        {u.role === "admin" ? <Shield className="h-3 w-3" /> : <UserIcon className="h-3 w-3" />}
                        <span className="capitalize">{u.role}</span>
                    </Badge>
                    </TableCell>
                    <TableCell className="tabular-nums font-medium">
                    {projectCountFor(u.name)}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums">
                    {fmtDate(u.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                    <Button size="sm" variant="ghost" onClick={() => onEdit(u)}>
                        <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => onDelete(u)}
                        disabled={isMe}
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                    </TableCell>
                </TableRow>
                );
            })}
            </TableBody>
        </Table>
        </Card>

        <UserFormDialog open={formOpen} onOpenChange={setFormOpen} user={editing} />

        <AlertDialog open={!!deleting} onOpenChange={(v) => !v && setDeleting(undefined)}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Delete this user?</AlertDialogTitle>
            <AlertDialogDescription>
                {deleting?.name} ({deleting?.email}) will lose access immediately.
                Projects they own will remain but become unassigned in scope.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
                onClick={confirmDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
                Delete
            </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
        </AlertDialog>
    </div>
  );
};

export default Users;
