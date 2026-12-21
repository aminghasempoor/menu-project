import { useTranslations } from "next-intl";

export default function Loading() {
    const t = useTranslations("Categories");
    return (
        <div role="status" className="space-y-5">
            <span className="sr-only">{t("loading")}</span>
            <div className="h-12 max-w-md rounded-full border bg-card motion-safe:animate-pulse" />
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2].map((id) => (
                    <div key={id} className="h-24 rounded-3xl border bg-card motion-safe:animate-pulse" />
                ))}
            </div>
        </div>
    );
}
