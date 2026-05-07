import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { router } from "@inertiajs/react";

import { Button } from "@/Components/ui/button";
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle,
} from "@/Components/ui/dialog";

import {
  Form, FormControl, FormField,
  FormItem, FormLabel, FormMessage,
} from "@/Components/ui/form";

import { Input } from "@/Components/ui/input";
import { Textarea } from "@/Components/ui/textarea"; // ✅ ADDED: Import Textarea
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/Components/ui/select";

// ─── SCHEMA ───
const schema = z.object({
  code: z.string().min(2),
  hospitalName: z.string().min(2),
  location: z.string().min(2),
  projectManager: z.string().min(2),
  phaseId: z.string(),
  teamSetupId: z.string(),
  clientPic: z.string().optional().or(z.literal("")),
  partnerName: z.string().optional().or(z.literal("")),
  additionalInfo: z.string().optional().or(z.literal("")), // ✅ ADDED: Schema validation
});

type FormValues = z.infer<typeof schema>;

interface MasterItem {
  id: string;
  label: string;
}

interface ProjectItem {
  id: string;
  code: string;
  hospitalName: string;
  location: string;
  projectManager: string;
  phaseId: string;
  teamSetupId: string;
  clientPic?: string;
  partnerName?: string;
  additionalInfo?: string; // ✅ ADDED: Type definition
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  phases: MasterItem[];
  teamSetups: MasterItem[];
  project?: ProjectItem | null;
}

export const ProjectFormDialog = ({
  open,
  onOpenChange,
  phases,
  teamSetups,
  project,
}: Props) => {

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: "",
      hospitalName: "",
      location: "",
      projectManager: "",
      phaseId: "",
      teamSetupId: "",
      clientPic: "",
      partnerName: "",
      additionalInfo: "", // ✅ ADDED: Default value
    },
  });

  const isEdit = !!project;
  const teamSetupId = form.watch("teamSetupId");
  const isInternal = teamSetups.find(t => t.id === teamSetupId)?.label.toUpperCase().includes("INTERNAL");

  useEffect(() => {
    if (isInternal) {
      form.setValue("partnerName", "");
    }
  }, [isInternal, form]);

  useEffect(() => {
    if (project) {
      form.reset({
        code: project.code,
        hospitalName: project.hospitalName,
        location: project.location,
        projectManager: project.projectManager,
        phaseId: project.phaseId,
        teamSetupId: project.teamSetupId,
        clientPic: project.clientPic ?? "",
        partnerName: project.partnerName ?? "",
        additionalInfo: project.additionalInfo ?? "", // ✅ ADDED: Reset value for edit
      });
    } else {
      form.reset();
    }
  }, [project, form]); // Also added 'form' to dependency array as best practice

  const onSubmit = (values: FormValues) => {
    if (isEdit && project) {
      router.put(`/projects/${project.id}`, values, {
        onSuccess: () => onOpenChange(false),
      });
    } else {
      router.post("/projects", values, {
        onSuccess: () => onOpenChange(false),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Project" : "New Project"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update project details, assignment structure, and operational information."
              : "Create a new project for tracking procurement, implementation, and operational progress."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">

            <FormField control={form.control} name="code" render={({ field }) => (
              <FormItem>
                <FormLabel>Project Code</FormLabel>
                <p className="text-xs text-muted-foreground">
                  Unique internal code used for project identification and reporting.
                </p>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="hospitalName" render={({ field }) => (
              <FormItem>
                <FormLabel>Hospital Name</FormLabel>
                <p className="text-xs text-muted-foreground">
                  Official hospital or client institution name.
                </p>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="location" render={({ field }) => (
              <FormItem>
                <FormLabel>Location</FormLabel>
                <p className="text-xs text-muted-foreground">
                  City or operational area where the project is executed.
                </p>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="projectManager" render={({ field }) => (
              <FormItem>
                <FormLabel>Project Manager</FormLabel>
                <p className="text-xs text-muted-foreground">
                  Person responsible for project execution and coordination.
                </p>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="phaseId" render={({ field }) => (
              <FormItem>
                <FormLabel>Project Phase</FormLabel>
                <p className="text-xs text-muted-foreground">
                  Current operational phase of the project lifecycle.
                </p>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {phases.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )} />

            <FormField control={form.control} name="clientPic" render={({ field }) => (
              <FormItem>
                <FormLabel>Client PIC</FormLabel>
                <p className="text-xs text-muted-foreground">
                  Main contact person from the client side for coordination and communication.
                </p>
                <FormControl>
                  <Input placeholder="Nama PIC client" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="teamSetupId" render={({ field }) => (
              <FormItem>
                <FormLabel>Team Setup</FormLabel>
                <p className="text-xs text-muted-foreground">
                  Determines whether the project is handled internally or with external partners.
                </p>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {teamSetups.map(t => (
                      <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )} />

            <FormField control={form.control} name="partnerName" render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Partner Name
                  {isInternal && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      (Disabled for Internal setup)
                    </span>
                  )}
                </FormLabel>
                <p className="text-xs text-muted-foreground">
                  External vendor or implementation partner involved in the project.
                </p>
                <FormControl>
                  <Input 
                    placeholder={isInternal ? "Disabled for Internal setup" : "Nama partner (jika ada)"} 
                    {...field} 
                    disabled={isInternal}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            {/* ✅ ADDED: Additional Information Field (Spans 2 columns) */}
            <FormField control={form.control} name="additionalInfo" render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Additional Information</FormLabel>
                <p className="text-xs text-muted-foreground">
                  Optional notes, operational context, deployment constraints, or special requirements.
                </p>
                <FormControl>
                  <Textarea 
                    placeholder="Enter any additional notes, context, or remarks..." 
                    className="resize-none"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {isEdit ? "Update Project" : "Create Project"}
              </Button>
            </DialogFooter>

          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};