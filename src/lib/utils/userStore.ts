"use client";
import { create } from "zustand";
import axios from "axios";
import { GET_USER_ROUTE } from "@/lib/utils/apiRoutes";

export interface User {
    username: string;
    email: string | null;
    phone_number: string | null;
    role: "admin" | "user" | "manager"; // یا هر نقش دیگه‌ای که داری
}

interface UserStoreState {
    isAuth: boolean;
    errorState: boolean;
    userChangedLanguage: boolean;
    initAuthState: boolean;
    user: User;
    clearUser: () => void;
    changeUser: (user: User) => void;
    changeUserLanguage: (language: string) => void;
    changeAuthState: (isAuth: boolean) => void;
    changeInitAuth: (initAuthState: boolean) => void;
    changeLanguageState: (userChangedLanguage: boolean) => void;
    clearSession: () => void;
    logout: () => Promise<void>;
    getUser: () => Promise<void>;
    initialize: () => Promise<void>;
}

const useUserStore = create<UserStoreState>((set, get) => ({
    isAuth: false,
    userChangedLanguage: false,
    initAuthState: false,
    errorState: false,
    user: {
        username: "",
        email: "",
        phone_number: "",
        role: "user",
    },

    clearUser: () =>
        set({
            user: {
                username: "",
                email: "",
                phone_number: "",
                role: "user",
            },
        }),

    changeUser: (user: User) => set({ user }),

    changeUserLanguage: (language: string) =>
        set((state) => ({
            user: { ...state.user, user_language: language },
        })),

    changeAuthState: (isAuth: boolean) => set({ isAuth }),

    changeInitAuth: (initAuthState: boolean) => set({ initAuthState }),

    changeLanguageState: (userChangedLanguage: boolean) => set({ userChangedLanguage }),

    // the token lives in an httpOnly cookie (cleared by the server); this only resets client state
    clearSession: () => set({ isAuth: false, initAuthState: true, errorState: false }),

    logout: async () => {
        get().clearUser();
        get().changeAuthState(false);
        get().changeInitAuth(true);
        get().clearSession();
    },

    getUser: async () => {
        try {
            const { data } = await axios.get(GET_USER_ROUTE);
            set({ user: data.data, isAuth: true, initAuthState: true, errorState: false });
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                if (error.response && error.response.status === 401) {
                    get().clearSession();
                    return; // plain logged-out, not an error
                }
            }
            set({
                isAuth: false,
                initAuthState: true,
                errorState: true,
            });
        }
    },

    // the cookie is sent automatically; a 401 simply leaves the user logged out
    initialize: () => get().getUser(),
}));
export default useUserStore;
