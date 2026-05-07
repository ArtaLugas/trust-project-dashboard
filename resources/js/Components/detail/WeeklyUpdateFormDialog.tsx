import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { router } from "@inertiajs/react";
import { Button } from "@/Components/ui/button";
import {
    Dialog, DialogContent, DialogFooter,
    DialogHeader, DialogTitle, DialogDescription,
} from "@/Components/ui/dialog";
import {
    Form, FormControl, FormField, FormItem,
    FormLabel, FormMessage, FormDescription,
} from "@/Components/ui/form";
import { Input } from "@/Components/ui/input";
import { Textarea } from "@/Components/ui/textarea";
import { toast } from "sonner";

interface FormValues {
    highlight: string;
    detail: string;
    nextAction: string;
    risk: string;
    weekOf: string;
}

interface Props {
    open: boolean;
    onOpenChange: (o: boolean) => void;
    projectId: string;
    editData?: {
        id: string;
        highlight: string;
        detail: string;
        nextAction: string;
        risk: string;
        weekOf?: string;
    };
}

export const WeeklyUpdateFormDialog = ({
    open,
    onOpenChange,
    projectId,
    editData,
}: Props) => {
    const form = useForm<FormValues>({
        defaultValues: {
            highlight: "",
            detail: "",
            nextAction: "",
            risk: "",
            weekOf: new Date().toISOString().split('T')[0],
        },
    });

    const isEdit = !!editData;

    useEffect(() => {
        if (!open) return;

        const resetData = editData
            ? {
                ...editData,
                weekOf: editData.weekOf
                    ? new Date(editData.weekOf).toISOString().split('T')[0]
                    : new Date().toISOString().split('T')[0],
            }
            : {
                highlight: "",
                detail: "",
                nextAction: "",
                risk: "",
                weekOf: new Date().toISOString().split('T')[0],
            };

        form.reset(resetData);
        
        // Auto-focus
        setTimeout(() => {
            const input = document.querySelector('input[name="highlight"]') as HTMLInputElement;
            input?.focus();
        }, 100);
    }, [open, editData, form]);

    const onSubmit = (v: FormValues) => {
        const payload = {
            ...v,
            risk: v.risk || null,
        };

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(isEdit ? "Report updated successfully" : "Report saved successfully");
                onOpenChange(false);
            },
            onError: (errors: Record<string, string>) => {
                toast.error("Please check the form for errors");
                Object.entries(errors).forEach(([key, message]) => {
                    form.setError(key as keyof FormValues, { message });
                });
            },
        };

        if (isEdit && editData) {
            router.patch(
                route("projects.weekly-updates.update", { 
                    project: projectId, 
                    updateId: editData.id 
                }),
                payload,
                options
            );
        } else {
            router.post(
                route("projects.weekly-updates.store", { project: projectId }),
                payload,
                options
            );
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent aria-describedby="dialog-desc" className="sm:max-w-[525px]">
                <DialogHeader>
                    <DialogTitle>
                        {isEdit ? "Edit Weekly Update" : "New Weekly Update"}
                    </DialogTitle>
                    <DialogDescription id="dialog-desc">
                        {isEdit 
                            ? "Update this week's progress report." 
                            : "Document this week's project progress."}
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">

                        <FormField
                            control={form.control}
                            name="weekOf"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Reporting Week <span className="text-destructive">*</span></FormLabel>
                                    <FormControl>
                                        <Input type="date" {...field} />
                                    </FormControl>
                                    <FormDescription>
                                        Select the Monday of the reporting week
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="highlight"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Key Highlight <span className="text-destructive">*</span></FormLabel>
                                    <FormControl>
                                        <Input 
                                            placeholder="Main achievement this week" 
                                            {...field} 
                                        />
                                    </FormControl>
                                    <FormDescription>
                                        One-line summary of the most important progress
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="detail"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Detailed Progress</FormLabel>
                                    <FormControl>
                                        <Textarea 
                                            placeholder="What specific tasks were completed?"
                                            className="min-h-[100px]"
                                            {...field} 
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="nextAction"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Next Steps</FormLabel>
                                    <FormControl>
                                        <Input 
                                            placeholder="Priority for next week" 
                                            {...field} 
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="risk"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Risks & Blockers</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="Any obstacles or potential delays? (optional)"
                                            {...field}
                                            value={field.value || ""}
                                            onChange={(e) => field.onChange(e.target.value)}
                                        />
                                    </FormControl>
                                    <FormDescription>
                                        Leave empty if no issues this week
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <DialogFooter className="pt-4">
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting ? "Saving..." : (isEdit ? "Update" : "Save")}
                            </Button>
                        </DialogFooter>

                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
};