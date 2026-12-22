"use client";

import { SubmitLabel } from "@/components/ui/SubmitLabel";
import { useRef, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { RowActionsProps } from "@/components/Dashboard/UserManagement/RowActions";
import { useTranslations } from "next-intl";
import { toast } from "@/hooks/use-toast";
import useRequest from "@/lib/hooks/useRequest";
import { GET_USERS } from "@/lib/utils/apiRoutes";

const DeleteForm = ({ user, onDeleted }: RowActionsProps & { onDeleted: () => void }) => {
    const t = useTranslations("UserManagement");
    const requestServer = useRequest({ auth: true, notification: false });
    const [openDelete, setOpenDelete] = useState(false);
    const [loading, setLoading] = useState(false);

    const [failed, setFailed] = useState(false);
    const deleted = useRef(false);

    function changeOpen(open: boolean) {
        if (loading) return;
        setFailed(false);
        setOpenDelete(open);
    }

    const handleDelete = async () => {
        if (loading || deleted.current || user.role !== "manager") return;
        setFailed(false);
        try {
            setLoading(true);
            await requestServer(`${GET_USERS}/${user.id}`, "delete");
        } catch {
            setFailed(true);
            setLoading(false);
            return;
        }
        deleted.current = true;
        setOpenDelete(false);
        toast({ title: t("deleteSuccess") });
        onDeleted();
    };

    return (
        <Dialog open={openDelete} onOpenChange={changeOpen}>
            <DialogTrigger asChild>
                <Button variant="destructive" size="sm" disabled={loading}>
                    {t("delete")}
                </Button>
            </DialogTrigger>

            <DialogContent
                className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain rounded-3xl bg-card p-5 text-start text-card-foreground sm:rounded-3xl"
                onCloseAutoFocus={(event) => {
                    if (deleted.current) {
                        event.preventDefault();
                        document.getElementById("users-title")?.focus();
                    }
                }}
            >
                <DialogHeader className="min-w-0">
                    <DialogTitle className="text-start text-xl">{t("delete")}</DialogTitle>
                    <DialogDescription className="pt-2 text-start leading-relaxed [overflow-wrap:anywhere]">
                        {t("delete_description", { username: `\u2068${user.username}\u2069` })}
                    </DialogDescription>
                </DialogHeader>
                {failed && (
                    <p role="alert" className="text-sm text-destructive">
                        {t("deleteError")}
                    </p>
                )}
                <div className="flex flex-wrap justify-end gap-2 border-t pt-4" aria-busy={loading}>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => changeOpen(false)}
                        disabled={loading}
                        className="min-h-11 rounded-full motion-reduce:transition-none"
                    >
                        {t("cancel")}
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={handleDelete}
                        disabled={loading}
                        className="min-h-11 rounded-full motion-reduce:transition-none"
                    >
                        <SubmitLabel
                            pending={loading}
                            label={t("delete")}
                            pendingLabel={t("deleting")}
                        />
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default DeleteForm;
