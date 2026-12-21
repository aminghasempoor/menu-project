import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import useCategories from "@/lib/hooks/useCategories";
import useRequest from "@/lib/hooks/useRequest";
import { DELETE_CATEGORY } from "@/lib/utils/apiRoutes";
import { useEditCategoryStore } from "@/lib/utils/useEditCategoryStore";

export default function DeleteCategory({ name }: { name: string }) {
    const t = useTranslations("Categories");
    const request = useRequest({ notification: true, auth: true });
    const { mutateCategories } = useCategories();
    const { id, isLoadingData, setLoadingData } = useEditCategoryStore();

    async function remove() {
        const current = useEditCategoryStore.getState();
        if (id === null || id !== current.id || !current.isOpen || current.isLoadingData) return;
        if (!window.confirm(t("confirmDelete", { name }))) return;
        setLoadingData(true);
        try {
            await request(`${DELETE_CATEGORY}/${id}`, "delete");
            if (useEditCategoryStore.getState().id === id) {
                useEditCategoryStore.setState({ isOpen: false, id: null });
            }
            void mutateCategories();
        } catch {
            // Keep the editor open after a failed deletion.
        } finally {
            setLoadingData(false);
        }
    }

    return (
        <Button
            type="button"
            variant="destructive"
            disabled={isLoadingData}
            onClick={remove}
            className="min-h-11 rounded-full motion-reduce:transition-none"
        >
            {t("delete_item")}
        </Button>
    );
}
