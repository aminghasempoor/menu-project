import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { RowActionsProps } from "..";
import UserDialog from "../../UserDialog";

export default function EditForm({ user, onSaved }: RowActionsProps & { onSaved: () => void }) {
    const t = useTranslations("UserManagement");
    return (
        <UserDialog user={user} onSaved={onSaved}>
            <Button variant="outline" size="sm">
                {t("edit")}
            </Button>
        </UserDialog>
    );
}
