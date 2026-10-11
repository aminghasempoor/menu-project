"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import useUserStore from "@/lib/utils/userStore";

// only the admin area needs the session; public menu visitors skip the /profile/info call
const InitUser = () => {
    const initialize = useUserStore((state) => state.initialize);
    const needsAuth = /^\/(fa|en)\/(dashboard|login)(\/|$)/.test(usePathname());

    useEffect(() => {
        if (needsAuth) initialize();
    }, [needsAuth, initialize]);

    return null;
};

export default InitUser;
