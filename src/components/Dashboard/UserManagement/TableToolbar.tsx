import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import UserDialog from "./UserDialog";

export default function TableToolbar({ onCreated }: { onCreated: () => void }) {
    const t = useTranslations("UserManagement");
    return (
        <UserDialog onSaved={onCreated}>
            <Button className="min-h-11 gap-2 rounded-full motion-reduce:transition-none">
                <Plus aria-hidden className="size-4" />
                {t("add_user")}
            </Button>
        </UserDialog>
    );
}
