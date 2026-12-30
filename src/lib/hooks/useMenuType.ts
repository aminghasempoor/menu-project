"use client";

import { createContext, useContext } from "react";

export type MenuType = "1" | "2";
export const MenuContext = createContext<MenuType>("1");
export const useMenuType = () => useContext(MenuContext);
