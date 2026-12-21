"use client";
import { useRouter } from "@/i18n/routing";
import React, { useEffect } from "react";
import useUserStore from "@/lib/utils/userStore";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export function LoginStatus({ redirecting = false }: { redirecting?: boolean }) {
    const t = useTranslations("LoginPage");
    return (
        <div
            role="status"
            className="flex min-h-svh items-center justify-center gap-3 bg-background px-6 text-foreground"
        >
            <LoaderCircle aria-hidden className="size-6 text-primary motion-safe:animate-spin" />
            {t(redirecting ? "redirecting" : "checking")}
        </div>
    );
}

export default function WithoutAuthMiddleware({ children }: { children: React.ReactNode }) {
    const t = useTranslations("LoginPage");
    const router = useRouter();
    const { isAuth, initAuthState, errorState, getUser } = useUserStore();
    const [retrying, setRetrying] = React.useState(false);

    useEffect(() => {
        if (initAuthState && isAuth) router.replace("/dashboard");
    }, [isAuth, initAuthState, router]);

    if (!initAuthState || isAuth || retrying) return <LoginStatus redirecting={isAuth} />;
    if (errorState) {
        return (
            <div className="flex min-h-svh flex-col items-center justify-center gap-5 bg-background px-6 text-center">
                <p role="alert">{t("sessionError")}</p>
                <Button
                    className="min-h-11 rounded-xl motion-reduce:transition-none"
                    onClick={async () => {
                        setRetrying(true);
                        try {
                            await getUser();
                        } finally {
                            setRetrying(false);
                        }
                    }}
                >
                    {t("retry")}
                </Button>
            </div>
        );
    }
    return <>{children}</>;
}
