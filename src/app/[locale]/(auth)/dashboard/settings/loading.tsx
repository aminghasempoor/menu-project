import { useTranslations } from "next-intl";

export default function Loading() {
    const t = useTranslations("Overview");
    return (
        <div role="status" className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-5">
            <span className="sr-only">{t("loading")}</span>
            <div className="h-9 w-40 rounded-full bg-muted motion-safe:animate-pulse lg:col-span-5" />
            <div className="h-72 rounded-3xl border bg-card motion-safe:animate-pulse lg:col-span-2" />
            <div className="h-96 rounded-3xl border bg-card motion-safe:animate-pulse lg:col-span-3" />
        </div>
    );
}
