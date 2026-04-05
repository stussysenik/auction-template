import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GalleryGrid } from "../components/GalleryGrid";
import { api } from "../lib/api";
import { MOCK_ARTWORKS, delay } from "../lib/mock";
import { navigateWithTransition } from "../lib/navigation";
import type { ArtworkSummary } from "../components/ArtworkCard";
import styles from "./Gallery.module.css";

/**
 * Gallery view -- the home page of the auction platform.
 * Fetches and displays all artworks in a responsive grid.
 */
export function Gallery() {
        const navigate = useNavigate();
        const [artworks, setArtworks] = useState<ArtworkSummary[]>([]);
        const [loading, setLoading] = useState(true);

        useEffect(() => {
                (api.artworks.list() as Promise<ArtworkSummary[]>)
                        .then((data) => setArtworks(data))
                        .catch(async () => {
                                await delay();
                                setArtworks(MOCK_ARTWORKS as ArtworkSummary[]);
                        })
                        .finally(() => setLoading(false));
        }, []);

        const handleArtworkClick = (id: number) => {
                navigateWithTransition(navigate, `/artworks/${id}`);
        };

        return (
                <div className={styles.container}>
                        <header className={styles.header}>
                                <h1 className={styles.title}>MillerScottie</h1>
                                <p className={styles.subtitle}>c/o MLSC Studio — Live Auctions &amp; Collected Works</p>
                        </header>
                        <GalleryGrid
                                artworks={artworks}
                                loading={loading}
                                onArtworkClick={handleArtworkClick}
                        />
                </div>
        );
}
