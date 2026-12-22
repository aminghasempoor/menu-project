"use client";
import { SubmitLabel } from "@/components/ui/SubmitLabel";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import { isAxiosError } from "axios";
import useUserStore from "@/lib/utils/userStore";
import { useTranslations } from "next-intl";
import useRequest from "@/lib/hooks/useRequest";
import { CHANGE_PASSWORD } from "@/lib/utils/apiRoutes";

interface PasswordForm {
    current_password: string;
    new_password: string;
    confirm_password: string;
}

export default function UserSettings() {
    const t = useTranslations("Settings");
    const requestServer = useRequest({ auth: true, notification: false });
    const user = useUserStore((state) => state.user);
    const {
        register,
        setError,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
    } = useForm<PasswordForm>({
        defaultValues: {
            current_password: "",
            new_password: "",
            confirm_password: "",
        },
    });

    const [visible, setVisible] = useState<Partial<Record<keyof PasswordForm, boolean>>>({});
    const [feedback, setFeedback] = useState<"success" | "error" | null>(null);

    const onSubmit = async (data: PasswordForm) => {
        setFeedback(null);
        try {
            await requestServer(CHANGE_PASSWORD, "post", {
                data: {
                    new_password: data.new_password,
                    current_password: data.current_password,
                },
            });
            reset();
            setVisible({});
            setFeedback("success");
        } catch (error) {
            const response = isAxiosError(error) ? error.response : undefined;
            if (response?.status === 422) {
                const { errors: fields, message } = response.data ?? {};
                const name = fields?.new_password && !fields.current_password ? "new_password" : "current_password";
                const detail = fields?.[name]?.[0] ?? message;
                if (typeof detail === "string" && detail.trim()) {
                    setError(name, { type: "server", message: detail }, { shouldFocus: true });
                    return;
                }
            }
            setFeedback("error");
        }
    };

    return (
        <section
            aria-labelledby="settings-title"
            className="mx-auto grid max-w-5xl items-start gap-5 lg:grid-cols-5 motion-safe:animate-in motion-safe:fade-in motion-safe:[animation-duration:300ms]"
        >
            <h2 id="settings-title" className="text-2xl font-bold tracking-tight sm:text-3xl lg:col-span-5">
                {t("title")}
            </h2>
            <section
                aria-labelledby="profile-title"
                className="min-w-0 rounded-3xl border bg-card p-5 text-card-foreground sm:p-6 lg:col-span-2"
            >
                <h3 id="profile-title" className="text-lg font-semibold">
                    {t("profile")}
                </h3>
                <dl className="mt-2 divide-y">
                    {(
                        [
                            ["user_name", user.username],
                            ["email", user.email],
                            ["phone_number", user.phone_number],
                        ] as const
                    ).map(([label, value]) => (
                        <div key={label} className="space-y-1 py-4 last:pb-0">
                            <dt className="text-sm text-muted-foreground">{t(label)}</dt>
                            <dd className="font-medium [overflow-wrap:anywhere]">
                                {value?.trim() ? (
                                    <bdi dir={label === "user_name" ? "auto" : "ltr"}>{value}</bdi>
                                ) : (
                                    <span className="text-muted-foreground">{t("notProvided")}</span>
                                )}
                            </dd>
                        </div>
                    ))}
                </dl>
            </section>

            <form
                aria-labelledby="password-title"
                noValidate
                onChange={() => setFeedback(null)}
                onSubmit={handleSubmit(onSubmit)}
                aria-busy={isSubmitting}
                className="min-w-0 space-y-5 rounded-3xl border bg-card p-5 text-card-foreground sm:p-6 lg:col-span-3"
            >
                <h3 id="password-title" className="text-lg font-semibold">
                    {t("changePassword")}
                </h3>
                <p className="text-sm text-muted-foreground" id="password-hint">
                    {t("password_min_length")}
                </p>
                {(["current_password", "new_password", "confirm_password"] as const).map((name) => {
                    const error = errors[name];
                    const Icon = visible[name] ? EyeOff : Eye;
                    const confirm = name === "confirm_password";
                    return (
                        <div key={name} className="space-y-2">
                            <label htmlFor={name} className="block text-sm font-medium">
                                {t(name)}
                            </label>
                            <div className="relative">
                                <input
                                    {...register(name, {
                                        required: t("required"),
                                        minLength: confirm
                                            ? undefined
                                            : { value: 8, message: t("password_min_length") },
                                        validate: (value, values) =>
                                            !confirm || value === values.new_password || t("passwords_do_not_match"),
                                    })}
                                    id={name}
                                    required
                                    readOnly={isSubmitting}
                                    type={visible[name] ? "text" : "password"}
                                    autoComplete={name === "current_password" ? "current-password" : "new-password"}
                                    aria-invalid={!!error}
                                    aria-describedby={error ? name + "-error" : confirm ? undefined : "password-hint"}
                                    className="h-12 w-full rounded-xl border border-input bg-background ps-4 pe-12 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
                                />
                                <button
                                    type="button"
                                    aria-controls={name}
                                    aria-label={t(visible[name] ? "hide" : "show", { field: t(name) })}
                                    onClick={() => setVisible((previous) => ({ ...previous, [name]: !previous[name] }))}
                                    className="absolute end-0.5 top-0.5 grid size-11 place-items-center rounded-xl hover:bg-accent focus-visible:outline"
                                >
                                    <Icon aria-hidden className="size-5" />
                                </button>
                            </div>
                            {error && (
                                <p
                                    id={name + "-error"}
                                    role="alert"
                                    className="text-sm text-destructive [overflow-wrap:anywhere]"
                                >
                                    {error.message}
                                </p>
                            )}
                        </div>
                    );
                })}
                {feedback === "error" && (
                    <p role="alert" className="text-sm text-destructive">
                        {t("error_msg")}
                    </p>
                )}
                {feedback === "success" && (
                    <p role="status" className="text-sm font-medium">
                        {t("password_changed_successfully")}
                    </p>
                )}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="min-h-12 w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline focus-visible:outline-offset-2 disabled:opacity-60 motion-safe:transition-opacity"
                >
                    <SubmitLabel
                        pending={isSubmitting}
                        label={t("submit")}
                        pendingLabel={t("saving")}
                    />
                </button>
            </form>
        </section>
    );
}
