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
} from "@/Components/ui/form";
import { Input } from "@/Components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";

const schema = z.object({
  typeId: z.string().min(1, "Please select a type"),
  description: z.string().min(2, "Minimum 2 characters"),
  pic: z.string().min(2, "Minimum 2 characters"),
  date: z.string().min(1, "Date is required"),
  statusId: z.string().min(1, "Please select a status"),
});

type FormValues = z.infer<typeof schema>;

interface MasterItem {
  id: string;
  label: string;
}

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  projectId: string;
  types: MasterItem[];
  statuses: MasterItem[];
  editData?: {
    id: string;
    typeId: string;
    description: string;
    pic: string;
    date: string;
    statusId: string;
  };
}

export const DeliverableFormDialog = ({
  open,
  onOpenChange,
  projectId,
  types,
  statuses,
  editData,
}: Props) => {
  const isEdit = !!editData;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      typeId: "",
      description: "",
      pic: "",
      date: "",
      statusId: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (editData) {
        form.reset(editData);
      } else {
        form.reset({
          typeId: "",
          description: "",
          pic: "",
          date: "",
          statusId: "",
        });
      }
    }
  }, [open, editData, form]);

  const onSubmit = (v: FormValues) => {
    const payload = {
      typeId: v.typeId,
      description: v.description,
      pic: v.pic,
      date: v.date,
      statusId: v.statusId,
    };

    if (isEdit && editData) {
      router.patch(
        `/projects/${projectId}/deliverables/${editData.id}`,
        payload,
        {
          preserveScroll: true,
          onSuccess: () => onOpenChange(false),
        }
      );
    } else {
      router.post(
        `/projects/${projectId}/deliverables`,
        payload,
        {
          preserveScroll: true,
          onSuccess: () => onOpenChange(false),
        }
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editData ? "Edit Deliverable" : "Add Deliverable"}
          </DialogTitle>

          <DialogDescription>
            {editData
              ? "Update deliverable details."
              : "Track a new deliverable for this project."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid gap-4"
          >
            <FormField
              control={form.control}
              name="typeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Type <span className="text-destructive">*</span>
                  </FormLabel>

                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      {types.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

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
                    <Input
                      {...field}
                      placeholder="Describe the deliverable"
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="pic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      PIC <span className="text-destructive">*</span>
                    </FormLabel>

                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Responsible team member"
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Target Date{" "}
                      <span className="text-destructive">*</span>
                    </FormLabel>

                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="statusId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Status <span className="text-destructive">*</span>
                  </FormLabel>

                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      {statuses.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>

              <Button type="submit">
                {editData ? "Update Deliverable" : "Add Deliverable"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};