"use client";
import { useEffect, useState } from "react";
import useRequest from "@/lib/hooks/useRequest";
import { GET_REPORTS } from "@/lib/utils/apiRoutes";

export interface ReportEntry {
    day: string;
    sum: number;
}

export interface FoodView {
    id: number;
    name: string;
    sum: number;
}

interface ApiResponse {
    data: {
        data: { site_view: ReportEntry[]; food_views?: FoodView[] };
    };
}

const useReports = () => {
    const requestServer = useRequest({ notification: false, auth: true });

    const [reports, setReports] = useState<ReportEntry[]>([]);
    const [foodViews, setFoodViews] = useState<FoodView[]>([]);
    const [loadingReports, setLoadingReports] = useState<boolean>(true);
    const [errorReports, setErrorReports] = useState<boolean>(false);

    const fetchReports = async () => {
        setLoadingReports(true);
        setErrorReports(false);
        try {
            const response = (await requestServer(GET_REPORTS)) as ApiResponse;
            const views = response.data.data?.site_view;
            const foods = response.data.data?.food_views;
            setReports(Array.isArray(views) ? views : []);
            setFoodViews(Array.isArray(foods) ? foods : []);
        } catch (error) {
            console.error(error);
            setErrorReports(true);
        } finally {
            setLoadingReports(false);
        }
    };

    useEffect(() => {
        fetchReports();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return {
        reports,
        foodViews,
        loadingReports,
        errorReports,
        refetchReports: fetchReports,
    };
};

export default useReports;
