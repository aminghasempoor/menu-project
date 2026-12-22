import type { EditItemProps } from "@/components/Dashboard/Categories/Edit";
import { useEffect, useState } from "react";
import useRequest from "@/lib/hooks/useRequest";
import { GET_EDIT_CATEGORY } from "@/lib/utils/apiRoutes";

export function useGetEditCategory(id?: null | number) {
    const requestServer = useRequest({ auth: true, notification: false });
    const [state, setState] = useState<{ data: EditItemProps | null; loading: boolean }>({ data: null, loading: true });

    useEffect(() => {
        if (!id) return;
        const fetchData = async () => {
            setState({ data: null, loading: true });
            try {
                const response = await requestServer(`${GET_EDIT_CATEGORY}/${id}`);
                setState({ data: response.data.data, loading: false });
            } catch (error) {
                console.error(error);
                setState({ data: null, loading: false });
            }
        };

        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    return state;
}
