"use client";

import { useEffect, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import useUserStore from "@/lib/utils/userStore";

export default function UserMiddleware({ children }: { children: ReactNode }) {
    const isAdmin = useUserStore((state) => state.user.role === "admin");
    const router = useRouter();
    const t = useTranslations("LoginPage");

    useEffect(() => {
        if (!isAdmin) router.replace("/dashboard");
    }, [isAdmin, router]);

    if (!isAdmin) return <p role="status">{t("redirecting")}</p>;
    return <>{children}</>;
}
