"use client";
import { toast } from "@/hooks/use-toast";
import { CircleAlert } from "lucide-react";
import React from "react";
type ToastType = "pending" | "error" | "warning" | "success";

const ErrorNotification = (
    pushToastList: (toast_type: ToastType, toast_id: string) => void,
    notificationType: "pending" | "warning" | "error" | "success",
    t: (key: string) => string,
    status?: number,
    message?: string
) => {
    const toastId = toast({
        title: `${t("Notifications.title")}`,
        description: (
            <div className="flex flex-col items-start justify-start text-red-600">
                <div className="flex items-center">
                    <CircleAlert aria-hidden className="shrink-0" />
                    <div>
                        <span className="text-xl">
                            {t("Notifications.error")} : {status}
                        </span>
                        <p>{message}</p>
                    </div>
                </div>
            </div>
        ) as React.ReactNode, // Cast to React.ReactNode here
    });
    pushToastList(notificationType, toastId.id);
};
export default ErrorNotification;
