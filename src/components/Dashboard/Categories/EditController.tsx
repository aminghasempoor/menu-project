import { useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useMenuType } from "@/lib/hooks/useMenuType";
import { useGetEditCategory } from "@/lib/hooks/useGetEditCategory";
import { useEditCategoryStore } from "@/lib/utils/useEditCategoryStore";
import { EditItem } from "./Edit";

export function EditController() {
    const id = useEditCategoryStore((state) => (state.isOpen ? state.id : null));
    const [attempt, setAttempt] = useState(0);
    if (id === null) return null;
    return <CategoryDetails key={`${id}-${attempt}`} id={id} retry={() => setAttempt((n) => n + 1)} />;
}

function CategoryDetails({ id, retry }: { id: number; retry: () => void }) {
    const t = useTranslations("Categories");
    const close = useEditCategoryStore((state) => state.closeEditDialog);
    const menuType = useMenuType();
    const { loading, data } = useGetEditCategory(id);

    if (data?.id === id && String(data.menu_type) === menuType) {
        return <EditItem data={data} />;
    }

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) close();
            }}
        >
            <DialogContent
                aria-describedby={undefined}
                onCloseAutoFocus={(event) => {
                    event.preventDefault();
                    if (!useEditCategoryStore.getState().isOpen) {
                        (
                            document.getElementById(`category-row-${id}`) ?? document.getElementById("category-search")
                        )?.focus();
                    }
                }}
                className="w-[92vw] max-w-sm rounded-3xl bg-card p-5 text-card-foreground sm:rounded-3xl"
            >
                <DialogTitle>{t("editCategory")}</DialogTitle>
                {loading ? (
                    <p role="status" className="flex items-center gap-2">
                        <Loader2 aria-hidden className="size-5 text-primary motion-safe:animate-spin" />
                        {t("loading")}
                    </p>
                ) : (
                    <p role="alert">{t("detailError")}</p>
                )}
                <div className="flex flex-wrap justify-end gap-2">
                    <Button type="button" className="min-h-11 rounded-full" variant="outline" onClick={close}>
                        {t("close")}
                    </Button>
                    {!loading && (
                        <Button type="button" className="min-h-11 rounded-full" onClick={retry}>
                            {t("retry")}
                        </Button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
