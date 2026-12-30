"use client";
import useUserStore from "@/lib/utils/userStore";
import WithAuthMiddleware from "@/core/middlewares/WithAuthMiddleware";
import PageStatus from "@/core/PageStatus";
import { useTranslations } from "next-intl";
import React from "react";
import DashboardLayout from "@/core/layouts/dashboard";

const Layout = ({ children }: { children: React.ReactNode }) => {
    const t = useTranslations();
    const isAuth = useUserStore((state) => state.isAuth);
    const initAuthState = useUserStore((state) => state.initAuthState);
    if (!initAuthState && !isAuth) return <PageStatus label={t("LoginPage.checking")} />;

    return (
        <WithAuthMiddleware>
            <DashboardLayout>{children}</DashboardLayout>
        </WithAuthMiddleware>
    );
};

export default Layout;
