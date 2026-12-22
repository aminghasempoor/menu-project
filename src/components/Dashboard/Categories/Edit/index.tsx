"use client";

import dynamic from "next/dynamic";

const CategoryPanel = dynamic(() => import("../CategoryPanel"), { ssr: false });

export interface EditItemProps {
    id: number;
    name?: string | null;
    name_fa: string;
    menu_type: 1 | 2 | "1" | "2";
}

export function EditItem({ data }: { data: EditItemProps }) {
    return <CategoryPanel data={data} />;
}
