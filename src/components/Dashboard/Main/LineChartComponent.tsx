"use client";

import { Area, AreaChart, CartesianGrid } from "recharts";
import { ChartContainer } from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import { useLocale, useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import useReports, { type ReportEntry } from "@/lib/hooks/useReports";
import { Statistics } from "./Statistics";

function lastFiveDays(reports: ReportEntry[], locale: string) {
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tehran" }).format(new Date());
    const date = new Date(today + "T00:00:00Z");
    const label = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
    return Array.from({ length: 5 }, (_, i) => {
        const day = new Date(date.getTime() - (4 - i) * 86400000);
        const key = day.toISOString().slice(0, 10);
        return { day: label.format(day), visits: Number(reports.find((row) => row.day === key)?.sum ?? 0) };
    });
}

export function LineChartComponent() {
    const t = useTranslations("LineChart");
    const locale = useLocale();
    const reduce = useReducedMotion();
    const { reports, foodViews, loadingReports, errorReports, refetchReports } = useReports();

    if (loadingReports) {
        return (
            <div role="status" className="grid gap-5 lg:grid-cols-[2fr_1fr]">
                <span className="sr-only">{t("loading")}</span>
                {[0, 1].map((key) => (
                    <div key={key} className="h-72 rounded-3xl border bg-card motion-safe:animate-pulse" />
                ))}
            </div>
        );
    }

    if (errorReports) {
        return (
            <div className="rounded-3xl border bg-card p-6 text-center">
                <p role="alert">{t("error")}</p>
                <Button className="mt-4 min-h-11 rounded-full motion-reduce:transition-none" onClick={refetchReports}>
                    {t("retry")}
                </Button>
            </div>
        );
    }

    const days = lastFiveDays(reports, locale);
    const total = days.reduce((sum, day) => sum + day.visits, 0);
    const number = new Intl.NumberFormat(locale);

    return (
        <div className="grid items-start gap-5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:[animation-duration:400ms] xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <section className="min-w-0 rounded-3xl border bg-card p-4 text-card-foreground sm:p-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-xl font-semibold">{t("title")}</h2>
                    <p className="text-sm text-muted-foreground">{t("period")}</p>
                </div>
                {!total ? (
                    <p role="status" className="py-16 text-center text-muted-foreground">
                        {t("empty")}
                    </p>
                ) : (
                    <>
                        <div className="my-5 flex flex-wrap items-center gap-3">
                            <strong className="text-4xl font-semibold tabular-nums">{number.format(total)}</strong>
                            <span className="rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                                {t("today", { count: number.format(days[4].visits) })}
                            </span>
                        </div>
                        <motion.div
                            dir="ltr"
                            initial={reduce ? false : { opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: reduce ? 0 : 0.45, ease: "easeOut" }}
                        >
                            <ChartContainer
                                aria-hidden
                                config={{ visits: { label: t("title"), color: "hsl(var(--primary))" } }}
                                className="h-48 w-full aspect-auto sm:h-60"
                            >
                                <AreaChart data={days} margin={{ top: 10, bottom: 8, left: 20, right: 20 }}>
                                    <defs>
                                        <linearGradient id="visitFill" x1="0" x2="0" y1="0" y2="1">
                                            <stop offset="0%" stopColor="var(--color-visits)" stopOpacity={0.28} />
                                            <stop offset="100%" stopColor="var(--color-visits)" stopOpacity={0.01} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid vertical={false} strokeDasharray="4 5" />
                                    <Area
                                        dataKey="visits"
                                        type="monotone"
                                        stroke="var(--color-visits)"
                                        strokeWidth={3}
                                        fill="url(#visitFill)"
                                        dot={{ r: 4, fill: "var(--color-visits)" }}
                                        isAnimationActive={false}
                                    />
                                </AreaChart>
                            </ChartContainer>
                            <dl className="flex justify-between gap-1">
                                {days.map(({ day, visits }) => (
                                    <div key={day} className="min-w-0 text-center">
                                        <dt dir="auto" className="text-xs text-muted-foreground">
                                            {day}
                                        </dt>
                                        <dd className="mt-1 break-all font-semibold tabular-nums">
                                            {number.format(visits)}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </motion.div>
                    </>
                )}
            </section>
            <Statistics foodViews={foodViews} />
        </div>
    );
}
