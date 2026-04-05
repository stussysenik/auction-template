import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ColorPalette, type ColorSwatch } from "../components/ColorPalette";
import { AuctionRoom, type BidEntry } from "../components/AuctionRoom";
import { Button } from "../primitives/Button";
import { api } from "../lib/api";
import { MOCK_ARTWORK_DETAILS, MOCK_COLORS, delay } from "../lib/mock";
import { navigateWithTransition } from "../lib/navigation";
import styles from "./ArtworkDetail.module.css";

interface ArtworkFull {
        id: number;
        title: string;
        description: string;
        medium: string;
        dimensions: string;
        year: number;
        image_url: string;
        artist: {
                id: number;
                name: string;
                slug: string;
        };
        auction: {
                id: number;
                current_price: number;
                min_increment: number;
                time_remaining: number;
                status: "upcoming" | "active" | "sold" | "unsold";
                bid_history: BidEntry[];
        } | null;
}

export function ArtworkDetail() {
        const { id } = useParams<{ id: string }>();
        const navigate = useNavigate();
        const [artwork, setArtwork] = useState<ArtworkFull | null>(null);
        const [colors, setColors] = useState<ColorSwatch[]>([]);
        const [loading, setLoading] = useState(true);
        const [imageLoaded, setImageLoaded] = useState(false);

        useEffect(() => {
                if (!id) return;
                const artworkId = parseInt(id, 10);
                let cancelled = false;

                Promise.all([
                        api.artworks.get(artworkId) as Promise<ArtworkFull>,
                        api.colors(artworkId) as Promise<ColorSwatch[]>,
                ])
                        .then(([artworkData, colorData]) => {
                                if (cancelled) return;
                                setArtwork(artworkData);
                                setColors(
                                        Array.isArray(colorData)
                                                ? colorData
                                                : [],
                                );
                        })
                        .catch(async () => {
                                await delay();
                                if (cancelled) return;
                                const mockDetail =
                                        MOCK_ARTWORK_DETAILS[artworkId];
                                if (mockDetail) {
                                        setArtwork(
                                                mockDetail as unknown as ArtworkFull,
                                        );
                                        setColors(MOCK_COLORS[artworkId] ?? []);
                                }
                        })
                        .finally(() => { if (!cancelled) setLoading(false); });
                return () => { cancelled = true; };
        }, [id]);

        if (loading) {
                return (
                        <div className={styles.container}>
                                <div
                                        className={`${styles.imageSkeleton} skeleton`}
                                />
                                <div className={styles.details}>
                                        <div
                                                className={`${styles.titleSkeleton} skeleton`}
                                        />
                                        <div
                                                className={`${styles.metaSkeleton} skeleton`}
                                        />
                                </div>
                        </div>
                );
        }

        if (!artwork) {
                return (
                        <div className={styles.container}>
                                <p>Artwork not found.</p>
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
                                <span>{artwork.title}</span>
                        </nav>

                        <div className={styles.layout}>
                                <div className={styles.imageSection}>
                                        <div className={styles.imageWrapper}>
                                                {!imageLoaded && (
                                                        <div
                                                                className={`${styles.imagePlaceholder} skeleton`}
                                                        />
                                                )}
                                                <img
                                                        src={artwork.image_url}
                                                        alt={artwork.title}
                                                        className={`${styles.image} ${imageLoaded ? styles.imageVisible : ""}`}
                                                        onLoad={() =>
                                                                setImageLoaded(
                                                                        true,
                                                                )
                                                        }
                                                        data-testid="artwork-image"
                                                />
                                        </div>

                                        {colors.length > 0 && (
                                                <div
                                                        className={
                                                                styles.paletteSection
                                                        }
                                                >
                                                        <h3
                                                                className={
                                                                        styles.sectionLabel
                                                                }
                                                        >
                                                                Color Analysis
                                                        </h3>
                                                        <ColorPalette
                                                                colors={colors}
                                                        />
                                                </div>
                                        )}
                                </div>

                                <div className={styles.details}>
                                        <h1 className={styles.title} data-testid="artwork-title">
                                                {artwork.title}
                                        </h1>
                                        <button
                                                className={styles.artistLink}
                                                onClick={() =>
                                                        navigateWithTransition(
                                                                navigate,
                                                                `/artists/${artwork.artist.slug}`,
                                                        )
                                                }
                                                data-testid="artist-name"
                                        >
                                                {artwork.artist.name}
                                        </button>

                                        <dl className={styles.meta}>
                                                {artwork.year && (
                                                        <>
                                                                <dt>Year</dt>
                                                                <dd>
                                                                        {
                                                                                artwork.year
                                                                        }
                                                                </dd>
                                                        </>
                                                )}
                                                {artwork.medium && (
                                                        <>
                                                                <dt>Medium</dt>
                                                                <dd>
                                                                        {
                                                                                artwork.medium
                                                                        }
                                                                </dd>
                                                        </>
                                                )}
                                                {artwork.dimensions && (
                                                        <>
                                                                <dt>
                                                                        Dimensions
                                                                </dt>
                                                                <dd>
                                                                        {
                                                                                artwork.dimensions
                                                                        }
                                                                </dd>
                                                        </>
                                                )}
                                        </dl>

                                        {artwork.description && (
                                                <div
                                                        className={
                                                                styles.description
                                                        }
                                                >
                                                        <p>
                                                                {
                                                                        artwork.description
                                                                }
                                                        </p>
                                                </div>
                                        )}

                                        {artwork.auction && (
                                                <section
                                                        className={
                                                                styles.auctionSection
                                                        }
                                                >
                                                        <AuctionRoom
                                                                artworkTitle={
                                                                        artwork.title
                                                                }
                                                                currentPrice={
                                                                        artwork
                                                                                .auction
                                                                                .current_price
                                                                }
                                                                minIncrement={
                                                                        artwork
                                                                                .auction
                                                                                .min_increment
                                                                }
                                                                timeRemaining={
                                                                        artwork
                                                                                .auction
                                                                                .time_remaining
                                                                }
                                                                bidHistory={
                                                                        artwork
                                                                                .auction
                                                                                .bid_history
                                                                }
                                                                status={
                                                                        artwork
                                                                                .auction
                                                                                .status
                                                                }
                                                        />
                                                </section>
                                        )}
                                </div>
                        </div>
                </div>
        );
}
