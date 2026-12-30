"use client";
import { SubmitLabel } from "@/components/ui/SubmitLabel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import React from "react";
import useUserStore from "@/lib/utils/userStore";
import axios from "axios";
import { loginFormSchema } from "@/lib/utils/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Link } from "@/i18n/routing";
import LanguageSwitcher from "@/core/LanguageToggleButton";
import { ModeToggle } from "@/core/ThemeToggleButton";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { GET_LOGIN_ROUTE } from "@/lib/utils/apiRoutes";
import { z } from "zod";
import Image from "next/image";
import backGround from "/public/random.jpg";
type LoginFormType = z.infer<ReturnType<typeof loginFormSchema>>;

export function LoginForm() {
    const t = useTranslations();
    const [showPassword, setShowPassword] = React.useState(false);
    const { getUser } = useUserStore();
    const [errorMessage, setErrorMessage] = React.useState("");
    const form = useForm({
        resolver: zodResolver(loginFormSchema(t)),
        mode: "onChange",
        defaultValues: {
            user_name: "",
            password: "",
        },
    });

    async function onSubmit(values: LoginFormType) {
        setErrorMessage("");
        try {
            const { data } = await axios.post(GET_LOGIN_ROUTE, {
                username: values.user_name,
                password: values.password,
            });
            const token = data?.data?.token;
            if (typeof token !== "string" || !token) {
                setErrorMessage(t("LoginPage.sessionError"));
                return;
            }
            sessionStorage.setItem("_token", token);
            await getUser();
            if (!useUserStore.getState().isAuth) setErrorMessage(t("LoginPage.sessionError"));
        } catch (error) {
            const status = axios.isAxiosError(error) ? error.response?.status : undefined;
            if (status === 401 || status === 422) setErrorMessage(t("LoginPage.invalid"));
            else if (status === 429) setErrorMessage(t("LoginPage.rateLimit"));
            else setErrorMessage(t("LoginPage.unavailable"));
        }
    }

    const PasswordIcon = showPassword ? EyeOff : Eye;
    const inputClass = "h-12 rounded-xl border-input bg-card px-3.5 md:text-base motion-reduce:transition-none";
    const headingClass = "font-serif tracking-tight rtl:font-doran rtl:tracking-normal rtl:leading-relaxed";
    const entrance =
        "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:[animation-duration:450ms]";

    return (
        <div className="grid min-h-svh grid-rows-[auto_1fr] bg-background font-sans text-foreground rtl:font-pinar md:grid-cols-[42%_1fr] md:grid-rows-1 lg:grid-cols-2">
            <div className="relative isolate flex min-h-[32svh] flex-col items-start justify-between gap-6 overflow-hidden bg-stone-950 p-6 text-orange-50 md:p-[clamp(32px,5vw,86px)]">
                <Image
                    src={backGround}
                    alt=""
                    priority
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="-z-20 object-cover motion-safe:animate-in motion-safe:zoom-in-[1.06] motion-safe:[animation-duration:1600ms]"
                />
                <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#211109cf,transparent_42%,#190e09f5)]" />
                <Link
                    href="/"
                    dir="ltr"
                    className="flex min-h-11 items-center gap-2.5 rounded-lg font-serif text-3xl tracking-tight focus-visible:outline"
                >
                    <svg
                        aria-hidden
                        className="size-10 text-orange-200"
                        viewBox="0 0 42 42"
                        stroke="currentColor"
                        strokeLinecap="round"
                        fill="none"
                        strokeWidth="2.1"
                    >
                        <path d="M4 29a17 17 0 0 1 34 0ZM2 34h38M21 12v-2m-3 0h6M10 29a11 11 0 0 1 22 0M16 29a5 5 0 0 1 10 0" />
                        <path d="M6 9l2 2M34 11l2-2M21 2v3" />
                    </svg>
                    Menulita
                </Link>
                <p
                    className={`${headingClass} ${entrance} max-w-[10em] text-balance text-4xl drop-shadow-md md:text-[clamp(42px,5vw,80px)] md:leading-[1.15]`}
                >
                    {t("LoginPage.tagline")}
                </p>
            </div>
            <div className="flex min-w-0 flex-col items-center px-6 pb-7 pt-3.5 md:px-[7vw] md:py-8">
                <div className="flex items-center gap-3 self-end">
                    <LanguageSwitcher />
                    <ModeToggle />
                </div>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        onChange={() => setErrorMessage("")}
                        aria-busy={form.formState.isSubmitting}
                        className={`${entrance} my-auto w-full max-w-[400px] py-3 md:py-12`}
                    >
                        <h1 className={`${headingClass} text-[clamp(34px,3.8vw,56px)] leading-tight`}>
                            {t("LoginPage.welcome")}
                        </h1>
                        <p className="mb-6 mt-3 text-sm text-muted-foreground">{t("LoginPage.intro")}</p>
                        <FormField
                            control={form.control}
                            name="user_name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("LoginPage.user_name")}</FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            dir="ltr"
                                            autoComplete="username"
                                            autoCapitalize="none"
                                            spellCheck={false}
                                            className={inputClass}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem className="mt-4">
                                    <FormLabel>{t("LoginPage.password")}</FormLabel>
                                    <div className="relative" dir="ltr">
                                        <FormControl>
                                            <Input
                                                {...field}
                                                type={showPassword ? "text" : "password"}
                                                autoComplete="current-password"
                                                className={`${inputClass} pr-12`}
                                            />
                                        </FormControl>
                                        <button
                                            type="button"
                                            aria-label={t(
                                                showPassword ? "LoginPage.hidePassword" : "LoginPage.showPassword"
                                            )}
                                            onClick={() => setShowPassword((visible) => !visible)}
                                            className="absolute right-0.5 top-0.5 grid size-11 place-items-center rounded-xl hover:bg-accent focus-visible:outline"
                                        >
                                            <PasswordIcon aria-hidden className="size-5" />
                                        </button>
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <p role="alert" className="mt-4 text-sm text-destructive empty:hidden">
                            {errorMessage}
                        </p>
                        <Button
                            disabled={form.formState.isSubmitting}
                            type="submit"
                            aria-label={t(form.formState.isSubmitting ? "LoginPage.signingIn" : "LoginPage.login")}
                            className="mt-6 h-12 w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 motion-reduce:transition-none"
                        >
                            <SubmitLabel
                                pending={form.formState.isSubmitting}
                                label={t("LoginPage.login")}
                                pendingLabel={t("LoginPage.signingIn")}
                            />
                            {!form.formState.isSubmitting && <ArrowRight aria-hidden className="rtl:rotate-180" />}
                        </Button>
                    </form>
                </Form>
            </div>
        </div>
    );
}
