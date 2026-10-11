"use client";
import axios from "axios";
import Notifications from "@/core/components/notifications";
import { successRequest } from "@/lib/utils/successHandler";
import { errorRequest, errorResponse, errorSetting } from "@/lib/utils/errorHandler";
import { useTranslations } from "next-intl";
import useUserStore from "@/lib/utils/userStore";
import ToastStore from "@/lib/utils/ToastStore";

export interface RequestOptions {
    auth?: boolean;
    data?: Record<string, string> | FormData;
    requestOptions?: {
        headers?: Record<string, string>;
    };
    notification?: boolean;
    pending?: boolean;
    success?: {
        notification: {
            show: boolean;
        };
    };
    failed?: {
        notification: {
            show: boolean;
        };
    };
}

const defaultOptions: RequestOptions = {
    auth: false,
    data: {},
    requestOptions: {
        headers: {},
    },
    notification: true,
    pending: true,
    success: {
        notification: {
            show: true,
        },
    },
    failed: {
        notification: {
            show: true,
        },
    },
};

const useRequest = (initOptions: RequestOptions = {}) => {
    const t = useTranslations();
    const clearSession = useUserStore((state) => state.clearSession);
    const { pushToastList, dismissToastList } = ToastStore();

    function requestServer(url: string, method: string = "get", options?: RequestOptions) {
        // merged per call so options from one request never leak into the next
        let _options: RequestOptions = { ...defaultOptions, ...initOptions, ...options };

        if (_options.auth) {
            const isFormData = _options.data instanceof FormData;
            _options = {
                ..._options,
                requestOptions: {
                    ...(_options.requestOptions || {}),
                    headers: {
                        ...(_options.requestOptions?.headers || {}),
                        ...(isFormData ? {} : { "Content-Type": "application/json" }), // فقط اگه FormData نیست
                    },
                },
            };
        }

        // authenticated calls go through the Next proxy, which adds the token from the httpOnly cookie
        const base = process.env.NEXT_PUBLIC_API_URL;
        if (_options.auth && base && url.startsWith(base)) url = "/api/proxy" + url.slice(base.length);

        const showFailed = (_options.notification ?? true) && (_options.failed?.notification?.show ?? true);

        if (showFailed && (_options.pending ?? true)) {
            dismissToastList(["pending", "warning", "error", "success"]);
            Notifications(pushToastList, "pending", t);
        }

        return axios({
            url: url,
            method: method,
            data: _options.data,
            ..._options.requestOptions,
        })
            .then((response) => {
                successRequest(pushToastList, dismissToastList, response, t, _options);
                return response;
            })
            .catch((error) => {
                if (error.response) {
                    errorResponse(pushToastList, dismissToastList, error.response, clearSession, t, showFailed);
                } else if (error.request) {
                    errorRequest(dismissToastList, t, showFailed);
                } else {
                    errorSetting(dismissToastList, t, showFailed);
                }
                throw error; // callers' try/catch now actually runs
            });
    }

    return requestServer;
};

export default useRequest;
