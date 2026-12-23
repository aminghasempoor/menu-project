import { useTranslations } from "next-intl";

export default function Loading() {
    const t = useTranslations("Overview");
    return (
        <div role="status" className="mx-auto grid max-w-5xl items-start gap-5 lg:grid-cols-5">
            <span className="sr-only">{t("loading")}</span>
            <div className="h-9 w-40 rounded-full bg-muted motion-safe:animate-pulse lg:col-span-5" />
            {["lg:col-span-2", "lg:col-span-3"].map((span, index) => (
                <div
                    key={span}
                    aria-hidden
                    className={`space-y-6 rounded-3xl border bg-card p-5 motion-safe:animate-pulse sm:p-6 ${span}`}
                >
                    <div className="h-6 w-1/2 rounded-full bg-muted" />
                    {[0, 1, 2].map((id) => (
                        <div key={id} className="space-y-2">
                            <div className="h-4 w-1/3 rounded-full bg-muted" />
                            <div className={index ? "h-12 rounded-xl bg-muted" : "h-5 w-2/3 rounded-full bg-muted"} />
                        </div>
                    ))}
                    {index === 1 && <div className="h-11 w-1/2 rounded-xl bg-muted" />}
                </div>
            ))}
        </div>
    );
}
