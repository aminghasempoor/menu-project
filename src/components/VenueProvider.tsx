"use client";
import { createContext, useContext } from "react";

export interface Venue {
    id: number;
    username: string;
    icon: string | null;
    icon_dark: string | null;
    name_fa: string;
    email: string | null;
    telephone: string | null;
    has_restaurant: boolean;
    lat: string;
    lng: string;
    address: string;
}

const VenueContext = createContext<Venue | null>(null);

export const VenueProvider = ({ venue, children }: { venue: Venue; children: React.ReactNode }) => (
    <VenueContext.Provider value={venue}>{children}</VenueContext.Provider>
);

export const useVenue = () => useContext(VenueContext);
