import { useTranslations } from "next-intl";

export default function ReviewSkeleton() {
    const t = useTranslations("Overview");
    return (
        <div role="status" className="space-y-5">
            <span className="sr-only">{t("loading")}</span>
            <div
                aria-hidden
                className="flex items-center justify-between gap-3 rounded-3xl border bg-card p-5 motion-safe:animate-pulse"
            >
                <div className="h-9 w-1/3 rounded-xl bg-muted" />
                <div className="h-5 w-1/3 rounded-full bg-muted" />
            </div>
            <div aria-hidden className="flex flex-wrap gap-3 motion-safe:animate-pulse">
                <div className="h-12 flex-auto basis-52 rounded-full bg-muted" />
                <div className="h-12 w-40 rounded-full bg-muted" />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
                {[0, 1, 2, 3].map((id) => (
                    <div key={id} className="space-y-4 rounded-3xl border bg-card p-5 motion-safe:animate-pulse">
                        <div className="h-5 w-1/2 rounded-full bg-muted" />
                        <div className="h-3 rounded-full bg-muted" />
                        <div className="h-3 w-2/3 rounded-full bg-muted" />
                    </div>
                ))}
            </div>
        </div>
    );
}
