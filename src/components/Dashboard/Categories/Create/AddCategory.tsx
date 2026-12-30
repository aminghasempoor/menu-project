"use client";

import dynamic from "next/dynamic";

const CategoryPanel = dynamic(() => import("../CategoryPanel"), { ssr: false });

export function AddCategory() {
    return <CategoryPanel />;
}
