import { Navbar } from "@/components/Navbar";
import PoweredBy from "@/components/PoweredBy";
import ErrorComponent from "@/components/FirstPage/Error";
import { VenueProvider } from "@/components/VenueProvider";
import { getVenue } from "@/lib/server/venue";

export default async function Layout({ children }: { children: React.ReactNode }) {
    const venue = await getVenue();
    if (!venue) return <ErrorComponent />;
    return (
        <VenueProvider venue={venue}>
            <Navbar />
            {children}
            <PoweredBy />
        </VenueProvider>
    );
}
