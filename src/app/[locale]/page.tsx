import ErrorComponent from "@/components/FirstPage/Error";
import FirstPageContent from "@/components/FirstPage/FirstPageContent";
import { VenueProvider } from "@/components/VenueProvider";
import { getVenue } from "@/lib/server/venue";

export default async function Home() {
    const venue = await getVenue();
    if (!venue) return <ErrorComponent />;
    return (
        <VenueProvider venue={venue}>
            <FirstPageContent />
        </VenueProvider>
    );
}
