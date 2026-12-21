import { useTranslations } from "next-intl";

export default function ReviewSkeleton() {
    const t = useTranslations("Overview");
    return (
        <div role="status" className="space-y-5">
            <span className="sr-only">{t("loading")}</span>
            <div className="h-20 rounded-3xl border bg-card motion-safe:animate-pulse" />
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
