"use client";

import type { User } from "@/lib/hooks/useUserManagement";
import DeleteForm from "./Delete";
import EditForm from "./Edit";

export interface RowActionsProps {
    user: User;
}

export default function RowActions({ user, onSaved }: RowActionsProps & { onSaved: () => void }) {
    return (
        <div
            role="group"
            aria-label={user.username}
            className="flex flex-wrap gap-2 [&>button]:min-h-11 [&>button]:rounded-full motion-reduce:[&>button]:transition-none"
        >
            <EditForm user={user} onSaved={onSaved} />
            {user.role === "manager" && <DeleteForm user={user} onDeleted={onSaved} />}
        </div>
    );
}
