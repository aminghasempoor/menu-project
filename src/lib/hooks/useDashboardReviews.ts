"use client";

import useSWR from "swr";
import useRequest from "@/lib/hooks/useRequest";
import { GET_RATING } from "@/lib/utils/apiRoutes";
import useUserStore from "@/lib/utils/userStore";
import type { CustomerReview } from "@/lib/utils/useCustomerReview";

export function useDashboardReviews() {
    const username = useUserStore((state) => state.user.username);
    const request = useRequest({ auth: true, notification: false });
    const url = username ? GET_RATING + encodeURIComponent(username) : null;

    return useSWR<CustomerReview[]>(
        url ? ["dashboard-reviews", url] : null,
        async ([, endpoint]: [string, string]) => {
            const response = await request(endpoint);
            const ratings = response.data.data;
            if (!Array.isArray(ratings)) throw new Error("Invalid ratings response");
            return ratings;
        },
        {
            revalidateOnFocus: false,
            shouldRetryOnError: false,
        }
    );
}
