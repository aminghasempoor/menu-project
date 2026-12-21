"use client";

import { useTranslations } from "next-intl";

export default function LoadingSection() {
    const t = useTranslations("FirstPage");

    return (
        <div role="status" className="min-h-svh mb-20">
            <span className="sr-only">{t("loading")}</span>
            <div aria-hidden className="motion-safe:animate-pulse">
                <div className="page-gutter flex min-h-[clamp(16rem,44svh,32rem)] items-end bg-muted py-8 md:py-12">
                    <div className="h-12 w-2/3 max-w-lg rounded-xl bg-primary/10" />
                </div>
                <div className="page-gutter mb-6 flex gap-2 overflow-hidden border-b py-3">
                    {[0, 1, 2, 3].map((item) => (
                        <div key={item} className="h-11 w-28 shrink-0 rounded-full bg-muted" />
                    ))}
                </div>
                <div className="page-gutter">
                    <div className="mb-5 border-b pb-3">
                        <div className="h-9 w-40 rounded-lg bg-muted" />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {[0, 1, 2].map((item) => (
                            <div key={item} className="overflow-hidden rounded-3xl border bg-card">
                                <div className="aspect-[16/10] bg-muted" />
                                <div className="space-y-3 p-5">
                                    <div className="h-6 w-2/3 rounded-lg bg-muted" />
                                    <div className="h-4 w-full rounded-lg bg-muted" />
                                    <div className="flex items-center justify-between pt-3">
                                        <div className="h-5 w-1/3 rounded-lg bg-muted" />
                                        <div className="size-10 rounded-full bg-muted" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
