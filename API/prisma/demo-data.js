// Demo content for `npm run db:seed`. Everyone here is made up: names and
// example.com emails. Addresses are real New York streets without house
// numbers, and coordinates only place each listing in the right
// neighborhood, so nothing points at a real building. Photos are free
// Pexels photos. Distances (school, bus, restaurant) are in metres.

// Every demo account signs in with this password.
export const DEMO_PASSWORD = "home4u-demo";

export const people = [
  { key: "maya", username: "maya.collins", email: "maya.collins@example.com" },
  { key: "daniel", username: "daniel.okafor", email: "daniel.okafor@example.com" },
  { key: "sofia", username: "sofia.marin", email: "sofia.marin@example.com" },
  { key: "tom", username: "tom.becker", email: "tom.becker@example.com" },
];

const photo = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2`;

const p = (...texts) => texts.map((t) => `<p>${t}</p>`).join("");

// daysAgo: when it was posted. Each listing's title is unique for its owner;
// the seed uses it to find the listing again when it runs a second time.
export const listings = [
  {
    owner: "maya", daysAgo: 2,
    postData: {
      title: "Bright two-bedroom in the East Village", price: 4600, address: "East 9th Street, Apt 3B",
      city: "New York", bedroom: 2, bathroom: 1, latitude: "40.7265", longitude: "-73.9830",
      type: "rent", property: "apartment",
      images: [photo(14428776), photo(6186821), photo(20773076), photo(11125417)],
    },
    postDetail: {
      desc: p("A sunny third-floor walk-up on a tree-lined block, five minutes' walk from Tompkins Square Park.", "Open-plan living room and kitchen, two bedrooms that each fit a queen bed, and a bathroom with a walk-in shower. Available from next month."),
      utilities: "tenant", pet: "not-allowed", income: "40x the monthly rent", size: 750, school: 400, bus: 150, restaurant: 100,
    },
  },
  {
    owner: "daniel", daysAgo: 5,
    postData: {
      title: "Family house with a garden in Ditmas Park", price: 1895000, address: "Westminster Road",
      city: "Brooklyn", bedroom: 4, bathroom: 2, latitude: "40.6400", longitude: "-73.9640",
      type: "buy", property: "house",
      images: [photo(8031873), photo(4857757), photo(8031909), photo(6835135)],
    },
    postDetail: {
      desc: p("A four-bedroom family house on a tree-lined street, a short walk from Prospect Park.", "The kitchen opens onto a south-facing garden. Two bathrooms, a laundry room and a driveway."),
      utilities: "owner", pet: "allowed", income: "Pre-approved mortgage", size: 2400, school: 250, bus: 300, restaurant: 500,
    },
  },
  {
    owner: "maya", daysAgo: 9,
    postData: {
      title: "Studio with a river view in Hudson Yards", price: 3450, address: "West 33rd Street, Apt 21C",
      city: "New York", bedroom: 1, bathroom: 1, latitude: "40.7545", longitude: "-74.0010",
      type: "rent", property: "apartment",
      images: [photo(7060814), photo(19980206), photo(15404863)],
    },
    postDetail: {
      desc: p("A studio on the 21st floor with floor-to-ceiling windows over the Hudson River.", "The building has a doorman, a gym and a roof deck. The 7 train and the High Line are a few minutes away."),
      utilities: "shared", pet: "not-allowed", income: "40x the monthly rent", size: 450, school: 900, bus: 200, restaurant: 50,
    },
  },
  {
    owner: "daniel", daysAgo: 12,
    postData: {
      title: "Modern condo in the Financial District", price: 1350000, address: "Pearl Street, Apt 12F",
      city: "New York", bedroom: 2, bathroom: 2, latitude: "40.7075", longitude: "-74.0085",
      type: "buy", property: "condo",
      images: [photo(6783942), photo(6588599), photo(11704611), photo(7214332)],
    },
    postDetail: {
      desc: p("A two-bedroom condo in a new building, with a balcony over the street.", "Both bedrooms have their own bathroom. Radiant floor heating, bike storage and a shared courtyard. Ten minutes' walk to Battery Park."),
      utilities: "owner", pet: "allowed", income: "Pre-approved mortgage", size: 1050, school: 600, bus: 100, restaurant: 80,
    },
  },
  {
    owner: "tom", daysAgo: 16,
    postData: {
      title: "Renovated townhouse in Harlem", price: 2250000, address: "West 122nd Street",
      city: "New York", bedroom: 3, bathroom: 2, latitude: "40.8040", longitude: "-73.9430",
      type: "buy", property: "house",
      images: [photo(276724), photo(2062426), photo(37153448)],
    },
    postDetail: {
      desc: p("A renovated townhouse over three floors, a short walk from Marcus Garvey Park.", "Large living room, a kitchen with an island, three bedrooms and a roof terrace."),
      utilities: "owner", pet: "allowed", income: "Pre-approved mortgage", size: 2200, school: 350, bus: 250, restaurant: 150,
    },
  },
  {
    owner: "maya", daysAgo: 20,
    postData: {
      title: "Cozy one-bedroom in Hell's Kitchen", price: 3250, address: "West 47th Street, Apt 2A",
      city: "New York", bedroom: 1, bathroom: 1, latitude: "40.7640", longitude: "-73.9920",
      type: "rent", property: "apartment",
      images: [photo(17364664), photo(6312353), photo(6035359)],
    },
    postDetail: {
      desc: p("A one-bedroom apartment near Hudson River Park, freshly painted, with a new kitchen.", "Heat and hot water are included; you pay for electricity. Ideal for one person or a couple."),
      utilities: "shared", pet: "not-allowed", income: "40x the monthly rent", size: 550, school: 700, bus: 120, restaurant: 200,
    },
  },
  {
    owner: "daniel", daysAgo: 4,
    postData: {
      title: "Loft apartment in Bushwick", price: 3700, address: "Wyckoff Avenue, Apt 4",
      city: "Brooklyn", bedroom: 2, bathroom: 1, latitude: "40.7050", longitude: "-73.9215",
      type: "rent", property: "apartment",
      images: [photo(36110470), photo(6527029), photo(4819708), photo(7746085)],
    },
    postDetail: {
      desc: p("A loft-style apartment with high ceilings and big windows.", "Walk to the L train, cafés and record shops. Small pets are welcome."),
      utilities: "tenant", pet: "allowed", income: "40x the monthly rent", size: 950, school: 800, bus: 90, restaurant: 40,
    },
  },
  {
    owner: "tom", daysAgo: 8,
    postData: {
      title: "Detached house with a big lawn in Riverdale", price: 1650000, address: "Independence Avenue",
      city: "Bronx", bedroom: 4, bathroom: 3, latitude: "40.8990", longitude: "-73.9095",
      type: "buy", property: "house",
      images: [photo(7587880), photo(6580238), photo(10153052), photo(17386970)],
    },
    postDetail: {
      desc: p("A detached family house on a quiet street, with a large lawn and a patio.", "Four bedrooms, three bathrooms and a home office. Good schools nearby, and the train to Grand Central takes about 30 minutes."),
      utilities: "owner", pet: "allowed", income: "Pre-approved mortgage", size: 2800, school: 300, bus: 400, restaurant: 600,
    },
  },
  {
    owner: "maya", daysAgo: 14,
    postData: {
      title: "Beach bungalow in Rockaway", price: 599000, address: "Beach 97th Street",
      city: "Queens", bedroom: 2, bathroom: 1, latitude: "40.5860", longitude: "-73.8160",
      type: "buy", property: "house",
      images: [photo(1428348), photo(6538943), photo(11018286)],
    },
    postDetail: {
      desc: p("A bright bungalow with a front porch, two blocks from the beach and the boardwalk.", "Two bedrooms, a sunroom and a garage."),
      utilities: "owner", pet: "allowed", income: "Pre-approved mortgage", size: 1000, school: 500, bus: 200, restaurant: 350,
    },
  },
  {
    owner: "daniel", daysAgo: 24,
    postData: {
      title: "Garden apartment on the Upper West Side", price: 5200, address: "West 76th Street, Garden Apt",
      city: "New York", bedroom: 2, bathroom: 1, latitude: "40.7840", longitude: "-73.9760",
      type: "rent", property: "apartment",
      images: [photo(8283742), photo(2029667), photo(276625)],
    },
    postDetail: {
      desc: p("A garden-level apartment in a 19th-century brownstone, with its own entrance and a private garden.", "Ten minutes' walk to Central Park. Available furnished or unfurnished."),
      utilities: "tenant", pet: "allowed", income: "40x the monthly rent", size: 800, school: 450, bus: 150, restaurant: 120,
    },
  },
  {
    owner: "tom", daysAgo: 27,
    postData: {
      title: "Glass house in the woods on Staten Island", price: 2900000, address: "Todt Hill Road",
      city: "Staten Island", bedroom: 5, bathroom: 4, latitude: "40.5960", longitude: "-74.1050",
      type: "buy", property: "house",
      images: [photo(14686150), photo(1918291), photo(271816)],
    },
    postDetail: {
      desc: p("A modern five-bedroom house with glass walls, set among trees on a private lot.", "Open-plan living spaces, a studio and a large terrace. The ferry to Manhattan is a 20-minute drive away."),
      utilities: "owner", pet: "allowed", income: "Pre-approved mortgage", size: 3800, school: 1500, bus: 900, restaurant: 1200,
    },
  },
];

// Photos anyone can pick for a listing on a site with photo uploads turned
// off, such as the hosted demo: 12 of the demo homes' photos, each with a
// description for people who can't see it.
export const samplePhotos = [
  [8031873, "White house with a black front door"],
  [14686150, "Modern dark house among trees"],
  [36110470, "Apartment building with balconies"],
  [6186821, "Living room with a sofa and a TV"],
  [6588599, "Grey living room with a corner sofa"],
  [1918291, "Loft living room with a green sofa"],
  [20773076, "White kitchen with an island"],
  [11704611, "Kitchen with blue tiles and a breakfast bar"],
  [4819708, "Dark kitchen with open shelves"],
  [11125417, "Bedroom with a white bed and a ceiling fan"],
  [17386970, "Bedroom with a blue wall"],
  [11018286, "Bedroom with a yellow throw on the bed"],
].map(([id, description]) => ({ url: photo(id), description }));

// Who saved which listing (by title), and how long ago.
export const saves = [
  { who: "sofia", title: "Bright two-bedroom in the East Village", daysAgo: 1 },
  { who: "sofia", title: "Loft apartment in Bushwick", daysAgo: 3 },
  { who: "sofia", title: "Studio with a river view in Hudson Yards", daysAgo: 6 },
  { who: "tom", title: "Family house with a garden in Ditmas Park", daysAgo: 4 },
  { who: "tom", title: "Garden apartment on the Upper West Side", daysAgo: 10 },
];

// Conversations: [who, text, hoursAgo]. The last message is the preview;
// readBy lists who has read the chat since then.
export const chats = [
  {
    between: ["sofia", "maya"], readBy: ["maya"],
    messages: [
      ["sofia", "Hi Maya, is the East Village apartment still available from next month?", 30],
      ["maya", "Hi Sofia, yes it is. Would you like to come and see it this week?", 28],
      ["sofia", "That would be great. Is Thursday evening possible?", 27],
      ["maya", "Thursday at 6 works. See you then!", 3],
    ],
  },
  {
    between: ["sofia", "daniel"], readBy: ["sofia", "daniel"],
    messages: [
      ["sofia", "Hello! Are pets allowed in the Bushwick loft? I have a small cat.", 70],
      ["daniel", "Hi Sofia, yes, small pets are fine there.", 66],
      ["sofia", "Perfect, thank you. I'll think it over this weekend.", 65],
    ],
  },
  {
    between: ["tom", "daniel"], readBy: ["tom"],
    messages: [
      ["tom", "Hi Daniel, I'd like to arrange a viewing of the Ditmas Park house.", 50],
      ["daniel", "Of course. Would Saturday morning or Monday afternoon suit you?", 48],
      ["tom", "Saturday morning, please. Around 10?", 5],
    ],
  },
];
