"use client";
import { useRouter, usePathname } from "@/i18n/routing";
import React, { useEffect } from "react";
import useUserStore from "@/lib/utils/userStore";
import PageStatus from "@/core/PageStatus";
import { useTranslations } from "next-intl";

function WithAuthMiddleware({ children }: { children: React.ReactNode }) {
    const t = useTranslations("AuthMiddleware");
    const router = useRouter();
    const pathName = usePathname();

    const isAuth = useUserStore((state) => state.isAuth);
    const initAuthState = useUserStore((state) => state.initAuthState);

    useEffect(() => {
        if (!initAuthState) return;

        if (!isAuth) {
            router.replace("/login");
        }
    }, [isAuth, initAuthState, pathName, router]);
    if (!initAuthState || !isAuth) return <PageStatus label={t("title")} />;

    return <>{children}</>;
}

export default WithAuthMiddleware;
