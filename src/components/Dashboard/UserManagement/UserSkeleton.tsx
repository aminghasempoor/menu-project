import { useTranslations } from "next-intl";

export default function UserSkeleton() {
    const t = useTranslations("Overview");
    return (
        <div role="status" className="divide-y rounded-3xl border bg-card px-5">
            <span className="sr-only">{t("loading")}</span>
            {[0, 1, 2, 3].map((id) => (
                <div key={id} className="flex items-center gap-4 py-5 motion-safe:animate-pulse">
                    <div className="flex-1 space-y-3">
                        <div className="h-4 w-1/2 rounded-full bg-muted" />
                        <div className="h-3 w-3/4 rounded-full bg-muted" />
                    </div>
                    <div className="h-10 w-16 rounded-full bg-muted" />
                </div>
            ))}
        </div>
    );
}
