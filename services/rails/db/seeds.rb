# Seed data for MLSC Auctions — MillerScottie's auction platform.
#
# Creates the MLSC artist profile, users, and artworks
# with real content from mlscstudio.com.
#
# Run with: bin/rails db:seed

# Clean existing data (order matters — respect foreign keys)
ArtworkColor.delete_all
ArtworkImage.delete_all
Payment.delete_all
Artwork.delete_all
User.delete_all
Artist.delete_all

puts "Creating MLSC Studio artist..."

mlsc = Artist.create!(
  name: "MillerScottie",
  nationality: "TH",
  bio: "Thai-American expressionist painter, graphic designer, and co-founder of Wholesome Era. " \
       "Sim's work bridges oil painting, digital illustration, and street art — creating a sanctuary " \
       "of emotion and expression. Commercial work for A$AP Ferg, Chief Keef, adidas, The North Face, " \
       "and Red Bull. Exhibitions in New York, Toronto, and Los Angeles.",
  profile_image_url: "https://freight.cargo.site/w/800/i/F2286972457540583181360401107532/MLSC_LOGOS.png"
)

puts "Creating users..."

# Artist user for MLSC
artist_user = User.create!(
  email: "sim@mlscstudio.com",
  role: :artist,
  artist: mlsc
)

# Admin user
admin = User.create!(email: "admin@mlscstudio.com", role: :admin, artist: mlsc)

# Buyer users
User.create!(email: "collector@example.com", role: :buyer)
User.create!(email: "gallery@example.com", role: :buyer)

puts "Created #{User.count} users"

puts "Creating artworks..."

artworks_data = [
  {
    title: "Bangkok Transit",
    artist: mlsc,
    medium: "Oil on canvas",
    year: 2025,
    dimensions: "120 × 90 cm",
    starting_price_cents: 850_000,
    description: "An expressionistic oil painting depicting a crowded tuk-tuk scene. Bold, gestural " \
                 "brushwork in warm yellows, oranges, reds, and greens. The MLSC sun character emerges " \
                 "among human figures — a fusion of Thai street life and Sim's signature visual language.",
    status: :listed,
    auction_mode: :timed,
    image_url: "https://freight.cargo.site/w/1500/i/E2287064858277772572484761438796/IMG_4205.JPG"
  },
  {
    title: "Night Temple",
    artist: mlsc,
    medium: "Oil on canvas",
    year: 2025,
    dimensions: "150 × 100 cm",
    starting_price_cents: 620_000,
    description: "A nighttime scene illuminated by golden lamplight. Thai temple architecture glows " \
                 "against a deep blue-black sky. Painted in Sim's signature impasto style with rich " \
                 "warm ochres cutting through darkness.",
    status: :listed,
    auction_mode: :open_bidding,
    image_url: "https://freight.cargo.site/w/1500/i/B2287065058996794838518392572492/IMG_1510.JPG"
  },
  {
    title: "Portrait with Chain",
    artist: mlsc,
    medium: "Oil on canvas",
    year: 2024,
    dimensions: "140 × 100 cm",
    starting_price_cents: 1_200_000,
    description: "Large-format oil portrait. A figure wearing oversized round sunglasses and a thick " \
                 "blue beaded chain, holding a red lighter. The face rendered in Sim's golden sun " \
                 "character style. A statement on identity, style, and self-mythology.",
    status: :listed,
    auction_mode: :live_drop,
    image_url: "https://freight.cargo.site/w/1500/i/K2287065130939096725985643874892/IMG_1509.JPG"
  },
  {
    title: "Muay Thai Fighters",
    artist: mlsc,
    medium: "Digital illustration (Procreate)",
    year: 2024,
    dimensions: "2752 × 2064 px",
    starting_price_cents: 480_000,
    description: "Digital illustration celebrating Thai martial arts heritage. Two Muay Thai boxers " \
                 "in dynamic combat, rendered in Sim's bold graphic style. Connects Thai roots with " \
                 "street art energy.",
    status: :listed,
    auction_mode: :timed,
    image_url: "https://freight.cargo.site/w/1500/i/N2576716412858289393229525043788/IMG_3779.PNG"
  },
  {
    title: "MLSC Sun Character — Cityscape",
    artist: mlsc,
    medium: "Digital illustration (Procreate)",
    year: 2024,
    dimensions: "3500 × 3500 px",
    starting_price_cents: 320_000,
    description: "The signature MLSC sun character against a city skyline surrounded by cascading money. " \
                 "A commentary on art, commerce, and the hustle — rendered in warm golds, oranges, " \
                 "and deep greens.",
    status: :listed,
    auction_mode: :open_bidding,
    image_url: "https://freight.cargo.site/w/1500/i/U2576716413042756833966620559948/IMG_3780.PNG"
  },
  {
    title: "Go Holidays '24",
    artist: mlsc,
    medium: "Digital illustration (Procreate)",
    year: 2024,
    dimensions: "3500 × 3500 px",
    starting_price_cents: 280_000,
    description: "The MLSC sun character as a Statue of Liberty mashup, holding drinks. Created for " \
                 "the Hood Holidays '24 campaign. Bold character design blending American iconography " \
                 "with Sim's irreverent style.",
    status: :draft,
    auction_mode: :timed,
    image_url: "https://freight.cargo.site/w/1500/i/V2576716413061203578040330111564/IMG_3781.PNG"
  },
  {
    title: "E11EVEN Vodka Bottle Art",
    artist: mlsc,
    medium: "Digital illustration (Adobe Illustrator)",
    year: 2025,
    dimensions: "Product label",
    starting_price_cents: 550_000,
    description: "Commercial art direction for E11EVEN Miami's Artist RL Bottle (1L edition). " \
                 "Label art featuring the MLSC character — a bridge between fine art and commercial " \
                 "product design.",
    status: :sold,
    auction_mode: :fixed_price,
    image_url: "https://freight.cargo.site/w/1500/i/N2576719955426361540632946035276/E11EVEN-HH-BOTTLE-1L-UPDATED.jpg"
  },
  {
    title: "Colorway 5 Years",
    artist: mlsc,
    medium: "Digital illustration (Procreate)",
    year: 2024,
    dimensions: "2048 × 2264 px",
    starting_price_cents: 180_000,
    description: "Event flyer for the Colorway 5th Anniversary at 99 Scott, Brooklyn (October 18, 2024). " \
                 "Hand-drawn typography and bold composition capturing the energy of the night.",
    status: :listed,
    auction_mode: :timed,
    image_url: "https://freight.cargo.site/w/1500/i/K2576715988804536626794352495180/IMG_3654.JPG"
  }
]

created_artworks = artworks_data.map do |data|
  image_url = data.delete(:image_url)
  artwork = Artwork.create!(data)

  # Create artwork image record with external URL
  ArtworkImage.create!(
    artwork: artwork,
    url: image_url,
    position: 0,
    alt_text: artwork.title
  )

  artwork
end

puts "Created #{created_artworks.size} artworks"
puts "Created #{ArtworkImage.count} artwork images"

puts "\nSeed data complete!"
puts "  Artists: #{Artist.count}"
puts "  Users: #{User.count}"
puts "  Artworks: #{Artwork.count}"
puts "  Images: #{ArtworkImage.count}"
puts "\n  Admin login: admin@mlscstudio.com"
puts "  Artist login: sim@mlscstudio.com"
