"use client";

import { SubmitLabel } from "@/components/ui/SubmitLabel";
import { useId, useState, type ReactElement } from "react";
import { useTranslations } from "next-intl";
import { isAxiosError } from "axios";
import { toast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useRequest from "@/lib/hooks/useRequest";
import type { User } from "@/lib/hooks/useUserManagement";
import { GET_USERS } from "@/lib/utils/apiRoutes";

const fields = [
    ["username", "text"],
    ["name_fa", "text"],
    ["password", "password"],
    ["email", "email"],
    ["phone_number", "tel"],
    ["telephone", "tel"],
    ["address", "text"],
    ["lat", "text"],
    ["lng", "text"],
] as const;
type Values = Record<(typeof fields)[number][0], string>;

interface Props {
    user?: User;
    children: ReactElement;
    onSaved: () => void;
}

export default function UserDialog({ user, children, onSaved }: Props) {
    const t = useTranslations("UserManagement");
    const id = useId();
    const [open, setOpen] = useState(false);
    const request = useRequest({ auth: true, notification: false });
    const {
        register,
        reset,
        handleSubmit,
        setError,
        formState: { isSubmitting, errors },
    } = useForm<Values>();

    function changeOpen(next: boolean) {
        if (isSubmitting) return;
        reset({
            username: user?.username ?? "",
            name_fa: user?.name_fa ?? "",
            password: "",
            email: user?.email ?? "",
            phone_number: user?.phone_number ?? "",
            telephone: user?.telephone ?? "",
            address: user?.address ?? "",
            lat: user?.lat ?? "",
            lng: user?.lng ?? "",
        });
        setOpen(next);
    }

    async function save({ password, ...details }: Values) {
        try {
            await request(user ? `${GET_USERS}/${user.id}` : GET_USERS, "post", {
                data: user ? details : { ...details, password },
            });
        } catch (error) {
            const response = isAxiosError(error) ? error.response : undefined;
            if (response?.status === 422) {
                const issues = response.data?.errors;
                let found = false;
                for (const [name] of fields) {
                    if (user && name === "password") continue;
                    const messages = issues?.[name];
                    const message = Array.isArray(messages) ? messages[0] : undefined;
                    if (typeof message !== "string" || !message.trim()) continue;
                    setError(name, { type: "server", message }, { shouldFocus: !found });
                    found = true;
                }
                if (found) return;
            }
            setError("root", { message: t("saveError") });
            return;
        }
        reset();
        setOpen(false);
        toast({ title: t(user ? "edit_success" : "createSuccess") });
        onSaved();
    }

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto overscroll-contain rounded-3xl bg-card p-4 text-card-foreground sm:rounded-3xl sm:p-6">
                <DialogHeader>
                    <DialogTitle className="text-start text-xl">{t(user ? "edit" : "add_user")}</DialogTitle>
                    <DialogDescription className="text-start">
                        {t(user ? "edit_description" : "addHint")}
                    </DialogDescription>
                </DialogHeader>
                <form noValidate aria-busy={isSubmitting} onSubmit={handleSubmit(save)} className="min-w-0 space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                        {fields.map(([name, type]) => {
                            if (user && name === "password") return null;
                            const optional = name === "email" || name === "phone_number";
                            const fieldId = `${id}-${name}`;
                            const error = errors[name]?.message;
                            return (
                                <div
                                    key={name}
                                    className={`min-w-0 space-y-2 ${name === "password" || name === "address" ? "sm:col-span-2" : ""}`}
                                >
                                    <Label htmlFor={fieldId}>{t(name)}</Label>
                                    <Input
                                        id={fieldId}
                                        type={type}
                                        required={!optional}
                                        readOnly={isSubmitting}
                                        dir={name === "name_fa" || name === "address" ? "auto" : "ltr"}
                                        autoComplete={name === "password" ? "new-password" : "off"}
                                        aria-invalid={!!error}
                                        aria-describedby={error || name === "password" ? fieldId + "-hint" : undefined}
                                        className="h-11 rounded-xl bg-background motion-reduce:transition-none"
                                        {...register(name, {
                                            required: optional ? false : t("required"),
                                            validate: (value) =>
                                                optional || name === "password" || !!value.trim() || t("required"),
                                            minLength:
                                                name === "password"
                                                    ? { value: 8, message: t("passwordHint") }
                                                    : undefined,
                                            pattern:
                                                name === "email"
                                                    ? {
                                                          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                                          message: t("invalid_email"),
                                                      }
                                                    : undefined,
                                        })}
                                    />
                                    {(error || name === "password") && (
                                        <p
                                            id={fieldId + "-hint"}
                                            className={`text-sm [overflow-wrap:anywhere] ${error ? "text-destructive" : "text-muted-foreground"}`}
                                        >
                                            {error || t("passwordHint")}
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    {errors.root && (
                        <p role="alert" className="text-sm text-destructive">
                            {errors.root.message}
                        </p>
                    )}
                    <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isSubmitting}
                            onClick={() => changeOpen(false)}
                            className="min-h-11 rounded-full motion-reduce:transition-none"
                        >
                            {t("cancel")}
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="min-h-11 rounded-full motion-reduce:transition-none"
                        >
                            <SubmitLabel
                                pending={isSubmitting}
                                label={t(user ? "save_change" : "add_user")}
                                pendingLabel={t("saving")}
                            />
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
