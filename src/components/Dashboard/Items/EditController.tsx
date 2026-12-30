import { useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useEditItemStore } from "@/lib/utils/useEditItemStore";
import { useGetEditItem } from "@/lib/hooks/useGetEditItem";
import { EditItem } from "./Edit";

export function EditController() {
    const id = useEditItemStore((state) => (state.isOpen ? state.id : null));
    const [attempt, setAttempt] = useState(0);
    if (id === null) return null;
    return <ItemDetails key={`${id}-${attempt}`} id={id} retry={() => setAttempt((n) => n + 1)} />;
}

function ItemDetails({ id, retry }: { id: number; retry: () => void }) {
    const t = useTranslations("Items");
    const close = useEditItemStore((state) => state.closeEditDialog);
    const { loading, data } = useGetEditItem(id);

    if (data) return <EditItem data={data} />;

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) close();
            }}
        >
            <DialogContent
                aria-describedby={undefined}
                className="w-[92vw] max-w-sm rounded-3xl bg-card p-5 text-card-foreground sm:rounded-3xl"
                onCloseAutoFocus={(event) => {
                    event.preventDefault();
                    if (!useEditItemStore.getState().isOpen) document.getElementById(`item-row-${id}`)?.focus();
                }}
            >
                <DialogTitle>{t("editItem")}</DialogTitle>
                {loading ? (
                    <p role="status" className="flex items-center gap-2">
                        <Loader2 aria-hidden className="size-5 text-primary motion-safe:animate-spin" />
                        {t("loading")}
                    </p>
                ) : (
                    <p role="alert">{t("loadError")}</p>
                )}
                <div className="flex flex-wrap justify-end gap-2">
                    <Button
                        type="button"
                        className="min-h-11 rounded-full motion-reduce:transition-none"
                        variant="outline"
                        onClick={close}
                    >
                        {t("close")}
                    </Button>
                    {!loading && (
                        <Button
                            type="button"
                            className="min-h-11 rounded-full motion-reduce:transition-none"
                            onClick={retry}
                        >
                            {t("retry")}
                        </Button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
