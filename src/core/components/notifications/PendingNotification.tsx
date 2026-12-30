import { toast } from "@/hooks/use-toast";
import { Clock } from "lucide-react";
import React from "react";
type ToastType = "pending" | "error" | "warning" | "success";
const PendingNotification = (
    pushToastList: (toast_type: ToastType, toast_id: string) => void,
    notificationType: "pending" | "warning" | "error" | "success",
    t: (key: string) => string
) => {
    const toastId = toast({
        title: `${t("Notifications.title")}`,
        description: (
            <div className="flex flex-col items-start justify-start">
                <div className="flex items-center">
                    <Clock aria-hidden className="shrink-0" />
                    <div className="flex">
                        <span className="text-xl">{t("Notifications.pending")}</span>
                    </div>
                </div>
            </div>
        ) as React.ReactNode, // Cast to React.ReactNode here
    });
    pushToastList(notificationType, toastId.id);
};
export default PendingNotification;
