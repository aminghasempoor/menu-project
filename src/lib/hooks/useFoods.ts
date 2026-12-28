"use client";
import { useMenuType } from "@/lib/hooks/useMenuType";
import useUserStore from "@/lib/utils/userStore";
import useSWR from "swr";
import useRequest from "@/lib/hooks/useRequest";
import { GET_FOODS } from "@/lib/utils/apiRoutes";

export interface Food {
    category_name_fa?: string | null;
    name?: string | null;
    username?: string;
    is_recommended?: boolean;
    is_available: boolean;
    image: string;
    name_fa: string;
    id: number;
    description: string | null;
    price: string;
}

interface ApiResponse {
    data: {
        data: Food[];
    };
}

const useFoods = () => {
    const menuType = useMenuType();
    const username = useUserStore((state) => state.user.username);
    const requestServer = useRequest({ notification: false, auth: true });

    const fetcher = ([url]: [string, string]) => requestServer(url).then((res: ApiResponse) => res.data.data);

    const { data, error, isLoading, mutate } = useSWR<Food[]>(
        [`${GET_FOODS}?menu_type=${menuType}`, username],
        fetcher,
        {
            revalidateIfStale: true,
            revalidateOnFocus: false,
            revalidateOnReconnect: true,
            keepPreviousData: false,
        }
    );

    return {
        foods: data ?? [],
        loadingFoods: isLoading,
        errorFoods: !!error,
        mutateFoods: mutate,
    };
};

export default useFoods;
