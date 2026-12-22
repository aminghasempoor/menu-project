import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { LoaderCircle, Power, RotateCcw, UserRound } from "lucide-react";
import useRequest from "@/lib/hooks/useRequest";
import { GET_LOGOUT_ROUTE } from "@/lib/utils/apiRoutes";
import useUserStore from "@/lib/utils/userStore";
import { useRouter } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { SidebarHint } from "./SidebarHint";

// Keep the request alive across drawer dismissal and breakpoint changes.
export function useSidebarLogout() {
    const logout = useUserStore((state) => state.logout);
    const router = useRouter();
    const requestServer = useRequest({ notification: false, auth: true });
    const [status, setStatus] = useState<"idle" | "pending" | "failed">("idle");
    const locked = useRef(false);

    const submit = async () => {
        if (locked.current) return;
        locked.current = true;
        setStatus("pending");
        try {
            await requestServer(GET_LOGOUT_ROUTE, "post");
        } catch {
            locked.current = false;
            setStatus("failed");
            return;
        }
        await logout();
        router.replace("/");
    };
    return { status, submit };
}

type FooterProps = { compact: boolean; logout: ReturnType<typeof useSidebarLogout> };

export default function SidebarFooterComponent({ compact, logout }: FooterProps) {
    const t = useTranslations("Sidebar");
    const roles = useTranslations("UserManagement");
    const user = useUserStore((state) => state.user);
    const name = user.username?.trim();
    const initial = Array.from(name || "")[0]?.toUpperCase();
    const role = user.role === "admin" || user.role === "manager" ? roles(user.role) : t("user");
    const pending = logout.status === "pending";
    const failed = logout.status === "failed";
    const label = pending ? t("loggingOut") : failed ? t("retryLogout") : t("log_out");
    const Icon = pending ? LoaderCircle : failed ? RotateCcw : Power;

    return (
        <footer className="mt-auto shrink-0 pt-6">
            <div className="space-y-2 border-t border-border pt-3">
                <div className={cn("flex items-center gap-3 py-2", compact ? "justify-center" : "px-2")}>
                    <span
                        aria-hidden
                        className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-semibold text-primary-foreground ring-2 ring-primary/20 ring-offset-2 ring-offset-card"
                    >
                        {initial || <UserRound className="size-5" />}
                    </span>
                    <div className={compact ? "sr-only" : "min-w-0 text-sm"}>
                        {name && (
                            <bdi title={name} className="block truncate font-semibold">
                                {name}
                            </bdi>
                        )}
                        <span className="text-xs text-muted-foreground">{role}</span>
                    </div>
                </div>
                {failed && (
                    <p role="alert" className={compact ? "sr-only" : "px-2 text-sm text-destructive"}>
                        {t("logoutFailed")}
                    </p>
                )}
                <SidebarHint compact={compact} label={label}>
                    <button
                        type="button"
                        onClick={logout.submit}
                        aria-busy={pending}
                        aria-disabled={pending}
                        aria-label={label}
                        className={cn(
                            "flex min-h-11 w-full items-center gap-3 rounded-xl text-sm font-medium focus-visible:outline focus-visible:outline-primary motion-safe:transition-[background-color,transform]",
                            compact ? "justify-center" : "px-3",
                            pending
                                ? "cursor-wait bg-secondary"
                                : "hover:bg-secondary/60 active:bg-secondary motion-safe:active:scale-95",
                            failed && "bg-destructive/10 text-destructive"
                        )}
                    >
                        <Icon aria-hidden className={cn("size-5 shrink-0", pending && "motion-safe:animate-spin")} />
                        {!compact && label}
                    </button>
                </SidebarHint>
            </div>
        </footer>
    );
}
