import { Pencil, Tags } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Category } from "@/lib/hooks/useCategories";
import { useEditCategoryStore } from "@/lib/utils/useEditCategoryStore";

export function CategoryContent({ category, admin }: { category: Category; admin: boolean }) {
    const t = useTranslations("Categories");
    const locale = useLocale();
    const openEditDialog = useEditCategoryStore((state) => state.openEditDialog);
    const english = category.name?.trim();
    const primary = locale === "en" && english ? english : category.name_fa;
    const secondary = locale === "en" ? category.name_fa : english;

    return (
        <button
            type="button"
            id={`category-row-${category.id}`}
            aria-haspopup="dialog"
            onClick={() => openEditDialog(category.id)}
            className="group flex h-full min-h-24 w-full items-center gap-3 rounded-3xl border bg-card p-4 text-start text-card-foreground hover:border-primary/50 hover:bg-accent/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary motion-safe:transition-colors"
        >
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                <Tags aria-hidden className="size-5" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1 [overflow-wrap:anywhere]">
                <bdi className="font-semibold">{primary}</bdi>
                {secondary && secondary !== primary && (
                    <bdi className="text-sm text-muted-foreground">{secondary}</bdi>
                )}
                {admin && category.username && <bdi className="text-sm font-medium">{category.username}</bdi>}
            </span>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground group-hover:bg-primary group-hover:text-primary-foreground motion-safe:transition-colors">
                <Pencil aria-hidden className="size-4" />
                <span className="sr-only">{t("edit")}</span>
            </span>
        </button>
    );
}
