"use client";
import { useMenuType } from "@/lib/hooks/useMenuType";
import useUserStore from "@/lib/utils/userStore";
import useSWR from "swr";
import useRequest from "@/lib/hooks/useRequest";
import { GET_CATEGORIES } from "@/lib/utils/apiRoutes";

export interface Category {
    name?: string | null;
    username?: string | null;
    name_fa: string;
    id: number;
}

interface ApiResponse {
    data: {
        data: Category[];
    };
}

const useCategories = () => {
    const menuType = useMenuType();
    const username = useUserStore((state) => state.user.username);
    const requestServer = useRequest({ notification: false, auth: true });

    const fetcher = ([url]: [string, string]) =>
        requestServer(url).then((res: ApiResponse) => res.data.data);

    const { data, error, isLoading, mutate } = useSWR<Category[]>(
        [`${GET_CATEGORIES}?menu_type=${menuType}`, username],
        fetcher,
        {
            revalidateIfStale: true,
            revalidateOnFocus: false,
            revalidateOnReconnect: true,
            keepPreviousData: false,
        }
    );

    return {
        categories: data ?? [],
        loadingCategories: isLoading,
        errorCategories: !!error,
        mutateCategories: mutate,
    };
};

export default useCategories;
