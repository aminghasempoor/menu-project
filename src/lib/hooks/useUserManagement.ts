"use client";

import useSWR from "swr";
import useRequest from "@/lib/hooks/useRequest";
import { GET_USERS } from "@/lib/utils/apiRoutes";
import useUserStore from "@/lib/utils/userStore";

export type User = {
    username: string;
    id: number;
    email: string | null;
    phone_number: string | null;
    role: string | null;
    lat: string;
    lng: string;
    address: string;
    telephone: string;
    icon?: string;
    name_fa: string;
};

export function useUserManagement() {
    const { username, role } = useUserStore((state) => state.user);
    const request = useRequest({ auth: true, notification: false });
    const key = role === "admin" && username ? ["dashboard-users", username] : null;

    return useSWR<User[]>(
        key,
        async () => {
            const response = await request(GET_USERS);
            const users = response.data?.data;
            if (
                !Array.isArray(users) ||
                users.some((user) => !Number.isInteger(user?.id) || typeof user.username !== "string")
            ) {
                throw new Error("Invalid users response");
            }
            return users;
        },
        {
            revalidateOnFocus: false,
            shouldRetryOnError: false,
        }
    );
}
