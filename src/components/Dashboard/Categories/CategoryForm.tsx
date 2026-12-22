import { SubmitLabel } from "@/components/ui/SubmitLabel";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useEditCategoryStore } from "@/lib/utils/useEditCategoryStore";
import type { CategoryValues } from "./CategoryPanel";
import DeleteCategory from "./DeleteCategory";

type Props = {
    form: UseFormReturn<CategoryValues>;
    onSubmit: (values: CategoryValues) => Promise<void>;
    originalName?: string;
};

export default function CategoryForm({ form, onSubmit, originalName }: Props) {
    const t = useTranslations("Categories");
    const busy = useEditCategoryStore((state) => state.isLoadingData);
    const { errors, isSubmitting } = form.formState;
    const editing = originalName !== undefined;

    return (
        <Form {...form}>
            <form
                noValidate
                onSubmit={form.handleSubmit(onSubmit)}
                aria-busy={isSubmitting}
                className="space-y-5 px-5 py-4"
            >
                {(["name_fa", "name"] as const).map((name) => (
                    <FormField
                        key={name}
                        control={form.control}
                        name={name}
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t(name === "name_fa" ? "persianName" : "englishName")}</FormLabel>
                                <FormControl>
                                    <Input
                                        {...field}
                                        dir={name === "name_fa" ? "rtl" : "ltr"}
                                        lang={name === "name_fa" ? "fa" : "en"}
                                        autoComplete="off"
                                        aria-required={name === "name_fa"}
                                        readOnly={busy}
                                        className="h-12 rounded-2xl bg-background px-4 md:text-base motion-reduce:transition-none"
                                    />
                                </FormControl>
                                <FormMessage role="alert" className="[overflow-wrap:anywhere]" />
                            </FormItem>
                        )}
                    />
                ))}
                {errors.root?.server && (
                    <p role="alert" className="text-sm text-destructive">
                        {errors.root.server.message}
                    </p>
                )}
                <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center">
                    <Button
                        disabled={busy || isSubmitting}
                        type="submit"
                        className="min-h-12 flex-1 rounded-full font-semibold motion-reduce:transition-none"
                    >
                        <SubmitLabel
                            pending={isSubmitting}
                            label={t(editing ? "save" : "add_item")}
                            pendingLabel={t("saving")}
                        />
                    </Button>
                    {editing && <DeleteCategory name={originalName} />}
                </div>
            </form>
        </Form>
    );
}
