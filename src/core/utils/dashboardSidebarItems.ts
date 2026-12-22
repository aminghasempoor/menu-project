import { ExternalLink, LayoutDashboard, MessageSquare, Settings, Tags, Users, Utensils } from "lucide-react";

export function getDashboardSidebarItems(t: (key: string) => string) {
    return [
        { title: t("overview"), url: "/dashboard", icon: LayoutDashboard },
        { title: t("items"), url: "/dashboard/items", icon: Utensils },
        { title: t("category"), url: "/dashboard/categories", icon: Tags },
        { title: t("customer_review"), url: "/dashboard/customer-review", icon: MessageSquare },
        { title: t("user-management"), url: "/dashboard/user-management", icon: Users, adminOnly: true },
        { title: t("settings"), url: "/dashboard/settings", icon: Settings },
        { title: t("viewMenu"), url: "/", icon: ExternalLink },
    ];
}
