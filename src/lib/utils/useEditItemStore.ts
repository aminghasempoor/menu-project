import { create } from "zustand";

type EditItemState = {
    saved: boolean;
    isOpen: boolean;
    isLoadingData: boolean;
    setLoadingData: (isLoadingData: boolean) => void;
    id: number | null;
    openEditDialog: (id: number) => void;
    closeEditDialog: () => void;
};

export const useEditItemStore = create<EditItemState>((set) => ({
    saved: false,
    isOpen: false,
    isLoadingData: false,
    setLoadingData: (isLoadingData) => set({ isLoadingData: isLoadingData }),
    id: null,
    openEditDialog: (id) => set({ isOpen: true, id, saved: false }),
    closeEditDialog: () => set({ isOpen: false }),
}));
