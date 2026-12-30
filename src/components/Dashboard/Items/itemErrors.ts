import { isAxiosError } from "axios";
import type { UseFormSetError } from "react-hook-form";
import type { AddItemFormValues } from "./Create/AddItem";

const fields = ["image", "price", "category_id", "name_fa", "name", "ingredients", "description"] as const;

export function showItemErrors(error: unknown, setError: UseFormSetError<AddItemFormValues>, fallback: string) {
    const response = isAxiosError(error) ? error.response : undefined;
    const errors = response?.status === 422 ? response.data?.errors : undefined;
    let focused = false;
    for (const field of fields) {
        const messages = errors?.[field];
        if (!Array.isArray(messages) || typeof messages[0] !== "string" || !messages[0].trim()) continue;
        setError(field, { type: "server", message: messages[0] }, { shouldFocus: !focused });
        focused = true;
    }
    if (!focused) setError("root.server", { type: "server", message: fallback });
}
