import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { router } from "@inertiajs/react";
import { Button } from "@/Components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/Components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/Components/ui/form";
import { Input } from "@/Components/ui/input";
import { Textarea } from "@/Components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { Switch } from "@/Components/ui/switch";
import { cn } from "@/lib/utils";

const schema = z.object({
  description: z.string().min(2, "Minimum 2 characters"),
  waitingOn: z.string().min(2, "Minimum 2 characters"),
  waitingSince: z.string().min(1, "Required field"),
  actionPlan: z.string().optional(),
  pic: z.string().min(2, "Minimum 2 characters"),
  flagId: z.string().min(1, "Please select a flag"),
  isResolved: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface Flag {
  id: string;
  label: string;
}

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  projectId: string;
  flags: Flag[];
  editData?: {
    id: string;
    description: string;
    waitingOn: string;
    waitingSince: string;
    actionPlan: string;
    pic: string;
    flagId: string;
    isResolved: boolean;
  };
}

export const BottleneckFormDialog = ({
  open,
  onOpenChange,
  projectId,
  flags,
  editData,
}: Props) => {
  const isEdit = !!editData;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      description: "",
      waitingOn: "",
      waitingSince: "",
      actionPlan: "",
      pic: "",
      flagId: "",
      isResolved: false,
    },
  });

  useEffect(() => {
    if (open) {
      if (editData) {
        form.reset({
          ...editData,
          actionPlan: editData.actionPlan ?? "",
        });
      } else {
        form.reset({
          description: "",
          waitingOn: "",
          waitingSince: "",
          actionPlan: "",
          pic: "",
          flagId: "",
          isResolved: false,
        });
      }
    }
  }, [open, editData, form]);

  const onSubmit = (v: FormValues) => {
    const payload = { ...v };

    if (isEdit && editData) {
      router.patch(
        route("projects.bottlenecks.update", {
          project: projectId,
          bottleneckId: editData.id,
        }),
        payload,
        {
          preserveScroll: true,
          onSuccess: () => onOpenChange(false),
          onError: (errors: Record<string, string>) => {
            Object.entries(errors).forEach(([key, message]) => {
              form.setError(key as keyof FormValues, { message });
            });
          },
        }
      );
    } else {
      router.post(
        route("projects.bottlenecks.store", { project: projectId }),
        payload,
        {
          preserveScroll: true,
          onSuccess: () => onOpenChange(false),
          onError: (errors: Record<string, string>) => {
            Object.entries(errors).forEach(([key, message]) => {
              form.setError(key as keyof FormValues, { message });
            });
          },
        }
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "max-w-xl",
          form.watch("isResolved") && "border-green-200"
        )}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isEdit ? "Edit Bottleneck" : "Add Bottleneck"}

            {form.watch("isResolved") && (
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-normal text-green-700">
                ✓ Resolved
              </span>
            )}
          </DialogTitle>

          <DialogDescription>
            {isEdit
              ? "Update blocker details or mark it as resolved."
              : "Log a clear blocker so the team understands what is slowing down the project."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid gap-4"
          >
            <FormField
              control={form.control}
              name="isResolved"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border bg-slate-50/50 p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">
                      Resolution Status
                    </FormLabel>

                    <p className="text-xs text-muted-foreground">
                      {field.value
                        ? "This issue has been resolved. Make sure the Action Plan reflects the final solution."
                        : "This issue is still active and requires follow-up action."}
                    </p>
                  </div>

                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <div
              className={cn(
                "space-y-4",
                form.watch("isResolved") && "opacity-80"
              )}
            >
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Description{" "}
                      <span className="text-destructive">*</span>
                    </FormLabel>

                    <FormControl>
                      <Textarea
                        rows={2}
                        {...field}
                        disabled={form.watch("isResolved")}
                        className={cn(
                          form.watch("isResolved") && "bg-muted"
                        )}
                        placeholder="What specific issue is blocking progress?"
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="waitingOn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Waiting On{" "}
                        <span className="text-destructive">*</span>
                      </FormLabel>

                      <FormControl>
                        <Input
                          {...field}
                          disabled={form.watch("isResolved")}
                          placeholder="Example: Legal team, Vendor X"
                        />
                      </FormControl>

                      <FormDescription className="text-xs">
                        The person, team, or system currently being waited on.
                      </FormDescription>

                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="waitingSince"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Waiting Since{" "}
                        <span className="text-destructive">*</span>
                      </FormLabel>

                      <FormControl>
                        <Input
                          type="date"
                          {...field}
                          disabled={form.watch("isResolved")}
                        />
                      </FormControl>

                      <FormDescription className="text-xs">
                        When did this blocker start?
                      </FormDescription>

                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="actionPlan"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Action Plan / Resolution Notes{" "}
                      <span className="font-normal text-muted-foreground">
                        (Optional)
                      </span>
                    </FormLabel>

                    <FormControl>
                      <Textarea
                        rows={2}
                        {...field}
                        placeholder={
                          form.watch("isResolved")
                            ? "How was this issue eventually resolved?"
                            : "What proactive steps are being taken to resolve this?"
                        }
                      />
                    </FormControl>

                    <FormDescription className="text-xs">
                      Mitigation steps currently being taken, or final resolution
                      notes if the issue has been resolved.
                    </FormDescription>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="pic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Internal PIC{" "}
                        <span className="text-destructive">*</span>
                      </FormLabel>

                      <FormControl>
                        <Input
                          {...field}
                          disabled={form.watch("isResolved")}
                          placeholder="Team member name"
                        />
                      </FormControl>

                      <FormDescription className="text-xs">
                        The internal team member responsible for monitoring this
                        issue.
                      </FormDescription>

                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="flagId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Impact Level (Flag){" "}
                        <span className="text-destructive">*</span>
                      </FormLabel>

                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                        disabled={form.watch("isResolved")}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select urgency level" />
                          </SelectTrigger>
                        </FormControl>

                        <SelectContent>
                          {flags.map((f) => (
                            <SelectItem key={f.id} value={f.id}>
                              {f.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <DialogFooter className="gap-2 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className={cn(
                  form.watch("isResolved") &&
                    "bg-green-600 hover:bg-green-700"
                )}
              >
                {isEdit
                  ? form.watch("isResolved")
                    ? "Save & Close Bottleneck"
                    : "Update Bottleneck"
                  : form.watch("isResolved")
                  ? "Log as Resolved"
                  : "Add Bottleneck"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default BottleneckFormDialog;