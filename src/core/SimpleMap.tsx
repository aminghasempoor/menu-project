"use client";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { useVenue } from "@/components/VenueProvider";
import markerIconPng from "/public/marker.svg";

const markerIcon = new L.Icon({
    iconUrl: markerIconPng.src,
    iconSize: [25, 41],
    iconAnchor: [12.5, 41],
    popupAnchor: [0, -82],
});

export default function ContactMapSection() {
    const t = useTranslations("ContactUs");
    const user = useVenue();
    const address = user?.address?.trim();
    const phone = user?.telephone?.trim();
    const lat = Number(user?.lat);
    const lng = Number(user?.lng);
    const hasMap = Boolean(user?.lat?.trim() && user?.lng?.trim() && Math.abs(lat) <= 90 && Math.abs(lng) <= 180);
    if (!address && !phone && !hasMap) return null;

    return (
        <div className="page-gutter mb-12 mt-3">
            <div className="flex flex-col overflow-hidden rounded-3xl border bg-card text-card-foreground md:flex-row">
                {(address || phone) && (
                    <address className="flex min-w-0 flex-1 flex-col justify-center gap-6 p-6 text-start not-italic md:p-10">
                        {address && (
                            <div className="flex items-start gap-4">
                                <MapPin aria-hidden className="mt-1 size-5 shrink-0 text-primary" />
                                <div className="min-w-0">
                                    <p className="text-sm text-muted-foreground">{t("address")}</p>
                                    <bdi className="mt-1 block text-lg font-semibold [overflow-wrap:anywhere]">
                                        {address}
                                    </bdi>
                                </div>
                            </div>
                        )}
                        {phone && (
                            <a
                                href={`tel:${phone.replace(/[\s()-]/g, "")}`}
                                className="flex min-h-11 items-start gap-4 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                            >
                                <Phone aria-hidden className="mt-1 size-5 shrink-0 text-primary" />
                                <span className="min-w-0">
                                    <span className="text-sm text-muted-foreground">{t("number")}</span>
                                    <bdi
                                        dir="ltr"
                                        className="mt-1 block text-lg font-semibold text-primary underline-offset-4 hover:underline [overflow-wrap:anywhere]"
                                    >
                                        {phone}
                                    </bdi>
                                </span>
                            </a>
                        )}
                    </address>
                )}
                {hasMap && (
                    <div className="isolate h-64 min-w-0 md:h-80 md:flex-1">
                        <MapContainer center={[lat, lng]} zoom={16} scrollWheelZoom={false} className="h-full w-full">
                            <TileLayer
                                url="https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png"
                                attribution='&copy; <a href="https://stadiamaps.com/">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                            />
                            <Marker position={[lat, lng]} icon={markerIcon} alt={address || user?.name_fa} />
                        </MapContainer>
                    </div>
                )}
            </div>
        </div>
    );
}
