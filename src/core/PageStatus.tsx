import { useTranslations } from "next-intl";
import styles from "./PageStatus.module.css";

export default function PageStatus({ label }: { label?: string }) {
    const t = useTranslations("Loading");

    return (
        <div
            role="status"
            className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground"
        >
            <svg
                aria-hidden
                viewBox="0 0 96 80"
                className="w-24 text-primary"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <ellipse cx="48" cy="68" rx="34" ry="4" fill="currentColor" opacity=".09" stroke="none" />
                <g className={styles.steam}>
                    <path d="M35 33c-5-6 4-9 0-15M48 29c-5-6 4-10 0-16M61 33c-5-6 4-9 0-15" />
                </g>
                <g className={styles.lid}>
                    <circle cx="48" cy="25" r="4" fill="currentColor" />
                    <path d="M16 59a32 30 0 0 1 64 0Z" className="fill-accent" />
                    <path d="M27 49q3-8 12-11" />
                </g>
                <path d="M9 59h78l-7 6H16Z" className="fill-card" />
            </svg>
            <p className="max-w-xs text-sm font-medium leading-6">{label ?? t("title")}</p>
        </div>
    );
}
