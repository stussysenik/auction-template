/**
 * Mock data for standalone UI preview — MLSC Studio / MillerScottie.
 *
 * Used when the Rails API and Phoenix WebSocket are unavailable.
 * Populated with real work by Techin "Sim" Khurukitwanit (MillerScottie),
 * a Thai-American expressionist painter, graphic designer, and co-founder
 * of the Wholesome Era collective.
 */

import type { ArtworkSummary } from "../components/ArtworkCard";
import type { BidEntry } from "../components/AuctionRoom";
import type { ColorSwatch } from "../components/ColorPalette";

// ---------------------------------------------------------------------------
// Bid history generator
// ---------------------------------------------------------------------------

const BIDDER_ALIASES = [
	"collector_42",
	"artlover_nyc",
	"wse_fam",
	"the_curator",
	"quiet_bidder",
	"bangkok_buyer",
	"nova_arts",
	"impasto_fan",
	"tokyo_aesthete",
	"london_calling",
];

function MOCK_BIDS(finalPrice: number, count: number): BidEntry[] {
	const bids: BidEntry[] = [];
	const startPrice = Math.round(finalPrice * 0.4);
	const increment = Math.round((finalPrice - startPrice) / count);

	for (let i = 0; i < count; i++) {
		const amount =
			startPrice +
			increment * (i + 1) +
			Math.round(Math.random() * increment * 0.3);
		const minutesAgo =
			(count - i) * 3 + Math.round(Math.random() * 5);
		const placedAt = new Date(Date.now() - minutesAgo * 60_000);

		bids.push({
			id: i + 1,
			bidder_alias: BIDDER_ALIASES[i % BIDDER_ALIASES.length],
			amount,
			placed_at: placedAt.toISOString(),
		});
	}

	return bids.reverse();
}

// ---------------------------------------------------------------------------
// Artists
// ---------------------------------------------------------------------------

export interface MockArtist {
	id: number;
	name: string;
	slug: string;
	bio: string;
	nationality: string;
	artworks: ArtworkSummary[];
}

export const MOCK_ARTISTS: MockArtist[] = [
	{
		id: 1,
		name: "MillerScottie",
		slug: "millerscottie",
		bio: "Thai-American expressionist painter, graphic designer, and co-founder of Wholesome Era. Sim's work bridges oil painting, digital illustration, and street art — creating a sanctuary of emotion and expression. Commercial work for A$AP Ferg, Chief Keef, adidas, The North Face, and Red Bull.",
		nationality: "Thai / American",
		artworks: [],
	},
];

// ---------------------------------------------------------------------------
// Artworks — real pieces from mlscstudio.com
// ---------------------------------------------------------------------------

export const MOCK_ARTWORKS: ArtworkSummary[] = [
	{
		id: 1,
		title: "Bangkok Transit",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/E2287064858277772572484761438796/IMG_4205.JPG",
		current_price: 8500,
		status: "active",
	},
	{
		id: 2,
		title: "Night Temple",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/B2287065058996794838518392572492/IMG_1510.JPG",
		current_price: 6200,
		status: "active",
	},
	{
		id: 3,
		title: "Portrait with Chain",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/K2287065130939096725985643874892/IMG_1509.JPG",
		current_price: 12000,
		status: "active",
	},
	{
		id: 4,
		title: "Muay Thai Fighters",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/N2576716412858289393229525043788/IMG_3779.PNG",
		current_price: 4800,
		status: "upcoming",
	},
	{
		id: 5,
		title: "MLSC Sun Character — Cityscape",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/U2576716413042756833966620559948/IMG_3780.PNG",
		current_price: 3200,
		status: "active",
	},
	{
		id: 6,
		title: "Go Holidays '24",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/V2576716413061203578040330111564/IMG_3781.PNG",
		current_price: 2800,
		status: "upcoming",
	},
	{
		id: 7,
		title: "E11EVEN Vodka Bottle Art",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/N2576719955426361540632946035276/E11EVEN-HH-BOTTLE-1L-UPDATED.jpg",
		current_price: 5500,
		status: "sold",
	},
	{
		id: 8,
		title: "Colorway 5 Years",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/K2576715988804536626794352495180/IMG_3654.JPG",
		current_price: 1800,
		status: "active",
	},
];

// Link artworks back to artist
MOCK_ARTISTS[0].artworks = MOCK_ARTWORKS;

// ---------------------------------------------------------------------------
// Artwork detail (full)
// ---------------------------------------------------------------------------

export interface MockArtworkFull {
	id: number;
	title: string;
	description: string;
	medium: string;
	dimensions: string;
	year: number;
	image_url: string;
	artist: { id: number; name: string; slug: string };
	auction: {
		id: number;
		current_price: number;
		min_increment: number;
		time_remaining: number;
		status: "upcoming" | "active" | "sold" | "unsold";
		bid_history: BidEntry[];
	} | null;
}

export const MOCK_ARTWORK_DETAILS: Record<number, MockArtworkFull> = {
	1: {
		id: 1,
		title: "Bangkok Transit",
		description:
			"An expressionistic oil painting depicting a crowded tuk-tuk scene. Bold, gestural brushwork in warm yellows, oranges, reds, and greens. The MLSC sun character emerges among human figures — a fusion of Thai street life and Sim's signature visual language. Heavy impasto texture built with palette knife.",
		medium: "Oil on canvas",
		dimensions: "120 × 90 cm",
		year: 2025,
		image_url: "https://freight.cargo.site/w/1500/i/E2287064858277772572484761438796/IMG_4205.JPG",
		artist: { id: 1, name: "MillerScottie", slug: "millerscottie" },
		auction: {
			id: 101,
			current_price: 8500,
			min_increment: 500,
			time_remaining: 1847,
			status: "active",
			bid_history: MOCK_BIDS(8500, 8),
		},
	},
	2: {
		id: 2,
		title: "Night Temple",
		description:
			"A nighttime scene illuminated by golden lamplight. Thai temple architecture glows against a deep blue-black sky. The MLSC sun character appears as a luminous figure walking the grounds. Painted in Sim's signature impasto style with rich warm ochres cutting through darkness.",
		medium: "Oil on canvas",
		dimensions: "150 × 100 cm",
		year: 2025,
		image_url: "https://freight.cargo.site/w/1500/i/B2287065058996794838518392572492/IMG_1510.JPG",
		artist: { id: 1, name: "MillerScottie", slug: "millerscottie" },
		auction: {
			id: 102,
			current_price: 6200,
			min_increment: 300,
			time_remaining: 3600,
			status: "active",
			bid_history: MOCK_BIDS(6200, 5),
		},
	},
	3: {
		id: 3,
		title: "Portrait with Chain",
		description:
			"Large-format oil portrait. A figure wearing oversized round sunglasses and a thick blue beaded chain, holding a red lighter. The face rendered in Sim's golden sun character style. Rich warm palette with heavy impasto brushwork — visible knife and brush texture throughout. A statement on identity, style, and self-mythology.",
		medium: "Oil on canvas",
		dimensions: "140 × 100 cm",
		year: 2024,
		image_url: "https://freight.cargo.site/w/1500/i/K2287065130939096725985643874892/IMG_1509.JPG",
		artist: { id: 1, name: "MillerScottie", slug: "millerscottie" },
		auction: {
			id: 103,
			current_price: 12000,
			min_increment: 500,
			time_remaining: 423,
			status: "active",
			bid_history: MOCK_BIDS(12000, 14),
		},
	},
	4: {
		id: 4,
		title: "Muay Thai Fighters",
		description:
			"Digital illustration celebrating Thai martial arts heritage. Two Muay Thai boxers in dynamic combat, rendered in Sim's bold graphic style. Connects the artist's Thai roots with street art energy — the physicality of the sport mirrored in the aggressive linework.",
		medium: "Digital illustration (Procreate)",
		dimensions: "2752 × 2064 px",
		year: 2024,
		image_url: "https://freight.cargo.site/w/1500/i/N2576716412858289393229525043788/IMG_3779.PNG",
		artist: { id: 1, name: "MillerScottie", slug: "millerscottie" },
		auction: null,
	},
	5: {
		id: 5,
		title: "MLSC Sun Character — Cityscape",
		description:
			"The signature MLSC sun character stands against a city skyline surrounded by cascading money. A commentary on art, commerce, and the hustle — rendered in Sim's warm palette of golds, oranges, and deep greens. The character grins with knowing confidence.",
		medium: "Digital illustration (Procreate)",
		dimensions: "3500 × 3500 px",
		year: 2024,
		image_url: "https://freight.cargo.site/w/1500/i/U2576716413042756833966620559948/IMG_3780.PNG",
		artist: { id: 1, name: "MillerScottie", slug: "millerscottie" },
		auction: {
			id: 105,
			current_price: 3200,
			min_increment: 200,
			time_remaining: 7200,
			status: "active",
			bid_history: MOCK_BIDS(3200, 4),
		},
	},
	6: {
		id: 6,
		title: "Go Holidays '24",
		description:
			"The MLSC sun character reimagined as a Statue of Liberty mashup, holding drinks and wearing the crown. Created for the Hood Holidays '24 campaign. Bold character design that blends American iconography with Sim's playful, irreverent style.",
		medium: "Digital illustration (Procreate)",
		dimensions: "3500 × 3500 px",
		year: 2024,
		image_url: "https://freight.cargo.site/w/1500/i/V2576716413061203578040330111564/IMG_3781.PNG",
		artist: { id: 1, name: "MillerScottie", slug: "millerscottie" },
		auction: null,
	},
	7: {
		id: 7,
		title: "E11EVEN Vodka Bottle Art",
		description:
			"Commercial art direction for E11EVEN Miami's Artist RL Bottle (1L edition). Label art featuring the MLSC character and Sim's signature graphic style. Designed in Adobe Illustrator — a bridge between fine art and commercial product design.",
		medium: "Digital illustration (Adobe Illustrator)",
		dimensions: "Product label",
		year: 2025,
		image_url: "https://freight.cargo.site/w/1500/i/N2576719955426361540632946035276/E11EVEN-HH-BOTTLE-1L-UPDATED.jpg",
		artist: { id: 1, name: "MillerScottie", slug: "millerscottie" },
		auction: {
			id: 107,
			current_price: 5500,
			min_increment: 200,
			time_remaining: 0,
			status: "sold",
			bid_history: MOCK_BIDS(5500, 18),
		},
	},
	8: {
		id: 8,
		title: "Colorway 5 Years",
		description:
			"Event flyer for the Colorway 5th Anniversary celebration at 99 Scott, Brooklyn (October 18, 2024). Hand-drawn typography and bold composition — MLSC's event design captures the energy of the night before it happens.",
		medium: "Digital illustration (Procreate)",
		dimensions: "2048 × 2264 px",
		year: 2024,
		image_url: "https://freight.cargo.site/w/1500/i/K2576715988804536626794352495180/IMG_3654.JPG",
		artist: { id: 1, name: "MillerScottie", slug: "millerscottie" },
		auction: {
			id: 108,
			current_price: 1800,
			min_increment: 100,
			time_remaining: 5400,
			status: "active",
			bid_history: MOCK_BIDS(1800, 3),
		},
	},
};

// ---------------------------------------------------------------------------
// Color palettes (per artwork)
// ---------------------------------------------------------------------------

export const MOCK_COLORS: Record<number, ColorSwatch[]> = {
	1: [
		{ hex: "#c9a84c", coverage_pct: 12.8 }, { hex: "#d4864a", coverage_pct: 8.5 },
		{ hex: "#e84855", coverage_pct: 6.3 }, { hex: "#4a8c3f", coverage_pct: 6.1 },
		{ hex: "#f5c542", coverage_pct: 5.2 }, { hex: "#2d3a1a", coverage_pct: 4.8 },
		{ hex: "#1a1a2e", coverage_pct: 4.5 }, { hex: "#d4c5a9", coverage_pct: 3.9 },
	],
	2: [
		{ hex: "#1a1a2e", coverage_pct: 14.2 }, { hex: "#c9a84c", coverage_pct: 9.5 },
		{ hex: "#d4864a", coverage_pct: 7.1 }, { hex: "#2d5a27", coverage_pct: 5.3 },
		{ hex: "#1c3a5f", coverage_pct: 4.8 }, { hex: "#f5c542", coverage_pct: 4.2 },
		{ hex: "#e8dcc4", coverage_pct: 3.5 }, { hex: "#4a3020", coverage_pct: 3.0 },
	],
	3: [
		{ hex: "#c9a84c", coverage_pct: 10.5 }, { hex: "#e84855", coverage_pct: 7.8 },
		{ hex: "#1c3a5f", coverage_pct: 6.5 }, { hex: "#f0e6c8", coverage_pct: 5.2 },
		{ hex: "#3fc1c9", coverage_pct: 4.1 }, { hex: "#2d3a8c", coverage_pct: 3.8 },
		{ hex: "#d4864a", coverage_pct: 3.2 }, { hex: "#1a1a1a", coverage_pct: 2.9 },
	],
	4: [
		{ hex: "#e84855", coverage_pct: 9.0 }, { hex: "#2d3a8c", coverage_pct: 7.2 },
		{ hex: "#f5c542", coverage_pct: 6.0 }, { hex: "#1a1a2e", coverage_pct: 5.5 },
		{ hex: "#c9a84c", coverage_pct: 4.2 }, { hex: "#4a8c3f", coverage_pct: 3.8 },
		{ hex: "#d4864a", coverage_pct: 3.1 }, { hex: "#ffffff", coverage_pct: 2.8 },
	],
	5: [
		{ hex: "#c9a84c", coverage_pct: 11.0 }, { hex: "#d4864a", coverage_pct: 8.0 },
		{ hex: "#2d5a27", coverage_pct: 6.5 }, { hex: "#1a1a2e", coverage_pct: 5.0 },
		{ hex: "#f5c542", coverage_pct: 4.3 }, { hex: "#e84855", coverage_pct: 3.8 },
		{ hex: "#4a3020", coverage_pct: 3.2 }, { hex: "#6b4c9a", coverage_pct: 2.5 },
	],
	6: [
		{ hex: "#3fc1c9", coverage_pct: 10.2 }, { hex: "#e84855", coverage_pct: 8.5 },
		{ hex: "#f5c542", coverage_pct: 7.0 }, { hex: "#c9a84c", coverage_pct: 5.5 },
		{ hex: "#2d3a8c", coverage_pct: 4.5 }, { hex: "#4a8c3f", coverage_pct: 3.8 },
		{ hex: "#1a1a2e", coverage_pct: 3.2 }, { hex: "#ffffff", coverage_pct: 2.8 },
	],
	7: [
		{ hex: "#1a1a1a", coverage_pct: 15.0 }, { hex: "#c9a84c", coverage_pct: 8.5 },
		{ hex: "#e83a2d", coverage_pct: 7.2 }, { hex: "#ffffff", coverage_pct: 6.0 },
		{ hex: "#d4864a", coverage_pct: 4.5 }, { hex: "#2e2e2e", coverage_pct: 3.8 },
		{ hex: "#f5c542", coverage_pct: 3.0 }, { hex: "#383838", coverage_pct: 2.5 },
	],
	8: [
		{ hex: "#e84855", coverage_pct: 12.0 }, { hex: "#f5c542", coverage_pct: 9.5 },
		{ hex: "#2d3a8c", coverage_pct: 7.0 }, { hex: "#1a1a2e", coverage_pct: 5.5 },
		{ hex: "#4a8c3f", coverage_pct: 4.5 }, { hex: "#c9a84c", coverage_pct: 3.8 },
		{ hex: "#d4864a", coverage_pct: 3.2 }, { hex: "#ffffff", coverage_pct: 2.8 },
	],
};

// ---------------------------------------------------------------------------
// Helper: simulate network latency
// ---------------------------------------------------------------------------

export function delay(ms = 400): Promise<void> {
	return new Promise((resolve) =>
		setTimeout(resolve, ms + Math.random() * 200),
	);
}
