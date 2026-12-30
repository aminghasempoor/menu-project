import { SubmitLabel } from "@/components/ui/SubmitLabel";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import useCategories from "@/lib/hooks/useCategories";
import { useEditItemStore } from "@/lib/utils/useEditItemStore";
import DeleteItem from "./DeleteItem";
import ImageUpload from "./ImageUpload";
import type { ItemFormProps } from "./ItemPanel";

const control = "min-h-12 rounded-2xl bg-background px-4 text-start md:text-base motion-reduce:transition-none";

export default function ItemForm({ form, onSubmit, isEdit }: ItemFormProps) {
    const t = useTranslations("Items");
    const busy = useEditItemStore((state) => state.isLoadingData);
    const { categories, loadingCategories, errorCategories, mutateCategories } = useCategories();

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} aria-busy={busy} className="space-y-5 px-4 md:px-1">
                <div className="grid gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                    <div className="min-w-0 space-y-4">
                        <FormField
                            control={form.control}
                            name="image"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("upload_image")}</FormLabel>
                                    <ImageUpload inputRef={field.ref} value={field.value} onChange={field.onChange} />
                                    <FormMessage role="alert" />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="price"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {t("price")} ({t("unit")})
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            inputMode="numeric"
                                            placeholder={t("hezar_toman")}
                                            className={control}
                                        />
                                    </FormControl>
                                    <FormMessage role="alert" />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="category_id"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("choose_category")}</FormLabel>
                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                        disabled={loadingCategories || errorCategories || !categories.length}
                                    >
                                        <FormControl>
                                            <SelectTrigger ref={field.ref} onBlur={field.onBlur} className={control}>
                                                <SelectValue
                                                    placeholder={loadingCategories ? t("loading") : t("choose")}
                                                />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent className="motion-reduce:!animate-none">
                                            {categories.map((category) => (
                                                <SelectItem
                                                    className="min-h-11"
                                                    key={category.id}
                                                    value={String(category.id)}
                                                >
                                                    <bdi>{category.name_fa}</bdi>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errorCategories ? (
                                        <div role="alert" className="text-sm">
                                            <p>{t("categoryError")}</p>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className="mt-2 min-h-11 rounded-full motion-reduce:transition-none"
                                                onClick={() => void mutateCategories()}
                                            >
                                                {t("retry")}
                                            </Button>
                                        </div>
                                    ) : !loadingCategories && !categories.length ? (
                                        <p role="status" className="text-sm text-muted-foreground">
                                            {t("noCategories")}
                                        </p>
                                    ) : null}
                                    <FormMessage role="alert" />
                                </FormItem>
                            )}
                        />
                    </div>
                    <div className="min-w-0 space-y-4">
                        <FormField
                            control={form.control}
                            name="name_fa"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("persianName")}</FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            dir="rtl"
                                            maxLength={255}
                                            placeholder={t("name")}
                                            className={control}
                                        />
                                    </FormControl>
                                    <FormMessage role="alert" />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("englishName")}</FormLabel>
                                    <FormControl>
                                        <Input {...field} dir="ltr" maxLength={255} className={control} />
                                    </FormControl>
                                    <FormMessage role="alert" />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="ingredients"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("ingredient")}</FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            dir="auto"
                                            maxLength={255}
                                            placeholder={t("ingredient")}
                                            className={control}
                                        />
                                    </FormControl>
                                    <FormMessage role="alert" />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("optionalDescription")}</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            {...field}
                                            dir="auto"
                                            maxLength={255}
                                            rows={3}
                                            placeholder={t("description")}
                                            className={control}
                                        />
                                    </FormControl>
                                    <FormMessage role="alert" />
                                </FormItem>
                            )}
                        />
                    </div>
                </div>
                <FormField
                    control={form.control}
                    name="is_recommended"
                    render={({ field }) => (
                        <FormItem className="flex items-center justify-between gap-3 space-y-0 rounded-2xl bg-muted px-4">
                            <FormLabel className="flex min-h-12 flex-1 cursor-pointer items-center">
                                {t("set_recommended")}
                            </FormLabel>
                            <FormControl>
                                <Switch
                                    ref={field.ref}
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    className="motion-reduce:transition-none motion-reduce:[&>span]:transition-none"
                                />
                            </FormControl>
                        </FormItem>
                    )}
                />
                {form.formState.errors.root?.server?.message && (
                    <p role="alert" className="rounded-2xl border border-destructive/40 p-3 text-sm">
                        {form.formState.errors.root.server.message}
                    </p>
                )}
                <div className="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:justify-end">
                    {isEdit && <DeleteItem />}
                    <Button
                        disabled={busy}
                        type="submit"
                        className="min-h-12 rounded-full px-6 font-semibold motion-reduce:transition-none"
                    >
                        <SubmitLabel
                            pending={form.formState.isSubmitting}
                            label={isEdit ? t("saveChanges") : t("add_item")}
                            pendingLabel={t("saving")}
                        />
                    </Button>
                </div>
            </form>
        </Form>
    );
}
