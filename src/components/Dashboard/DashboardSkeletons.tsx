import { useTranslations } from "next-intl";

export function ReportSkeleton() {
    const t = useTranslations("LineChart");
    return (
        <div role="status" className="grid items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <span className="sr-only">{t("loading")}</span>
            <div aria-hidden className="space-y-5 rounded-3xl border bg-card p-4 motion-safe:animate-pulse sm:p-7">
                <div className="h-6 w-1/2 rounded-full bg-muted" />
                <div className="h-10 w-1/3 rounded-xl bg-muted" />
                <div className="h-48 rounded-2xl bg-muted sm:h-60" />
                <div className="flex justify-between">
                    {[0, 1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-7 w-[14%] rounded-lg bg-muted" />
                    ))}
                </div>
            </div>
            <div aria-hidden className="space-y-5 rounded-3xl border bg-card p-4 motion-safe:animate-pulse sm:p-7">
                <div className="h-6 w-2/3 rounded-full bg-muted" />
                <div className="h-4 rounded-full bg-muted" />
                {[0, 1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center justify-between">
                        <div className="h-4 w-1/2 rounded-full bg-muted" />
                        <div className="h-8 w-12 rounded-full bg-muted" />
                    </div>
                ))}
            </div>
        </div>
    );
}

export function CatalogSkeleton({ categories = false, toolbar = false }: { categories?: boolean; toolbar?: boolean }) {
    const t = useTranslations(categories ? "Categories" : "Items");
    return (
        <div role="status" className="space-y-5">
            <span className="sr-only">{t("loading")}</span>
            {toolbar && (
                <div aria-hidden className="flex flex-wrap justify-between gap-3 motion-safe:animate-pulse">
                    <div className="h-12 max-w-md flex-auto basis-56 rounded-full bg-muted" />
                    <div className="h-11 w-28 rounded-full bg-muted" />
                </div>
            )}
            <div aria-hidden className="h-4 w-24 rounded-full bg-muted motion-safe:animate-pulse" />
            <div
                aria-hidden
                className={
                    categories ? "grid gap-3 md:grid-cols-2 xl:grid-cols-3" : "divide-y rounded-3xl border bg-card"
                }
            >
                {[0, 1, 2].map((i) => (
                    <div
                        key={i}
                        className={
                            categories
                                ? "flex min-h-24 items-center gap-3 rounded-3xl border bg-card p-4 motion-safe:animate-pulse"
                                : "flex items-center gap-3 p-2 motion-safe:animate-pulse sm:gap-5 sm:p-4"
                        }
                    >
                        <div
                            className={
                                categories ? "size-11 rounded-2xl bg-muted" : "size-16 rounded-2xl bg-muted sm:size-24"
                            }
                        />
                        <div className="min-w-0 flex-1 space-y-3">
                            <div className="h-4 w-2/3 rounded-full bg-muted" />
                            <div className="h-3 w-1/2 rounded-full bg-muted" />
                            {!categories && <div className="h-4 w-1/3 rounded-full bg-muted" />}
                        </div>
                        <div className="size-9 rounded-full bg-muted" />
                    </div>
                ))}
            </div>
        </div>
    );
}
