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

export interface MockSocialLinks {
	instagram: string | null;
	twitter: string | null;
	website: string | null;
	tiktok: string | null;
}

export interface MockArtist {
	id: number;
	name: string;
	slug: string;
	bio: string;
	long_bio: string;
	nationality: string;
	social_links: MockSocialLinks;
	artworks: ArtworkSummary[];
}

export const MOCK_ARTISTS: MockArtist[] = [
	{
		id: 1,
		name: "MillerScottie",
		slug: "millerscottie",
		bio: "Art, Feelings, More.",
		long_bio: "Thai-American expressionist painter, graphic designer, and co-founder of Wholesome Era. Sim's work bridges oil painting, digital illustration, and street art — creating a sanctuary of emotion and expression. Commercial work for A$AP Ferg, Chief Keef, adidas, The North Face, and Red Bull.",
		nationality: "Thai / American",
		social_links: {
			instagram: "https://instagram.com/millerscottie",
			twitter: "https://x.com/millerscottie",
			website: "https://mlscstudio.com",
			tiktok: "https://tiktok.com/@millerscottie",
		},
		artworks: [],
	},
];

// ---------------------------------------------------------------------------
// Artworks — real pieces from mlscstudio.com (30 entries)
// ---------------------------------------------------------------------------

export const MOCK_ARTWORKS: ArtworkSummary[] = [
	// --- Original 8 ---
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
	// --- New 22 entries (IDs 9–30) ---
	{
		id: 9,
		title: "Wholesome Era Banner",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/A2576716413042756833966620559001/IMG_3790.PNG",
		current_price: 2400,
		status: "active",
	},
	{
		id: 10,
		title: "Golden Hour on Khao San",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/B2576716413061203578040330111002/IMG_3791.JPG",
		current_price: 15000,
		status: "active",
	},
	{
		id: 11,
		title: "Soi Dog Portrait",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/C2576716412858289393229525043003/IMG_3792.JPG",
		current_price: 9800,
		status: "active",
	},
	{
		id: 12,
		title: "Red Bull Kamphaeng Phet Mural",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/D2576719955426361540632946035004/IMG_3793.JPG",
		current_price: 25000,
		status: "sold",
	},
	{
		id: 13,
		title: "A$AP Ferg Tour Poster — Bangkok",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/E2576715988804536626794352495005/IMG_3794.PNG",
		current_price: 3500,
		status: "active",
	},
	{
		id: 14,
		title: "Chief Keef Glo Gang Illustration",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/F2287064858277772572484761438006/IMG_3795.PNG",
		current_price: 2200,
		status: "active",
	},
	{
		id: 15,
		title: "Adidas Originals Collab Sketch",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/G2287065058996794838518392572007/IMG_3796.PNG",
		current_price: 1800,
		status: "active",
	},
	{
		id: 16,
		title: "The North Face Nuptse Canvas",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/H2287065130939096725985643874008/IMG_3797.JPG",
		current_price: 18500,
		status: "active",
	},
	{
		id: 17,
		title: "Sun Character Self-Portrait",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/J2576716413042756833966620559009/IMG_3798.JPG",
		current_price: 14000,
		status: "sold",
	},
	{
		id: 18,
		title: "Chiang Mai Night Market",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/K2576716413061203578040330111010/IMG_3799.JPG",
		current_price: 11200,
		status: "active",
	},
	{
		id: 19,
		title: "99 Scott Brooklyn Live Paint",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/L2576716412858289393229525043011/IMG_3800.JPG",
		current_price: 7500,
		status: "sold",
	},
	{
		id: 20,
		title: "Songkran Splash — Water Festival",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/M2576719955426361540632946035012/IMG_3801.JPG",
		current_price: 9200,
		status: "active",
	},
	{
		id: 21,
		title: "BKK Subway Series I",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/N2576715988804536626794352495013/IMG_3802.PNG",
		current_price: 1500,
		status: "upcoming",
	},
	{
		id: 22,
		title: "BKK Subway Series II",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/P2287064858277772572484761438014/IMG_3803.PNG",
		current_price: 1500,
		status: "upcoming",
	},
	{
		id: 23,
		title: "Impasto Study — Lumpini Park",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/Q2287065058996794838518392572015/IMG_3804.JPG",
		current_price: 6800,
		status: "active",
	},
	{
		id: 24,
		title: "Wai Khru Ceremony",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/R2287065130939096725985643874016/IMG_3805.JPG",
		current_price: 22000,
		status: "sold",
	},
	{
		id: 25,
		title: "MLSC x Wholesome Era Tee Print",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/S2576716413042756833966620559017/IMG_3806.PNG",
		current_price: 500,
		status: "active",
	},
	{
		id: 26,
		title: "Palette Knife Sunset — Chao Phraya",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/T2576716413061203578040330111018/IMG_3807.JPG",
		current_price: 13500,
		status: "active",
	},
	{
		id: 27,
		title: "Hood Holidays '25 Teaser",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/U2576716412858289393229525043019/IMG_3808.PNG",
		current_price: 2000,
		status: "upcoming",
	},
	{
		id: 28,
		title: "Neon Yaowarat",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/V2576719955426361540632946035020/IMG_3809.JPG",
		current_price: 4500,
		status: "upcoming",
	},
	{
		id: 29,
		title: "Thai Iced Tea Still Life",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/W2576715988804536626794352495021/IMG_3810.JPG",
		current_price: 3200,
		status: "unsold",
	},
	{
		id: 30,
		title: "Studio Floor — Paint Cans & Brushes",
		artist_name: "MillerScottie",
		image_url: "https://freight.cargo.site/w/1500/i/X2287064858277772572484761438022/IMG_3811.JPG",
		current_price: 2800,
		status: "unsold",
	},
];

// Link artworks back to artist
MOCK_ARTISTS[0].artworks = MOCK_ARTWORKS;

// ---------------------------------------------------------------------------
// Artwork detail (full) — 30 entries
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

const MLSC_ARTIST = { id: 1, name: "MillerScottie", slug: "millerscottie" };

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
		artist: MLSC_ARTIST,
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
		artist: MLSC_ARTIST,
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
		artist: MLSC_ARTIST,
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
		artist: MLSC_ARTIST,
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
		artist: MLSC_ARTIST,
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
		artist: MLSC_ARTIST,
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
		artist: MLSC_ARTIST,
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
		artist: MLSC_ARTIST,
		auction: {
			id: 108,
			current_price: 1800,
			min_increment: 100,
			time_remaining: 5400,
			status: "active",
			bid_history: MOCK_BIDS(1800, 3),
		},
	},
	// --- New entries (9–30) ---
	9: {
		id: 9,
		title: "Wholesome Era Banner",
		description:
			"A wide-format digital banner for the Wholesome Era collective. Features the crew's core members rendered as sun characters, linked arm-in-arm across a gradient of warm oranges and purples. Community as art, identity as branding.",
		medium: "Digital illustration (Procreate)",
		dimensions: "4800 × 1600 px",
		year: 2024,
		image_url: "https://freight.cargo.site/w/1500/i/A2576716413042756833966620559001/IMG_3790.PNG",
		artist: MLSC_ARTIST,
		auction: {
			id: 109,
			current_price: 2400,
			min_increment: 200,
			time_remaining: 4200,
			status: "active",
			bid_history: MOCK_BIDS(2400, 4),
		},
	},
	10: {
		id: 10,
		title: "Golden Hour on Khao San",
		description:
			"A large-scale oil painting of Khao San Road bathed in golden hour light. Tourists and locals blur into gestural strokes of amber, vermillion, and sienna. The energy of the road rises off the canvas through thick impasto texture. Sim's love letter to Bangkok's beating heart.",
		medium: "Oil on canvas",
		dimensions: "180 × 120 cm",
		year: 2025,
		image_url: "https://freight.cargo.site/w/1500/i/B2576716413061203578040330111002/IMG_3791.JPG",
		artist: MLSC_ARTIST,
		auction: {
			id: 110,
			current_price: 15000,
			min_increment: 500,
			time_remaining: 2100,
			status: "active",
			bid_history: MOCK_BIDS(15000, 10),
		},
	},
	11: {
		id: 11,
		title: "Soi Dog Portrait",
		description:
			"An oil portrait of a stray soi dog resting on warm asphalt. The animal is rendered with tender, expressive brushwork — a dignified subject given the same treatment Sim reserves for human portraits. Warm ochres and soft greys anchor the composition.",
		medium: "Oil on canvas",
		dimensions: "90 × 70 cm",
		year: 2025,
		image_url: "https://freight.cargo.site/w/1500/i/C2576716412858289393229525043003/IMG_3792.JPG",
		artist: MLSC_ARTIST,
		auction: {
			id: 111,
			current_price: 9800,
			min_increment: 500,
			time_remaining: 6000,
			status: "active",
			bid_history: MOCK_BIDS(9800, 7),
		},
	},
	12: {
		id: 12,
		title: "Red Bull Kamphaeng Phet Mural",
		description:
			"A monumental mixed-media mural commissioned by Red Bull Thailand for the Kamphaeng Phet province arts festival. Combines spray paint, acrylic, and wheat-paste elements at a 6-meter scale. The sun character soars over rice paddies, merging Thai agriculture with street art ambition.",
		medium: "Mixed media",
		dimensions: "600 × 300 cm",
		year: 2024,
		image_url: "https://freight.cargo.site/w/1500/i/D2576719955426361540632946035004/IMG_3793.JPG",
		artist: MLSC_ARTIST,
		auction: {
			id: 112,
			current_price: 25000,
			min_increment: 1000,
			time_remaining: 0,
			status: "sold",
			bid_history: MOCK_BIDS(25000, 20),
		},
	},
	13: {
		id: 13,
		title: "A$AP Ferg Tour Poster — Bangkok",
		description:
			"Limited-edition tour poster for A$AP Ferg's Bangkok show. Designed in Adobe Illustrator, the piece layers trap-music typography over a neon-lit Chinatown skyline. Bold color blocks of electric pink, gold, and black give it the energy of a late-night gig.",
		medium: "Digital illustration (Adobe Illustrator)",
		dimensions: "2480 × 3508 px",
		year: 2024,
		image_url: "https://freight.cargo.site/w/1500/i/E2576715988804536626794352495005/IMG_3794.PNG",
		artist: MLSC_ARTIST,
		auction: {
			id: 113,
			current_price: 3500,
			min_increment: 200,
			time_remaining: 3000,
			status: "active",
			bid_history: MOCK_BIDS(3500, 5),
		},
	},
	14: {
		id: 14,
		title: "Chief Keef Glo Gang Illustration",
		description:
			"A digital portrait of Chief Keef rendered in Sim's sun-character style, surrounded by the Glo Gang emblem. Created for a potential merch collaboration. Procreate brushwork mimics oil impasto while staying true to the digital medium's speed.",
		medium: "Digital illustration (Procreate)",
		dimensions: "3000 × 3000 px",
		year: 2023,
		image_url: "https://freight.cargo.site/w/1500/i/F2287064858277772572484761438006/IMG_3795.PNG",
		artist: MLSC_ARTIST,
		auction: {
			id: 114,
			current_price: 2200,
			min_increment: 100,
			time_remaining: 8400,
			status: "active",
			bid_history: MOCK_BIDS(2200, 3),
		},
	},
	15: {
		id: 15,
		title: "Adidas Originals Collab Sketch",
		description:
			"Concept artwork for an adidas Originals sneaker colorway. Pen-and-ink base digitized and colored in Procreate. The three stripes morph into sun rays emanating from the MLSC character's face. A playful merging of athletic branding and Sim's fine-art roots.",
		medium: "Digital illustration (Procreate)",
		dimensions: "2400 × 2400 px",
		year: 2023,
		image_url: "https://freight.cargo.site/w/1500/i/G2287065058996794838518392572007/IMG_3796.PNG",
		artist: MLSC_ARTIST,
		auction: {
			id: 115,
			current_price: 1800,
			min_increment: 100,
			time_remaining: 10200,
			status: "active",
			bid_history: MOCK_BIDS(1800, 3),
		},
	},
	16: {
		id: 16,
		title: "The North Face Nuptse Canvas",
		description:
			"A large oil painting featuring The North Face Nuptse jacket draped over the MLSC sun character. Thick, expressive brushwork renders the puffer texture with almost sculptural depth. Gold and burnt orange dominate the palette, evoking warmth against an alpine background.",
		medium: "Oil on canvas",
		dimensions: "160 × 110 cm",
		year: 2025,
		image_url: "https://freight.cargo.site/w/1500/i/H2287065130939096725985643874008/IMG_3797.JPG",
		artist: MLSC_ARTIST,
		auction: {
			id: 116,
			current_price: 18500,
			min_increment: 500,
			time_remaining: 900,
			status: "active",
			bid_history: MOCK_BIDS(18500, 12),
		},
	},
	17: {
		id: 17,
		title: "Sun Character Self-Portrait",
		description:
			"An introspective oil self-portrait where the artist paints himself as the sun character staring into a mirror. The reflection reveals a human face, blurring the line between persona and person. Rich cadmium yellows and deep umber shadows create dramatic chiaroscuro.",
		medium: "Oil on canvas",
		dimensions: "100 × 80 cm",
		year: 2024,
		image_url: "https://freight.cargo.site/w/1500/i/J2576716413042756833966620559009/IMG_3798.JPG",
		artist: MLSC_ARTIST,
		auction: {
			id: 117,
			current_price: 14000,
			min_increment: 500,
			time_remaining: 0,
			status: "sold",
			bid_history: MOCK_BIDS(14000, 16),
		},
	},
	18: {
		id: 18,
		title: "Chiang Mai Night Market",
		description:
			"A vibrant oil painting capturing the sensory overload of a Chiang Mai night market. Lantern light casts warm pools across food stalls and textiles. The composition pulses with layered brushstrokes, each vendor and shopper a burst of saturated color.",
		medium: "Oil on canvas",
		dimensions: "130 × 90 cm",
		year: 2025,
		image_url: "https://freight.cargo.site/w/1500/i/K2576716413061203578040330111010/IMG_3799.JPG",
		artist: MLSC_ARTIST,
		auction: {
			id: 118,
			current_price: 11200,
			min_increment: 500,
			time_remaining: 4800,
			status: "active",
			bid_history: MOCK_BIDS(11200, 8),
		},
	},
	19: {
		id: 19,
		title: "99 Scott Brooklyn Live Paint",
		description:
			"A mixed-media piece created live at 99 Scott, Brooklyn during a Wholesome Era event. Spray paint, acrylic, and collage on unstretched canvas. Captures the raw energy of live performance art — drips, spatters, and bold gestures left untouched.",
		medium: "Mixed media",
		dimensions: "200 × 150 cm",
		year: 2024,
		image_url: "https://freight.cargo.site/w/1500/i/L2576716412858289393229525043011/IMG_3800.JPG",
		artist: MLSC_ARTIST,
		auction: {
			id: 119,
			current_price: 7500,
			min_increment: 300,
			time_remaining: 0,
			status: "sold",
			bid_history: MOCK_BIDS(7500, 10),
		},
	},
	20: {
		id: 20,
		title: "Songkran Splash — Water Festival",
		description:
			"An acrylic painting celebrating Thailand's Songkran water festival. Figures douse each other in brilliant turquoise and cobalt streams while the MLSC sun character dances overhead. The painting uses diluted washes mixed with thick impasto highlights to convey both wetness and warmth.",
		medium: "Acrylic on canvas",
		dimensions: "120 × 100 cm",
		year: 2025,
		image_url: "https://freight.cargo.site/w/1500/i/M2576719955426361540632946035012/IMG_3801.JPG",
		artist: MLSC_ARTIST,
		auction: {
			id: 120,
			current_price: 9200,
			min_increment: 500,
			time_remaining: 7800,
			status: "active",
			bid_history: MOCK_BIDS(9200, 6),
		},
	},
	21: {
		id: 21,
		title: "BKK Subway Series I",
		description:
			"First in a series of digital illustrations imagining Bangkok's future subway system. Bold, flat graphic design with a retro transit-map aesthetic. Sun characters populate the platforms alongside commuters. A utopian vision of Thai infrastructure meets pop art.",
		medium: "Digital illustration (Adobe Illustrator)",
		dimensions: "3000 × 2000 px",
		year: 2025,
		image_url: "https://freight.cargo.site/w/1500/i/N2576715988804536626794352495013/IMG_3802.PNG",
		artist: MLSC_ARTIST,
		auction: null,
	},
	22: {
		id: 22,
		title: "BKK Subway Series II",
		description:
			"The second installment in the Bangkok subway series. An overhead view of an imagined station concourse, rendered in clean vector lines with Sim's warm palette. Passengers carrying Thai street food and temple offerings mix with tourists clutching guidebooks.",
		medium: "Digital illustration (Adobe Illustrator)",
		dimensions: "3000 × 2000 px",
		year: 2025,
		image_url: "https://freight.cargo.site/w/1500/i/P2287064858277772572484761438014/IMG_3803.PNG",
		artist: MLSC_ARTIST,
		auction: null,
	},
	23: {
		id: 23,
		title: "Impasto Study — Lumpini Park",
		description:
			"A plein-air style oil study of Bangkok's Lumpini Park. Monitor lizards bask on the banks of the lake while joggers pass in the background. Thick, sculptural paint application gives the foliage an almost three-dimensional quality. A quiet counterpoint to Sim's urban work.",
		medium: "Oil on canvas",
		dimensions: "80 × 60 cm",
		year: 2025,
		image_url: "https://freight.cargo.site/w/1500/i/Q2287065058996794838518392572015/IMG_3804.JPG",
		artist: MLSC_ARTIST,
		auction: {
			id: 123,
			current_price: 6800,
			min_increment: 300,
			time_remaining: 5600,
			status: "active",
			bid_history: MOCK_BIDS(6800, 5),
		},
	},
	24: {
		id: 24,
		title: "Wai Khru Ceremony",
		description:
			"A ceremonial oil painting depicting a traditional Muay Thai Wai Khru ritual. Fighters kneel in reverence, rendered in deep umber and gold leaf accents. The work bridges traditional Thai spirituality with contemporary expressionist painting, honoring the lineage of martial arts through Sim's lens.",
		medium: "Oil on canvas",
		dimensions: "200 × 140 cm",
		year: 2024,
		image_url: "https://freight.cargo.site/w/1500/i/R2287065130939096725985643874016/IMG_3805.JPG",
		artist: MLSC_ARTIST,
		auction: {
			id: 124,
			current_price: 22000,
			min_increment: 1000,
			time_remaining: 0,
			status: "sold",
			bid_history: MOCK_BIDS(22000, 20),
		},
	},
	25: {
		id: 25,
		title: "MLSC x Wholesome Era Tee Print",
		description:
			"Screen-print-ready artwork for a limited-edition Wholesome Era t-shirt drop. The MLSC sun character throwing up a peace sign, surrounded by Thai script reading 'Wholesome.' Clean vector work designed for four-color separation printing.",
		medium: "Digital illustration (Adobe Illustrator)",
		dimensions: "4000 × 4000 px",
		year: 2024,
		image_url: "https://freight.cargo.site/w/1500/i/S2576716413042756833966620559017/IMG_3806.PNG",
		artist: MLSC_ARTIST,
		auction: {
			id: 125,
			current_price: 500,
			min_increment: 50,
			time_remaining: 12000,
			status: "active",
			bid_history: MOCK_BIDS(500, 2),
		},
	},
	26: {
		id: 26,
		title: "Palette Knife Sunset — Chao Phraya",
		description:
			"A large oil painting of the Chao Phraya River at sunset, built entirely with palette knife. Long boats cut dark silhouettes against a blazing sky of cadmium orange and magenta. The water reflects in broken, shimmering strokes. Sim's most purely impressionist work to date.",
		medium: "Oil on canvas",
		dimensions: "170 × 110 cm",
		year: 2025,
		image_url: "https://freight.cargo.site/w/1500/i/T2576716413061203578040330111018/IMG_3807.JPG",
		artist: MLSC_ARTIST,
		auction: {
			id: 126,
			current_price: 13500,
			min_increment: 500,
			time_remaining: 1200,
			status: "active",
			bid_history: MOCK_BIDS(13500, 9),
		},
	},
	27: {
		id: 27,
		title: "Hood Holidays '25 Teaser",
		description:
			"Teaser artwork for the upcoming Hood Holidays '25 event. A cropped, mysterious composition showing only the MLSC sun character's grinning mouth against a deep indigo background. Designed to build anticipation — the full reveal comes closer to the event.",
		medium: "Digital illustration (Procreate)",
		dimensions: "2000 × 2000 px",
		year: 2025,
		image_url: "https://freight.cargo.site/w/1500/i/U2576716412858289393229525043019/IMG_3808.PNG",
		artist: MLSC_ARTIST,
		auction: null,
	},
	28: {
		id: 28,
		title: "Neon Yaowarat",
		description:
			"An acrylic painting of Bangkok's Yaowarat (Chinatown) at night. Neon signs in Chinese and Thai script cast pink, red, and yellow light across rain-slicked streets. The MLSC sun character appears reflected in a puddle, a ghostly observer of the city's oldest neighborhood.",
		medium: "Acrylic on canvas",
		dimensions: "100 × 80 cm",
		year: 2025,
		image_url: "https://freight.cargo.site/w/1500/i/V2576719955426361540632946035020/IMG_3809.JPG",
		artist: MLSC_ARTIST,
		auction: null,
	},
	29: {
		id: 29,
		title: "Thai Iced Tea Still Life",
		description:
			"A deceptively simple still life of a Thai iced tea in a traditional plastic bag with straw. Painted in oil with exaggerated, candy-colored warmth — the orange tea glows against a seafoam tablecloth. A meditation on everyday Thai beauty and nostalgia.",
		medium: "Oil on canvas",
		dimensions: "50 × 40 cm",
		year: 2023,
		image_url: "https://freight.cargo.site/w/1500/i/W2576715988804536626794352495021/IMG_3810.JPG",
		artist: MLSC_ARTIST,
		auction: null,
	},
	30: {
		id: 30,
		title: "Studio Floor — Paint Cans & Brushes",
		description:
			"A mixed-media study of Sim's own studio floor. Real paint smears, collaged brush wrappers, and oil-painted depictions of scattered tools create a meta-artwork about the artistic process. The boundary between the real mess and the painted mess intentionally blurs.",
		medium: "Mixed media",
		dimensions: "90 × 90 cm",
		year: 2023,
		image_url: "https://freight.cargo.site/w/1500/i/X2287064858277772572484761438022/IMG_3811.JPG",
		artist: MLSC_ARTIST,
		auction: null,
	},
};

// ---------------------------------------------------------------------------
// Color palettes (per artwork) — 30 entries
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
	9: [
		{ hex: "#d4864a", coverage_pct: 11.5 }, { hex: "#7b2d8e", coverage_pct: 8.2 },
		{ hex: "#f5c542", coverage_pct: 6.8 }, { hex: "#c9a84c", coverage_pct: 5.5 },
		{ hex: "#e84855", coverage_pct: 4.0 }, { hex: "#1a1a2e", coverage_pct: 3.5 },
		{ hex: "#ffffff", coverage_pct: 3.0 }, { hex: "#4a3020", coverage_pct: 2.5 },
	],
	10: [
		{ hex: "#c9a84c", coverage_pct: 14.0 }, { hex: "#d4864a", coverage_pct: 10.5 },
		{ hex: "#e84855", coverage_pct: 6.8 }, { hex: "#8b5e3c", coverage_pct: 5.5 },
		{ hex: "#f5c542", coverage_pct: 5.0 }, { hex: "#2d3a1a", coverage_pct: 3.8 },
		{ hex: "#1a1a2e", coverage_pct: 3.2 }, { hex: "#f0e6c8", coverage_pct: 2.8 },
	],
	11: [
		{ hex: "#c9a84c", coverage_pct: 10.0 }, { hex: "#8b8b8b", coverage_pct: 8.5 },
		{ hex: "#d4864a", coverage_pct: 6.0 }, { hex: "#4a3020", coverage_pct: 5.2 },
		{ hex: "#f0e6c8", coverage_pct: 4.5 }, { hex: "#2d3a1a", coverage_pct: 3.8 },
		{ hex: "#1a1a1a", coverage_pct: 3.0 }, { hex: "#e8dcc4", coverage_pct: 2.5 },
	],
	12: [
		{ hex: "#e84855", coverage_pct: 10.0 }, { hex: "#c9a84c", coverage_pct: 8.5 },
		{ hex: "#2d5a27", coverage_pct: 7.8 }, { hex: "#1c3a5f", coverage_pct: 5.5 },
		{ hex: "#f5c542", coverage_pct: 4.8 }, { hex: "#d4864a", coverage_pct: 4.0 },
		{ hex: "#4a8c3f", coverage_pct: 3.5 }, { hex: "#ffffff", coverage_pct: 3.0 },
	],
	13: [
		{ hex: "#e84855", coverage_pct: 12.5 }, { hex: "#c9a84c", coverage_pct: 9.0 },
		{ hex: "#1a1a1a", coverage_pct: 8.0 }, { hex: "#f5c542", coverage_pct: 5.5 },
		{ hex: "#ff69b4", coverage_pct: 4.2 }, { hex: "#d4864a", coverage_pct: 3.5 },
		{ hex: "#2d3a8c", coverage_pct: 3.0 }, { hex: "#ffffff", coverage_pct: 2.5 },
	],
	14: [
		{ hex: "#c9a84c", coverage_pct: 11.0 }, { hex: "#f5c542", coverage_pct: 8.0 },
		{ hex: "#2d3a8c", coverage_pct: 6.5 }, { hex: "#d4864a", coverage_pct: 5.5 },
		{ hex: "#1a1a2e", coverage_pct: 4.8 }, { hex: "#4a8c3f", coverage_pct: 3.5 },
		{ hex: "#e84855", coverage_pct: 3.0 }, { hex: "#ffffff", coverage_pct: 2.5 },
	],
	15: [
		{ hex: "#1a1a1a", coverage_pct: 12.0 }, { hex: "#c9a84c", coverage_pct: 9.5 },
		{ hex: "#f5c542", coverage_pct: 7.0 }, { hex: "#e84855", coverage_pct: 5.0 },
		{ hex: "#d4864a", coverage_pct: 4.5 }, { hex: "#ffffff", coverage_pct: 4.0 },
		{ hex: "#2d3a8c", coverage_pct: 3.0 }, { hex: "#4a8c3f", coverage_pct: 2.5 },
	],
	16: [
		{ hex: "#c9a84c", coverage_pct: 13.0 }, { hex: "#d4864a", coverage_pct: 9.0 },
		{ hex: "#4a3020", coverage_pct: 7.5 }, { hex: "#1a1a2e", coverage_pct: 5.5 },
		{ hex: "#f5c542", coverage_pct: 5.0 }, { hex: "#2d5a27", coverage_pct: 3.8 },
		{ hex: "#e8dcc4", coverage_pct: 3.2 }, { hex: "#8b5e3c", coverage_pct: 2.8 },
	],
	17: [
		{ hex: "#c9a84c", coverage_pct: 14.5 }, { hex: "#f5c542", coverage_pct: 10.0 },
		{ hex: "#4a3020", coverage_pct: 7.0 }, { hex: "#d4864a", coverage_pct: 5.5 },
		{ hex: "#1a1a2e", coverage_pct: 4.5 }, { hex: "#e84855", coverage_pct: 3.5 },
		{ hex: "#2d3a1a", coverage_pct: 3.0 }, { hex: "#f0e6c8", coverage_pct: 2.5 },
	],
	18: [
		{ hex: "#d4864a", coverage_pct: 11.0 }, { hex: "#c9a84c", coverage_pct: 9.5 },
		{ hex: "#e84855", coverage_pct: 7.0 }, { hex: "#f5c542", coverage_pct: 5.5 },
		{ hex: "#2d5a27", coverage_pct: 5.0 }, { hex: "#1a1a2e", coverage_pct: 4.0 },
		{ hex: "#4a3020", coverage_pct: 3.2 }, { hex: "#e8dcc4", coverage_pct: 2.8 },
	],
	19: [
		{ hex: "#e84855", coverage_pct: 10.5 }, { hex: "#c9a84c", coverage_pct: 8.5 },
		{ hex: "#1a1a1a", coverage_pct: 7.5 }, { hex: "#d4864a", coverage_pct: 6.0 },
		{ hex: "#f5c542", coverage_pct: 5.0 }, { hex: "#4a8c3f", coverage_pct: 3.8 },
		{ hex: "#ffffff", coverage_pct: 3.2 }, { hex: "#2d3a8c", coverage_pct: 2.5 },
	],
	20: [
		{ hex: "#3fc1c9", coverage_pct: 12.0 }, { hex: "#1c3a5f", coverage_pct: 8.5 },
		{ hex: "#c9a84c", coverage_pct: 7.0 }, { hex: "#f5c542", coverage_pct: 5.8 },
		{ hex: "#e84855", coverage_pct: 4.5 }, { hex: "#d4864a", coverage_pct: 3.8 },
		{ hex: "#2d5a27", coverage_pct: 3.2 }, { hex: "#ffffff", coverage_pct: 2.5 },
	],
	21: [
		{ hex: "#c9a84c", coverage_pct: 10.0 }, { hex: "#d4864a", coverage_pct: 8.0 },
		{ hex: "#1c3a5f", coverage_pct: 7.0 }, { hex: "#f5c542", coverage_pct: 5.5 },
		{ hex: "#2d3a8c", coverage_pct: 4.5 }, { hex: "#4a8c3f", coverage_pct: 3.5 },
		{ hex: "#e84855", coverage_pct: 3.0 }, { hex: "#ffffff", coverage_pct: 2.5 },
	],
	22: [
		{ hex: "#d4864a", coverage_pct: 10.5 }, { hex: "#c9a84c", coverage_pct: 8.5 },
		{ hex: "#1c3a5f", coverage_pct: 7.0 }, { hex: "#f5c542", coverage_pct: 5.5 },
		{ hex: "#2d3a8c", coverage_pct: 4.5 }, { hex: "#4a8c3f", coverage_pct: 3.5 },
		{ hex: "#e84855", coverage_pct: 3.0 }, { hex: "#ffffff", coverage_pct: 2.5 },
	],
	23: [
		{ hex: "#2d5a27", coverage_pct: 13.0 }, { hex: "#4a8c3f", coverage_pct: 9.5 },
		{ hex: "#c9a84c", coverage_pct: 7.0 }, { hex: "#d4864a", coverage_pct: 5.5 },
		{ hex: "#1a1a2e", coverage_pct: 4.5 }, { hex: "#f5c542", coverage_pct: 3.5 },
		{ hex: "#8b5e3c", coverage_pct: 3.0 }, { hex: "#e8dcc4", coverage_pct: 2.5 },
	],
	24: [
		{ hex: "#c9a84c", coverage_pct: 15.0 }, { hex: "#4a3020", coverage_pct: 10.0 },
		{ hex: "#d4864a", coverage_pct: 7.5 }, { hex: "#f5c542", coverage_pct: 6.0 },
		{ hex: "#1a1a2e", coverage_pct: 4.5 }, { hex: "#e84855", coverage_pct: 3.5 },
		{ hex: "#8b5e3c", coverage_pct: 3.0 }, { hex: "#2d3a1a", coverage_pct: 2.5 },
	],
	25: [
		{ hex: "#c9a84c", coverage_pct: 10.0 }, { hex: "#e84855", coverage_pct: 8.0 },
		{ hex: "#2d3a8c", coverage_pct: 7.0 }, { hex: "#ffffff", coverage_pct: 6.0 },
		{ hex: "#f5c542", coverage_pct: 5.0 }, { hex: "#1a1a1a", coverage_pct: 4.0 },
		{ hex: "#d4864a", coverage_pct: 3.0 }, { hex: "#4a8c3f", coverage_pct: 2.5 },
	],
	26: [
		{ hex: "#d4864a", coverage_pct: 14.0 }, { hex: "#e84855", coverage_pct: 10.0 },
		{ hex: "#c9a84c", coverage_pct: 8.0 }, { hex: "#1a1a2e", coverage_pct: 5.5 },
		{ hex: "#f5c542", coverage_pct: 5.0 }, { hex: "#ff69b4", coverage_pct: 4.0 },
		{ hex: "#2d3a1a", coverage_pct: 3.0 }, { hex: "#4a3020", coverage_pct: 2.5 },
	],
	27: [
		{ hex: "#1a1a2e", coverage_pct: 16.0 }, { hex: "#c9a84c", coverage_pct: 8.0 },
		{ hex: "#f5c542", coverage_pct: 6.0 }, { hex: "#d4864a", coverage_pct: 4.5 },
		{ hex: "#2d3a8c", coverage_pct: 4.0 }, { hex: "#e84855", coverage_pct: 3.0 },
		{ hex: "#ffffff", coverage_pct: 2.5 }, { hex: "#4a3020", coverage_pct: 2.0 },
	],
	28: [
		{ hex: "#e84855", coverage_pct: 11.0 }, { hex: "#ff69b4", coverage_pct: 8.5 },
		{ hex: "#f5c542", coverage_pct: 7.5 }, { hex: "#c9a84c", coverage_pct: 5.5 },
		{ hex: "#1a1a2e", coverage_pct: 5.0 }, { hex: "#d4864a", coverage_pct: 4.0 },
		{ hex: "#3fc1c9", coverage_pct: 3.0 }, { hex: "#2d3a8c", coverage_pct: 2.5 },
	],
	29: [
		{ hex: "#d4864a", coverage_pct: 13.5 }, { hex: "#c9a84c", coverage_pct: 9.0 },
		{ hex: "#3fc1c9", coverage_pct: 7.0 }, { hex: "#f5c542", coverage_pct: 5.5 },
		{ hex: "#e8dcc4", coverage_pct: 5.0 }, { hex: "#1a1a2e", coverage_pct: 3.5 },
		{ hex: "#4a3020", coverage_pct: 3.0 }, { hex: "#ffffff", coverage_pct: 2.5 },
	],
	30: [
		{ hex: "#e84855", coverage_pct: 10.0 }, { hex: "#c9a84c", coverage_pct: 8.5 },
		{ hex: "#1c3a5f", coverage_pct: 7.0 }, { hex: "#f5c542", coverage_pct: 6.0 },
		{ hex: "#d4864a", coverage_pct: 5.0 }, { hex: "#4a8c3f", coverage_pct: 4.0 },
		{ hex: "#1a1a1a", coverage_pct: 3.0 }, { hex: "#ffffff", coverage_pct: 2.5 },
	],
};

// ---------------------------------------------------------------------------
// Dashboard stats — matches DashboardData from DashboardOverview.tsx
// ---------------------------------------------------------------------------

export interface MockDashboardStats {
	active_listings_count: number;
	ongoing_auctions_count: number;
	total_revenue_cents: number;
	sales_history: {
		id: number;
		amount_cents: number;
		currency: string;
		status: string;
		created_at: string;
		artwork: { id: number; title: string };
	}[];
	sales_total: number;
	sales_page: number;
	sales_per_page: number;
	pending_payouts: unknown[];
}

export const MOCK_DASHBOARD_STATS: MockDashboardStats = {
	active_listings_count: 18,
	ongoing_auctions_count: 12,
	total_revenue_cents: 7_450_000,
	sales_total: 5,
	sales_page: 1,
	sales_per_page: 25,
	pending_payouts: [],
	sales_history: [
		{
			id: 1,
			amount_cents: 2_500_000,
			currency: "usd",
			status: "captured",
			created_at: "2026-04-03T14:22:00Z",
			artwork: { id: 12, title: "Red Bull Kamphaeng Phet Mural" },
		},
		{
			id: 2,
			amount_cents: 2_200_000,
			currency: "usd",
			status: "captured",
			created_at: "2026-03-28T09:15:00Z",
			artwork: { id: 24, title: "Wai Khru Ceremony" },
		},
		{
			id: 3,
			amount_cents: 1_400_000,
			currency: "usd",
			status: "captured",
			created_at: "2026-03-20T18:45:00Z",
			artwork: { id: 17, title: "Sun Character Self-Portrait" },
		},
		{
			id: 4,
			amount_cents: 750_000,
			currency: "usd",
			status: "captured",
			created_at: "2026-03-12T11:30:00Z",
			artwork: { id: 19, title: "99 Scott Brooklyn Live Paint" },
		},
		{
			id: 5,
			amount_cents: 550_000,
			currency: "usd",
			status: "captured",
			created_at: "2026-02-28T16:00:00Z",
			artwork: { id: 7, title: "E11EVEN Vodka Bottle Art" },
		},
	],
};

// ---------------------------------------------------------------------------
// Admin stats — matches AdminStats from AdminOverview.tsx
// ---------------------------------------------------------------------------

export interface MockAdminStats {
	total_artists: number;
	total_artworks: number;
	active_auctions: number;
	total_revenue_cents: number;
	total_users: number;
}

export const MOCK_ADMIN_STATS: MockAdminStats = {
	total_artists: 4,
	total_artworks: 30,
	active_auctions: 12,
	total_revenue_cents: 7_450_000,
	total_users: 42,
};

// ---------------------------------------------------------------------------
// Admin artists — matches Artist interface from AdminArtists.tsx
// ---------------------------------------------------------------------------

export interface MockAdminArtist {
	id: number;
	name: string;
	nationality: string;
	artworks_count: number;
	stripe_connect_status: string;
	suspended: boolean;
	created_at: string;
}

export const MOCK_ADMIN_ARTISTS: MockAdminArtist[] = [
	{
		id: 1,
		name: "MillerScottie",
		nationality: "Thai / American",
		artworks_count: 30,
		stripe_connect_status: "active",
		suspended: false,
		created_at: "2024-06-15T08:00:00Z",
	},
	{
		id: 2,
		name: "Kaia Nakamura",
		nationality: "Japanese / Canadian",
		artworks_count: 12,
		stripe_connect_status: "active",
		suspended: false,
		created_at: "2025-01-10T12:30:00Z",
	},
	{
		id: 3,
		name: "DeVonte Ellis",
		nationality: "American",
		artworks_count: 8,
		stripe_connect_status: "pending",
		suspended: false,
		created_at: "2025-09-22T16:45:00Z",
	},
	{
		id: 4,
		name: "Priya Suresh",
		nationality: "Indian / British",
		artworks_count: 0,
		stripe_connect_status: "not_started",
		suspended: true,
		created_at: "2026-02-05T10:00:00Z",
	},
];

// ---------------------------------------------------------------------------
// Admin artworks — matches Artwork interface from AdminArtworks.tsx
// ---------------------------------------------------------------------------

export interface MockAdminArtwork {
	id: number;
	title: string;
	status: "draft" | "listed" | "sold" | "archived";
	auction_mode: string;
	starting_price_cents: number;
	created_at: string;
	artist: { name: string };
}

export const MOCK_ADMIN_ARTWORKS: MockAdminArtwork[] = [
	{ id: 1, title: "Bangkok Transit", status: "listed", auction_mode: "timed", starting_price_cents: 500_000, created_at: "2025-11-01T10:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 2, title: "Night Temple", status: "listed", auction_mode: "timed", starting_price_cents: 400_000, created_at: "2025-11-05T14:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 3, title: "Portrait with Chain", status: "listed", auction_mode: "open_bidding", starting_price_cents: 800_000, created_at: "2025-10-20T09:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 4, title: "Muay Thai Fighters", status: "draft", auction_mode: "timed", starting_price_cents: 250_000, created_at: "2025-12-01T11:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 5, title: "MLSC Sun Character — Cityscape", status: "listed", auction_mode: "timed", starting_price_cents: 200_000, created_at: "2025-11-10T08:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 6, title: "Go Holidays '24", status: "draft", auction_mode: "fixed_price", starting_price_cents: 150_000, created_at: "2025-12-15T16:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 7, title: "E11EVEN Vodka Bottle Art", status: "sold", auction_mode: "timed", starting_price_cents: 350_000, created_at: "2025-09-01T12:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 8, title: "Colorway 5 Years", status: "listed", auction_mode: "timed", starting_price_cents: 100_000, created_at: "2025-10-18T13:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 10, title: "Golden Hour on Khao San", status: "listed", auction_mode: "open_bidding", starting_price_cents: 1_000_000, created_at: "2026-01-15T09:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 12, title: "Red Bull Kamphaeng Phet Mural", status: "sold", auction_mode: "timed", starting_price_cents: 1_500_000, created_at: "2025-08-10T10:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 16, title: "The North Face Nuptse Canvas", status: "listed", auction_mode: "timed", starting_price_cents: 1_200_000, created_at: "2026-02-01T14:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 17, title: "Sun Character Self-Portrait", status: "sold", auction_mode: "open_bidding", starting_price_cents: 900_000, created_at: "2025-07-20T11:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 19, title: "99 Scott Brooklyn Live Paint", status: "sold", auction_mode: "live_drop", starting_price_cents: 500_000, created_at: "2025-06-15T17:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 20, title: "Songkran Splash — Water Festival", status: "listed", auction_mode: "timed", starting_price_cents: 600_000, created_at: "2026-03-01T10:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 24, title: "Wai Khru Ceremony", status: "sold", auction_mode: "timed", starting_price_cents: 1_800_000, created_at: "2025-05-10T09:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 25, title: "MLSC x Wholesome Era Tee Print", status: "listed", auction_mode: "fixed_price", starting_price_cents: 50_000, created_at: "2026-03-10T15:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 26, title: "Palette Knife Sunset — Chao Phraya", status: "listed", auction_mode: "timed", starting_price_cents: 900_000, created_at: "2026-03-20T12:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 27, title: "Hood Holidays '25 Teaser", status: "draft", auction_mode: "live_drop", starting_price_cents: 200_000, created_at: "2026-04-01T08:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 29, title: "Thai Iced Tea Still Life", status: "archived", auction_mode: "timed", starting_price_cents: 300_000, created_at: "2024-11-05T10:00:00Z", artist: { name: "MillerScottie" } },
	{ id: 30, title: "Studio Floor — Paint Cans & Brushes", status: "archived", auction_mode: "open_bidding", starting_price_cents: 400_000, created_at: "2024-10-20T14:00:00Z", artist: { name: "MillerScottie" } },
];

// ---------------------------------------------------------------------------
// Admin auctions — matches Auction interface from AdminAuctions.tsx
// ---------------------------------------------------------------------------

export interface MockAdminAuction {
	id: number;
	title: string;
	auction_mode: string;
	starting_price_cents: number;
	status: string;
	artist: { name: string };
}

export const MOCK_ADMIN_AUCTIONS: MockAdminAuction[] = [
	{
		id: 101,
		title: "Bangkok Transit",
		auction_mode: "timed",
		starting_price_cents: 500_000,
		status: "active",
		artist: { name: "MillerScottie" },
	},
	{
		id: 110,
		title: "Golden Hour on Khao San",
		auction_mode: "open_bidding",
		starting_price_cents: 1_000_000,
		status: "active",
		artist: { name: "MillerScottie" },
	},
	{
		id: 119,
		title: "99 Scott Brooklyn Live Paint",
		auction_mode: "live_drop",
		starting_price_cents: 500_000,
		status: "ended",
		artist: { name: "MillerScottie" },
	},
	{
		id: 125,
		title: "MLSC x Wholesome Era Tee Print",
		auction_mode: "fixed_price",
		starting_price_cents: 50_000,
		status: "active",
		artist: { name: "MillerScottie" },
	},
	{
		id: 116,
		title: "The North Face Nuptse Canvas",
		auction_mode: "timed",
		starting_price_cents: 1_200_000,
		status: "active",
		artist: { name: "MillerScottie" },
	},
	{
		id: 124,
		title: "Wai Khru Ceremony",
		auction_mode: "timed",
		starting_price_cents: 1_800_000,
		status: "ended",
		artist: { name: "MillerScottie" },
	},
];

// ---------------------------------------------------------------------------
// Admin users — matches User interface from AdminUsers.tsx
// ---------------------------------------------------------------------------

export interface MockAdminUser {
	id: number;
	email: string;
	role: "admin" | "artist" | "buyer";
	created_at: string;
}

export const MOCK_ADMIN_USERS: MockAdminUser[] = [
	{ id: 1, email: "sim@mlscstudio.com", role: "artist", created_at: "2024-06-15T08:00:00Z" },
	{ id: 2, email: "admin@mlscstudio.com", role: "admin", created_at: "2024-06-01T00:00:00Z" },
	{ id: 3, email: "collector_42@gmail.com", role: "buyer", created_at: "2025-01-20T14:30:00Z" },
	{ id: 4, email: "artlover_nyc@protonmail.com", role: "buyer", created_at: "2025-02-10T09:00:00Z" },
	{ id: 5, email: "kaia.nakamura@studio.jp", role: "artist", created_at: "2025-01-10T12:30:00Z" },
	{ id: 6, email: "devonte.ellis@gmail.com", role: "artist", created_at: "2025-09-22T16:45:00Z" },
	{ id: 7, email: "bangkok_buyer@hotmail.com", role: "buyer", created_at: "2025-04-05T11:00:00Z" },
	{ id: 8, email: "nova_arts@outlook.com", role: "buyer", created_at: "2025-06-18T15:20:00Z" },
	{ id: 9, email: "the_curator@auction.house", role: "buyer", created_at: "2025-08-30T10:15:00Z" },
	{ id: 10, email: "tokyo_aesthete@icloud.com", role: "buyer", created_at: "2025-11-01T08:45:00Z" },
];

// ---------------------------------------------------------------------------
// Dashboard artworks — matches Artwork interface from ArtworkManagement.tsx
// ---------------------------------------------------------------------------

export interface MockDashboardArtwork {
	id: number;
	title: string;
	status: "draft" | "listed" | "sold" | "archived";
	starting_price_cents: number;
	medium: string;
	auction_mode: string;
	artwork_images: { id: number; url: string; position: number; alt_text: string }[];
}

export const MOCK_DASHBOARD_ARTWORKS: MockDashboardArtwork[] = [
	{ id: 1, title: "Bangkok Transit", status: "listed", starting_price_cents: 500_000, medium: "oil", auction_mode: "timed", artwork_images: [{ id: 1, url: "https://freight.cargo.site/w/1500/i/E2287064858277772572484761438796/IMG_4205.JPG", position: 0, alt_text: "Bangkok Transit" }] },
	{ id: 2, title: "Night Temple", status: "listed", starting_price_cents: 400_000, medium: "oil", auction_mode: "timed", artwork_images: [{ id: 2, url: "https://freight.cargo.site/w/1500/i/B2287065058996794838518392572492/IMG_1510.JPG", position: 0, alt_text: "Night Temple" }] },
	{ id: 3, title: "Portrait with Chain", status: "listed", starting_price_cents: 800_000, medium: "oil", auction_mode: "open_bidding", artwork_images: [{ id: 3, url: "https://freight.cargo.site/w/1500/i/K2287065130939096725985643874892/IMG_1509.JPG", position: 0, alt_text: "Portrait with Chain" }] },
	{ id: 4, title: "Muay Thai Fighters", status: "draft", starting_price_cents: 250_000, medium: "digital", auction_mode: "timed", artwork_images: [{ id: 4, url: "https://freight.cargo.site/w/1500/i/N2576716412858289393229525043788/IMG_3779.PNG", position: 0, alt_text: "Muay Thai Fighters" }] },
	{ id: 5, title: "MLSC Sun Character — Cityscape", status: "listed", starting_price_cents: 200_000, medium: "digital", auction_mode: "timed", artwork_images: [{ id: 5, url: "https://freight.cargo.site/w/1500/i/U2576716413042756833966620559948/IMG_3780.PNG", position: 0, alt_text: "MLSC Sun Character — Cityscape" }] },
	{ id: 6, title: "Go Holidays '24", status: "draft", starting_price_cents: 150_000, medium: "digital", auction_mode: "fixed_price", artwork_images: [{ id: 6, url: "https://freight.cargo.site/w/1500/i/V2576716413061203578040330111564/IMG_3781.PNG", position: 0, alt_text: "Go Holidays '24" }] },
	{ id: 7, title: "E11EVEN Vodka Bottle Art", status: "sold", starting_price_cents: 350_000, medium: "digital", auction_mode: "timed", artwork_images: [{ id: 7, url: "https://freight.cargo.site/w/1500/i/N2576719955426361540632946035276/E11EVEN-HH-BOTTLE-1L-UPDATED.jpg", position: 0, alt_text: "E11EVEN Vodka Bottle Art" }] },
	{ id: 8, title: "Colorway 5 Years", status: "listed", starting_price_cents: 100_000, medium: "digital", auction_mode: "timed", artwork_images: [{ id: 8, url: "https://freight.cargo.site/w/1500/i/K2576715988804536626794352495180/IMG_3654.JPG", position: 0, alt_text: "Colorway 5 Years" }] },
	{ id: 9, title: "Wholesome Era Banner", status: "listed", starting_price_cents: 120_000, medium: "digital", auction_mode: "timed", artwork_images: [{ id: 9, url: "https://freight.cargo.site/w/1500/i/A2576716413042756833966620559001/IMG_3790.PNG", position: 0, alt_text: "Wholesome Era Banner" }] },
	{ id: 10, title: "Golden Hour on Khao San", status: "listed", starting_price_cents: 1_000_000, medium: "oil", auction_mode: "open_bidding", artwork_images: [{ id: 10, url: "https://freight.cargo.site/w/1500/i/B2576716413061203578040330111002/IMG_3791.JPG", position: 0, alt_text: "Golden Hour on Khao San" }] },
	{ id: 11, title: "Soi Dog Portrait", status: "listed", starting_price_cents: 600_000, medium: "oil", auction_mode: "timed", artwork_images: [{ id: 11, url: "https://freight.cargo.site/w/1500/i/C2576716412858289393229525043003/IMG_3792.JPG", position: 0, alt_text: "Soi Dog Portrait" }] },
	{ id: 12, title: "Red Bull Kamphaeng Phet Mural", status: "sold", starting_price_cents: 1_500_000, medium: "mixed media", auction_mode: "timed", artwork_images: [{ id: 12, url: "https://freight.cargo.site/w/1500/i/D2576719955426361540632946035004/IMG_3793.JPG", position: 0, alt_text: "Red Bull Kamphaeng Phet Mural" }] },
	{ id: 13, title: "A$AP Ferg Tour Poster — Bangkok", status: "listed", starting_price_cents: 200_000, medium: "digital", auction_mode: "timed", artwork_images: [{ id: 13, url: "https://freight.cargo.site/w/1500/i/E2576715988804536626794352495005/IMG_3794.PNG", position: 0, alt_text: "A$AP Ferg Tour Poster" }] },
	{ id: 14, title: "Chief Keef Glo Gang Illustration", status: "listed", starting_price_cents: 120_000, medium: "digital", auction_mode: "timed", artwork_images: [{ id: 14, url: "https://freight.cargo.site/w/1500/i/F2287064858277772572484761438006/IMG_3795.PNG", position: 0, alt_text: "Chief Keef Glo Gang Illustration" }] },
	{ id: 15, title: "Adidas Originals Collab Sketch", status: "listed", starting_price_cents: 100_000, medium: "digital", auction_mode: "timed", artwork_images: [{ id: 15, url: "https://freight.cargo.site/w/1500/i/G2287065058996794838518392572007/IMG_3796.PNG", position: 0, alt_text: "Adidas Originals Collab Sketch" }] },
	{ id: 16, title: "The North Face Nuptse Canvas", status: "listed", starting_price_cents: 1_200_000, medium: "oil", auction_mode: "timed", artwork_images: [{ id: 16, url: "https://freight.cargo.site/w/1500/i/H2287065130939096725985643874008/IMG_3797.JPG", position: 0, alt_text: "The North Face Nuptse Canvas" }] },
	{ id: 17, title: "Sun Character Self-Portrait", status: "sold", starting_price_cents: 900_000, medium: "oil", auction_mode: "open_bidding", artwork_images: [{ id: 17, url: "https://freight.cargo.site/w/1500/i/J2576716413042756833966620559009/IMG_3798.JPG", position: 0, alt_text: "Sun Character Self-Portrait" }] },
	{ id: 18, title: "Chiang Mai Night Market", status: "listed", starting_price_cents: 700_000, medium: "oil", auction_mode: "timed", artwork_images: [{ id: 18, url: "https://freight.cargo.site/w/1500/i/K2576716413061203578040330111010/IMG_3799.JPG", position: 0, alt_text: "Chiang Mai Night Market" }] },
	{ id: 19, title: "99 Scott Brooklyn Live Paint", status: "sold", starting_price_cents: 500_000, medium: "mixed media", auction_mode: "live_drop", artwork_images: [{ id: 19, url: "https://freight.cargo.site/w/1500/i/L2576716412858289393229525043011/IMG_3800.JPG", position: 0, alt_text: "99 Scott Brooklyn Live Paint" }] },
	{ id: 20, title: "Songkran Splash — Water Festival", status: "listed", starting_price_cents: 600_000, medium: "acrylic", auction_mode: "timed", artwork_images: [{ id: 20, url: "https://freight.cargo.site/w/1500/i/M2576719955426361540632946035012/IMG_3801.JPG", position: 0, alt_text: "Songkran Splash" }] },
	{ id: 21, title: "BKK Subway Series I", status: "draft", starting_price_cents: 100_000, medium: "digital", auction_mode: "timed", artwork_images: [{ id: 21, url: "https://freight.cargo.site/w/1500/i/N2576715988804536626794352495013/IMG_3802.PNG", position: 0, alt_text: "BKK Subway Series I" }] },
	{ id: 22, title: "BKK Subway Series II", status: "draft", starting_price_cents: 100_000, medium: "digital", auction_mode: "timed", artwork_images: [{ id: 22, url: "https://freight.cargo.site/w/1500/i/P2287064858277772572484761438014/IMG_3803.PNG", position: 0, alt_text: "BKK Subway Series II" }] },
	{ id: 23, title: "Impasto Study — Lumpini Park", status: "listed", starting_price_cents: 400_000, medium: "oil", auction_mode: "timed", artwork_images: [{ id: 23, url: "https://freight.cargo.site/w/1500/i/Q2287065058996794838518392572015/IMG_3804.JPG", position: 0, alt_text: "Impasto Study — Lumpini Park" }] },
	{ id: 24, title: "Wai Khru Ceremony", status: "sold", starting_price_cents: 1_800_000, medium: "oil", auction_mode: "timed", artwork_images: [{ id: 24, url: "https://freight.cargo.site/w/1500/i/R2287065130939096725985643874016/IMG_3805.JPG", position: 0, alt_text: "Wai Khru Ceremony" }] },
	{ id: 25, title: "MLSC x Wholesome Era Tee Print", status: "listed", starting_price_cents: 50_000, medium: "digital", auction_mode: "fixed_price", artwork_images: [{ id: 25, url: "https://freight.cargo.site/w/1500/i/S2576716413042756833966620559017/IMG_3806.PNG", position: 0, alt_text: "MLSC x Wholesome Era Tee Print" }] },
	{ id: 26, title: "Palette Knife Sunset — Chao Phraya", status: "listed", starting_price_cents: 900_000, medium: "oil", auction_mode: "timed", artwork_images: [{ id: 26, url: "https://freight.cargo.site/w/1500/i/T2576716413061203578040330111018/IMG_3807.JPG", position: 0, alt_text: "Palette Knife Sunset" }] },
	{ id: 27, title: "Hood Holidays '25 Teaser", status: "draft", starting_price_cents: 200_000, medium: "digital", auction_mode: "live_drop", artwork_images: [{ id: 27, url: "https://freight.cargo.site/w/1500/i/U2576716412858289393229525043019/IMG_3808.PNG", position: 0, alt_text: "Hood Holidays '25 Teaser" }] },
	{ id: 28, title: "Neon Yaowarat", status: "draft", starting_price_cents: 500_000, medium: "acrylic", auction_mode: "timed", artwork_images: [{ id: 28, url: "https://freight.cargo.site/w/1500/i/V2576719955426361540632946035020/IMG_3809.JPG", position: 0, alt_text: "Neon Yaowarat" }] },
	{ id: 29, title: "Thai Iced Tea Still Life", status: "archived", starting_price_cents: 300_000, medium: "oil", auction_mode: "timed", artwork_images: [{ id: 29, url: "https://freight.cargo.site/w/1500/i/W2576715988804536626794352495021/IMG_3810.JPG", position: 0, alt_text: "Thai Iced Tea Still Life" }] },
	{ id: 30, title: "Studio Floor — Paint Cans & Brushes", status: "archived", starting_price_cents: 400_000, medium: "mixed media", auction_mode: "open_bidding", artwork_images: [{ id: 30, url: "https://freight.cargo.site/w/1500/i/X2287064858277772572484761438022/IMG_3811.JPG", position: 0, alt_text: "Studio Floor" }] },
];

// ---------------------------------------------------------------------------
// Artist profile — matches ArtistProfile from ProfileEditor.tsx
// ---------------------------------------------------------------------------

export interface MockArtistProfile {
	id: number;
	name: string;
	bio: string | null;
	long_bio: string | null;
	nationality: string | null;
	profile_image_url: string | null;
	stripe_connect_status: string | null;
	social_links: MockSocialLinks;
}

export const MOCK_ARTIST_PROFILE: MockArtistProfile = {
	id: 1,
	name: "MillerScottie",
	bio: "Art, Feelings, More.",
	long_bio: "Thai-American expressionist painter, graphic designer, and co-founder of Wholesome Era. Sim's work bridges oil painting, digital illustration, and street art — creating a sanctuary of emotion and expression. Commercial work for A$AP Ferg, Chief Keef, adidas, The North Face, and Red Bull.",
	nationality: "US",
	profile_image_url: "https://freight.cargo.site/w/500/i/E2287064858277772572484761438796/IMG_4205.JPG",
	stripe_connect_status: "active",
	social_links: {
		instagram: "https://instagram.com/millerscottie",
		twitter: "https://x.com/millerscottie",
		website: "https://mlscstudio.com",
		tiktok: "https://tiktok.com/@millerscottie",
	},
};

// ---------------------------------------------------------------------------
// Payment history — financial records for the artist dashboard
// ---------------------------------------------------------------------------

export interface MockPaymentRecord {
	id: number;
	artwork: { id: number; title: string };
	buyer_email: string;
	amount_cents: number;
	status: "authorized" | "captured" | "refunded" | "payout_pending" | "payout_completed" | "payout_failed";
	payout_status: "pending" | "completed" | "failed" | "not_applicable";
	created_at: string;
}

export const MOCK_PAYMENT_HISTORY: MockPaymentRecord[] = [
	{
		id: 1,
		artwork: { id: 12, title: "Red Bull Kamphaeng Phet Mural" },
		buyer_email: "collector_42@gmail.com",
		amount_cents: 2_500_000,
		status: "payout_completed",
		payout_status: "completed",
		created_at: "2026-04-03T14:22:00Z",
	},
	{
		id: 2,
		artwork: { id: 24, title: "Wai Khru Ceremony" },
		buyer_email: "tokyo_aesthete@icloud.com",
		amount_cents: 2_200_000,
		status: "payout_completed",
		payout_status: "completed",
		created_at: "2026-03-28T09:15:00Z",
	},
	{
		id: 3,
		artwork: { id: 17, title: "Sun Character Self-Portrait" },
		buyer_email: "artlover_nyc@protonmail.com",
		amount_cents: 1_400_000,
		status: "payout_pending",
		payout_status: "pending",
		created_at: "2026-03-20T18:45:00Z",
	},
	{
		id: 4,
		artwork: { id: 19, title: "99 Scott Brooklyn Live Paint" },
		buyer_email: "the_curator@auction.house",
		amount_cents: 750_000,
		status: "captured",
		payout_status: "pending",
		created_at: "2026-03-12T11:30:00Z",
	},
	{
		id: 5,
		artwork: { id: 7, title: "E11EVEN Vodka Bottle Art" },
		buyer_email: "bangkok_buyer@hotmail.com",
		amount_cents: 550_000,
		status: "payout_completed",
		payout_status: "completed",
		created_at: "2026-02-28T16:00:00Z",
	},
	{
		id: 6,
		artwork: { id: 16, title: "The North Face Nuptse Canvas" },
		buyer_email: "nova_arts@outlook.com",
		amount_cents: 1_850_000,
		status: "authorized",
		payout_status: "not_applicable",
		created_at: "2026-04-04T22:10:00Z",
	},
	{
		id: 7,
		artwork: { id: 26, title: "Palette Knife Sunset — Chao Phraya" },
		buyer_email: "collector_42@gmail.com",
		amount_cents: 1_350_000,
		status: "refunded",
		payout_status: "not_applicable",
		created_at: "2026-03-25T13:00:00Z",
	},
	{
		id: 8,
		artwork: { id: 11, title: "Soi Dog Portrait" },
		buyer_email: "artlover_nyc@protonmail.com",
		amount_cents: 980_000,
		status: "payout_failed",
		payout_status: "failed",
		created_at: "2026-03-15T08:30:00Z",
	},
	{
		id: 9,
		artwork: { id: 18, title: "Chiang Mai Night Market" },
		buyer_email: "tokyo_aesthete@icloud.com",
		amount_cents: 1_120_000,
		status: "captured",
		payout_status: "pending",
		created_at: "2026-04-01T19:45:00Z",
	},
	{
		id: 10,
		artwork: { id: 25, title: "MLSC x Wholesome Era Tee Print" },
		buyer_email: "bangkok_buyer@hotmail.com",
		amount_cents: 80_000,
		status: "payout_completed",
		payout_status: "completed",
		created_at: "2026-03-30T10:00:00Z",
	},
];

// ---------------------------------------------------------------------------
// Auctions — keyed by mode, for AuctionPage rendering
// ---------------------------------------------------------------------------

export interface MockAuction {
	id: number;
	title: string;
	description: string;
	artwork_id: number;
	auction_mode: "timed" | "live_drop" | "open_bidding" | "fixed_price";
	starting_price_cents: number;
	current_price_cents: number;
	min_increment_cents: number;
	status: "upcoming" | "active" | "sold" | "unsold" | "ended";
	starts_at: string;
	ends_at: string | null;
	duration_minutes: number | null;
	inventory_count: number | null;
	time_remaining: number;
	bid_count: number;
	bid_history: BidEntry[];
	artist: { id: number; name: string; slug: string };
	image_url: string;
}

export const MOCK_AUCTIONS: Record<string, MockAuction> = {
	timed: {
		id: 101,
		title: "Bangkok Transit",
		description: "An expressionistic oil painting depicting a crowded tuk-tuk scene. Bold, gestural brushwork in warm yellows, oranges, reds, and greens.",
		artwork_id: 1,
		auction_mode: "timed",
		starting_price_cents: 500_000,
		current_price_cents: 850_000,
		min_increment_cents: 50_000,
		status: "active",
		starts_at: "2026-04-04T00:00:00Z",
		ends_at: "2026-04-06T00:00:00Z",
		duration_minutes: 2880,
		inventory_count: null,
		time_remaining: 1847,
		bid_count: 8,
		bid_history: MOCK_BIDS(8500, 8),
		artist: MLSC_ARTIST,
		image_url: "https://freight.cargo.site/w/1500/i/E2287064858277772572484761438796/IMG_4205.JPG",
	},
	live_drop: {
		id: 119,
		title: "99 Scott Brooklyn Live Paint",
		description: "A mixed-media piece created live at 99 Scott, Brooklyn during a Wholesome Era event. Spray paint, acrylic, and collage on unstretched canvas.",
		artwork_id: 19,
		auction_mode: "live_drop",
		starting_price_cents: 500_000,
		current_price_cents: 750_000,
		min_increment_cents: 30_000,
		status: "active",
		starts_at: "2026-04-05T18:00:00Z",
		ends_at: null,
		duration_minutes: null,
		inventory_count: 1,
		time_remaining: 600,
		bid_count: 10,
		bid_history: MOCK_BIDS(7500, 10),
		artist: MLSC_ARTIST,
		image_url: "https://freight.cargo.site/w/1500/i/L2576716412858289393229525043011/IMG_3800.JPG",
	},
	open_bidding: {
		id: 110,
		title: "Golden Hour on Khao San",
		description: "A large-scale oil painting of Khao San Road bathed in golden hour light. Tourists and locals blur into gestural strokes of amber, vermillion, and sienna.",
		artwork_id: 10,
		auction_mode: "open_bidding",
		starting_price_cents: 1_000_000,
		current_price_cents: 1_500_000,
		min_increment_cents: 50_000,
		status: "active",
		starts_at: "2026-03-28T12:00:00Z",
		ends_at: null,
		duration_minutes: null,
		inventory_count: null,
		time_remaining: 0,
		bid_count: 10,
		bid_history: MOCK_BIDS(15000, 10),
		artist: MLSC_ARTIST,
		image_url: "https://freight.cargo.site/w/1500/i/B2576716413061203578040330111002/IMG_3791.JPG",
	},
	fixed_price: {
		id: 125,
		title: "MLSC x Wholesome Era Tee Print",
		description: "Screen-print-ready artwork for a limited-edition Wholesome Era t-shirt drop. Clean vector work designed for four-color separation printing.",
		artwork_id: 25,
		auction_mode: "fixed_price",
		starting_price_cents: 50_000,
		current_price_cents: 50_000,
		min_increment_cents: 0,
		status: "active",
		starts_at: "2026-03-10T15:00:00Z",
		ends_at: null,
		duration_minutes: null,
		inventory_count: 50,
		time_remaining: 0,
		bid_count: 23,
		bid_history: [],
		artist: MLSC_ARTIST,
		image_url: "https://freight.cargo.site/w/1500/i/S2576716413042756833966620559017/IMG_3806.PNG",
	},
};

// ---------------------------------------------------------------------------
// Helper: simulate network latency
// ---------------------------------------------------------------------------

export function delay(ms = 400): Promise<void> {
	return new Promise((resolve) =>
		setTimeout(resolve, ms + Math.random() * 200),
	);
}
