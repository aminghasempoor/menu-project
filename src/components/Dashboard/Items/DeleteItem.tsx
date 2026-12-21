import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import useFoods from "@/lib/hooks/useFoods";
import useRequest from "@/lib/hooks/useRequest";
import { DELETE_ITEM } from "@/lib/utils/apiRoutes";
import { useEditItemStore } from "@/lib/utils/useEditItemStore";

export default function DeleteItem() {
    const t = useTranslations("Items");
    const request = useRequest({ notification: true, auth: true });
    const { mutateFoods } = useFoods();
    const { id, isLoadingData, setLoadingData } = useEditItemStore();

    async function remove() {
        if (id === null || isLoadingData || !window.confirm(t("confirmDelete"))) return;
        setLoadingData(true);
        try {
            await request(`${DELETE_ITEM}/${id}`, "delete");
            if (useEditItemStore.getState().id === id) {
                useEditItemStore.setState({ isOpen: false, id: null });
            }
            void mutateFoods();
        } catch {
            // useRequest shows the error. Keep the form open for another attempt.
        } finally {
            setLoadingData(false);
        }
    }

    return (
        <Button
            type="button"
            id="delete_item"
            variant="destructive"
            onClick={remove}
            disabled={isLoadingData}
            className="min-h-11 rounded-full motion-reduce:transition-none"
        >
            {t("delete_item")}
        </Button>
    );
}
