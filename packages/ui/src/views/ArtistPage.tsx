import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { GalleryGrid } from "../components/GalleryGrid";
import { Button } from "../primitives/Button";
import { api } from "../lib/api";
import { MOCK_ARTISTS, delay } from "../lib/mock";
import { navigateWithTransition } from "../lib/navigation";
import type { ArtworkSummary } from "../components/ArtworkCard";
import styles from "./ArtistPage.module.css";

type StatusFilter = "all" | "active" | "upcoming" | "sold";

interface ArtistFull {
        id: number;
        name: string;
        slug: string;
        bio: string;
        nationality: string;
        artworks: ArtworkSummary[];
}

const FILTERS: { label: string; value: StatusFilter }[] = [
        { label: "All", value: "all" },
        { label: "Active", value: "active" },
        { label: "Upcoming", value: "upcoming" },
        { label: "Sold", value: "sold" },
];

export function ArtistPage() {
        const { slug } = useParams<{ slug: string }>();
        const navigate = useNavigate();
        const [artist, setArtist] = useState<ArtistFull | null>(null);
        const [loading, setLoading] = useState(true);
        const [filter, setFilter] = useState<StatusFilter>("all");

        useEffect(() => {
                if (!slug) return;
                let cancelled = false;
                (
                        api.artists.get(
                                slug as unknown as number,
                        ) as Promise<ArtistFull>
                )
                        .then((data) => { if (!cancelled) setArtist(data); })
                        .catch(async () => {
                                await delay();
                                const found = MOCK_ARTISTS.find(
                                        (a) => a.slug === slug,
                                );
                                if (found && !cancelled) {
                                        setArtist({
                                                ...found,
                                                artworks: found.artworks as ArtworkSummary[],
                                        } as ArtistFull);
                                }
                        })
                        .finally(() => { if (!cancelled) setLoading(false); });
                return () => { cancelled = true; };
        }, [slug]);

        const filteredArtworks =
                artist?.artworks.filter(
                        (a) => filter === "all" || a.status === filter,
                ) ?? [];

        const handleArtworkClick = (id: number) => {
                navigateWithTransition(navigate, `/artworks/${id}`);
        };

        if (loading) {
                return (
                        <div className={styles.container}>
                                <div className={styles.header}>
                                        <div
                                                className={`${styles.nameSkeleton} skeleton`}
                                        />
                                        <div
                                                className={`${styles.bioSkeleton} skeleton`}
                                        />
                                </div>
                                <GalleryGrid artworks={[]} loading />
                        </div>
                );
        }

        if (!artist) {
                return (
                        <div className={styles.container}>
                                <p>Artist not found.</p>
                                <Button
                                        variant="secondary"
                                        onClick={() =>
                                                navigateWithTransition(
                                                        navigate,
                                                        "/",
                                                )
                                        }
                                >
                                        Back to Gallery
                                </Button>
                        </div>
                );
        }

        return (
                <div className={styles.container}>
                        <nav className={styles.breadcrumb}>
                                <Button
                                        variant="ghost"
                                        onClick={() =>
                                                navigateWithTransition(
                                                        navigate,
                                                        "/",
                                                )
                                        }
                                >
                                        Gallery
                                </Button>
                                <span className={styles.separator}>/</span>
                                <span>{artist.name}</span>
                        </nav>

                        <header className={styles.header}>
                                <h1 className={styles.name} data-testid="artist-name">{artist.name}</h1>
                                {artist.nationality && (
                                        <p className={styles.nationality}>
                                                {artist.nationality}
                                        </p>
                                )}
                                {artist.bio && (
                                        <p className={styles.bio} data-testid="artist-bio">
                                                {artist.bio}
                                        </p>
                                )}
                        </header>

                        <div className={styles.filters}>
                                {FILTERS.map((f) => (
                                        <Button
                                                key={f.value}
                                                variant={
                                                        filter === f.value
                                                                ? "primary"
                                                                : "secondary"
                                                }
                                                onClick={() =>
                                                        setFilter(f.value)
                                                }
                                        >
                                                {f.label}
                                        </Button>
                                ))}
                        </div>

                        <GalleryGrid
                                artworks={filteredArtworks}
                                onArtworkClick={handleArtworkClick}
                        />
                </div>
        );
}
