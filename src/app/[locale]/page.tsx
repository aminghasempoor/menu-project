"use client";
import ErrorComponent from "@/components/FirstPage/Error";
import FirstPageContent from "@/components/FirstPage/FirstPageContent";
import { VenueProvider } from "@/components/VenueProvider";
import { usePublicVenue } from "@/lib/hooks/usePublicMenu";
import Loading from "./loading";

export default function Home() {
    const { data: venue, error } = usePublicVenue();
    if (!venue && !error) return <Loading />;
    if (!venue) return <ErrorComponent />;
    return (
        <VenueProvider venue={venue}>
            <FirstPageContent />
        </VenueProvider>
    );
}
