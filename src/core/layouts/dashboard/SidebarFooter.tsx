import { useTranslations } from "next-intl";
import { Power } from "lucide-react";
import useRequest from "@/lib/hooks/useRequest";
import { GET_LOGOUT_ROUTE } from "@/lib/utils/apiRoutes";
import useUserStore from "@/lib/utils/userStore";
import { useRouter } from "@/i18n/routing";

const SidebarFooterComponent = ({ compact }: { compact: boolean }) => {
    const t = useTranslations("Sidebar");
    const { logout, user } = useUserStore();
    const router = useRouter();
    const requestServer = useRequest({ notification: false, auth: true });
    const handleLogOut = async () => {
        try {
            await requestServer(GET_LOGOUT_ROUTE, "post");
            await logout();
            router.replace("/");
        } catch (error) {
            console.log(error);
        }
    };
    return (
        <footer className="mt-auto pt-8">
            <div className="border-t border-current/20 pt-3">
                {!compact && (
                    <div className="flex items-center gap-3 px-2 py-3">
                        <span
                            aria-hidden
                            className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground"
                        >
                            {user.username.slice(0, 1).toUpperCase()}
                        </span>
                        <bdi className="truncate">{user.username}</bdi>
                    </div>
                )}
                <button
                    type="button"
                    onClick={handleLogOut}
                    aria-label={t("log_out")}
                    title={compact ? t("log_out") : undefined}
                    className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm hover:bg-white/10 focus-visible:outline"
                >
                    <Power aria-hidden className="size-5 shrink-0" />
                    {!compact && t("log_out")}
                </button>
            </div>
        </footer>
    );
};
export default SidebarFooterComponent;
