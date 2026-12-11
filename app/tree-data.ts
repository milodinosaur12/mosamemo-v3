export type Coordinate = [longitude: number, latitude: number];

export type TreeSpecies = {
  scientificName: string;
  commonName: string;
  habit: string;
  size: string;
  bark: string;
  leaf: string;
  fruit: string;
};

export type Tree = TreeSpecies & {
  id: string;
  coordinate: Coordinate;
};

export type TreeFamily = {
  scientificName: string;
  commonName: string;
  isUnlocked: boolean;
};

export type GlossaryKey = "leaf" | "flower" | "fruit" | "stemBranch";

export type GlossaryCategory = {
  label: string;
  tabs: string[];
  content: Record<string, string[]>;
};

export const familySpecies: Record<
  string,
  Array<{ scientificName: string; commonName: string }>
> = {
  Anacardiaceae: [
    { scientificName: "Dracontomelon duperreanum", commonName: "Cây Sấu" },
  ],
  Betulaceae: [
    { scientificName: "Betula lenta", commonName: "Sweet Birch" },
    { scientificName: "Betula nigra", commonName: "River Birch" },
    { scientificName: "Betula papyrifera", commonName: "Paper Birch" },
    { scientificName: "Betula populifolia", commonName: "Gray Birch" },
    { scientificName: "Carpinus betulus", commonName: "European Hornbeam" },
    { scientificName: "Carpinus caroliniana", commonName: "American Hornbeam" },
    { scientificName: "Carpinus japonica", commonName: "Japanese Hornbeam" },
    { scientificName: "Ostrya virginiana", commonName: "American Hophornbeam" },
  ],
  Fagaceae: [
    { scientificName: "Fagus grandifolia", commonName: "American Beech" },
    { scientificName: "Fagus sylvatica", commonName: "European Beech" },
    { scientificName: "Quercus alba", commonName: "White Oak" },
    { scientificName: "Quercus bicolor", commonName: "Swamp White Oak" },
    { scientificName: "Quercus palustris", commonName: "Pin Oak" },
  ],
};

const speciesDetails: Record<string, Omit<TreeSpecies, "scientificName" | "commonName">> = {
  "Betula lenta": {
    habit: "Oval to pyramidal.",
    size: "Medium-sized, 40–50 feet.",
    bark: "Reddish brown with horizontal lenticels when young; older trunks become gray to black and crack into scaly plates.",
    leaf: "Ovate to elliptical, simple, alternate, serrate, with clearly impressed parallel veins.",
    fruit: "Small, winged nutlets in upright catkins.",
  },
  "Betula nigra": {
    habit: "Pyramidal to round when single-stemmed; irregular when multi-stemmed.",
    size: "Medium-sized, 40–70 feet.",
    bark: "Peeling reddish-brown bark reveals lighter inner bark; mature trunks become platy gray-brown.",
    leaf: "Rhomboid, simple, alternate, doubly serrate, with 5–12 pairs of parallel veins.",
    fruit: "Small nutlets in drooping catkins.",
  },
  "Betula papyrifera": {
    habit: "Oval and rounded when single-stemmed; irregular when multi-stemmed.",
    size: "Medium-sized, 50–70 feet.",
    bark: "Chalky white and exfoliating in papery strips; inner bark is orange-brown.",
    leaf: "Ovate, simple, alternate, irregularly serrate, with parallel veins.",
    fruit: "Small winged nutlets in drooping catkins.",
  },
  "Betula populifolia": {
    habit: "Open and airy, with a canopy that flutters in the breeze.",
    size: "Small to medium-sized, 20–40 feet.",
    bark: "Grayish-white and smooth, with dark triangular patches at branch unions.",
    leaf: "Broadly triangular to ovate-deltoid, simple, alternate, doubly serrate, on a long slender petiole.",
    fruit: "Small winged nutlets in catkins.",
  },
  "Carpinus betulus": {
    habit: "Pyramidal to oval-rounded.",
    size: "Small to medium-sized, 40–60 feet.",
    bark: "Smooth gray bark with distinctive muscle-like fluting.",
    leaf: "Ovate, simple, alternate, sharply serrate, with 9–15 pairs of prominent veins.",
    fruit: "Drooping clusters of three-lobed bracts covering nutlets.",
  },
  "Carpinus caroliniana": {
    habit: "Round with a flat-topped crown.",
    size: "Small to medium-sized, 20–35 feet.",
    bark: "Smooth, light to medium gray, with a fluted, sinewy trunk.",
    leaf: "Ovate to elliptical, simple, alternate, serrate, with prominent parallel veins.",
    fruit: "Drooping clusters of three-lobed bracts covering nutlets.",
  },
  "Carpinus japonica": {
    habit: "Spreading and globular.",
    size: "Small-sized, 20–35 feet.",
    bark: "Distinctive muscle-like fluting.",
    leaf: "Oblong-lanceolate and taper-pointed, simple, alternate, with 20–24 pairs of sunken parallel veins.",
    fruit: "Dense drooping clusters of overlapping bracts covering nutlets.",
  },
  "Ostrya virginiana": {
    habit: "Pyramidal when young, becoming rounded with wide branch angles.",
    size: "Small to medium-sized, 25–40 feet.",
    bark: "Brown to gray-brown and exfoliating in thin vertical strips.",
    leaf: "Elliptic or ovate with a pointed tip, simple, alternate, sharply serrate, and slightly pubescent.",
    fruit: "Clusters of papery greenish-white sacs holding nutlets.",
  },
  "Dracontomelon duperreanum": {
    habit: "Round or irregular.",
    size: "Large, up to 40 meters or 130 feet.",
    bark: "Gray with tan patches and swirled concentric edges; trunk has buttress roots.",
    leaf: "Elliptic or lanceolate, compound and pinnate with 11–17 alternate leaflets.",
    fruit: "Small round drupes with rough skin, green when unripe and brown when ripe.",
  },
  "Fagus grandifolia": {
    habit: "Dense and pyramidal in youth, becoming formal and rounded with age.",
    size: "Large, 50–80 feet.",
    bark: "Thin, smooth, silvery gray bark resembling elephant hide.",
    leaf: "Ovate to elliptic, simple, alternate, with a spiny margin and glossy parallel veins.",
    fruit: "Three-sided nuts enclosed in a brown prickly husk.",
  },
  "Fagus sylvatica": {
    habit: "Dense and pyramidal in youth, becoming oval to rounded with age.",
    size: "Large, 50–60 feet.",
    bark: "Thin, smooth, silvery gray bark, darker than American beech.",
    leaf: "Ovate to broad elliptic, simple, alternate, with entire, undulate, or wavy margins.",
    fruit: "Three-sided nuts enclosed in a brown prickly husk.",
  },
  "Quercus alba": {
    habit: "Pyramidal when young; broad, spreading, and rounded when mature.",
    size: "Large, 50–80 feet.",
    bark: "Light ash-gray, developing scaly plates with age.",
    leaf: "Obovate, simple, alternate, with 7–9 rounded lobes and deep sinuses.",
    fruit: "Oval acorns with a warty cap covering about one quarter of the nut.",
  },
  "Quercus bicolor": {
    habit: "Rounded to broad-rounded with a short trunk and wide-angled branches.",
    size: "Medium-sized, 50–60 feet.",
    bark: "Brown and exfoliating when young; ridged and furrowed when mature.",
    leaf: "Obovate, simple, alternate, with 5–10 rounded lobes or blunt teeth and silvery-white undersides.",
    fruit: "Cylindrical acorns about 1–1.5 inches long, with a cap covering one third.",
  },
  "Quercus palustris": {
    habit: "Broad, uniform pyramidal crown with a strong central leader.",
    size: "Medium-sized, 50–70 feet.",
    bark: "Gray-brown, often developing bumps or shallow ridges.",
    leaf: "Elliptic to ovate, simple, alternate, with 5–7 bristle-tipped lobes and U-shaped sinuses.",
    fruit: "Small acorns, typically about 0.5 inches long.",
  },
};

export const treeFamilies: TreeFamily[] = [
  { scientificName: "Altingiaceae", commonName: "Sweetgum Family", isUnlocked: false },
  { scientificName: "Anacardiaceae", commonName: "Cashew Family", isUnlocked: true },
  { scientificName: "Annonaceae", commonName: "Custard Apple Family", isUnlocked: false },
  { scientificName: "Aquifoliaceae", commonName: "Holly Family", isUnlocked: false },
  { scientificName: "Araliaceae", commonName: "Ginseng Family", isUnlocked: false },
  { scientificName: "Betulaceae", commonName: "Birch Family", isUnlocked: true },
  { scientificName: "Bignoniaceae", commonName: "Trumpet Creeper Family", isUnlocked: false },
  { scientificName: "Cannabaceae", commonName: "Hemp Family", isUnlocked: false },
  { scientificName: "Cercidiphyllaceae", commonName: "Katsura Family", isUnlocked: false },
  { scientificName: "Cornaceae", commonName: "Dogwood Family", isUnlocked: false },
  { scientificName: "Cupressaceae", commonName: "Cypress Family", isUnlocked: false },
  { scientificName: "Ebenaceae", commonName: "Ebony Family", isUnlocked: false },
  { scientificName: "Elaeagnaceae", commonName: "Oleaster Family", isUnlocked: false },
  { scientificName: "Ericaceae", commonName: "Heather Family", isUnlocked: false },
  { scientificName: "Eucommiaceae", commonName: "Hardy Rubber Tree Family", isUnlocked: false },
  { scientificName: "Fabaceae", commonName: "Legume Family", isUnlocked: false },
  { scientificName: "Fagaceae", commonName: "Beech and Oak Family", isUnlocked: true },
  { scientificName: "Ginkgoaceae", commonName: "Ginkgo Family", isUnlocked: false },
  { scientificName: "Hamamelidaceae", commonName: "Witch-hazel Family", isUnlocked: false },
  { scientificName: "Hydrangeaceae", commonName: "Hydrangea Family", isUnlocked: false },
  { scientificName: "Juglandaceae", commonName: "Walnut Family", isUnlocked: false },
  { scientificName: "Lamiaceae", commonName: "Mint Family", isUnlocked: false },
  { scientificName: "Lauraceae", commonName: "Laurel Family", isUnlocked: false },
  { scientificName: "Lythraceae", commonName: "Loosestrife Family", isUnlocked: false },
  { scientificName: "Magnoliaceae", commonName: "Magnolia Family", isUnlocked: false },
  { scientificName: "Malvaceae", commonName: "Mallow Family", isUnlocked: false },
  { scientificName: "Moraceae", commonName: "Mulberry Family", isUnlocked: false },
  { scientificName: "Myricaceae", commonName: "Bayberry Family", isUnlocked: false },
  { scientificName: "Nyssaceae", commonName: "Tupelo Family", isUnlocked: false },
  { scientificName: "Oleaceae", commonName: "Olive Family", isUnlocked: false },
  { scientificName: "Paulowniaceae", commonName: "Empress Tree Family", isUnlocked: false },
  { scientificName: "Pinaceae", commonName: "Pine Family", isUnlocked: false },
  { scientificName: "Platanaceae", commonName: "Plane Tree Family", isUnlocked: false },
  { scientificName: "Rosaceae", commonName: "Rose Family", isUnlocked: false },
  { scientificName: "Rutaceae", commonName: "Rue Family", isUnlocked: false },
  { scientificName: "Salicaceae", commonName: "Willow Family", isUnlocked: false },
  { scientificName: "Sapindaceae", commonName: "Soapberry Family", isUnlocked: false },
  { scientificName: "Simaroubaceae", commonName: "Quassia Family", isUnlocked: false },
  { scientificName: "Styracaceae", commonName: "Snowbell Family", isUnlocked: false },
  { scientificName: "Tamaricaceae", commonName: "Tamarisk Family", isUnlocked: false },
  { scientificName: "Taxaceae", commonName: "Yew Family", isUnlocked: false },
  { scientificName: "Theaceae", commonName: "Tea Family", isUnlocked: false },
  { scientificName: "Tiliaceae", commonName: "Linden Family", isUnlocked: false },
  { scientificName: "Thymelaeaceae", commonName: "Daphne Family", isUnlocked: false },
  { scientificName: "Ulmaceae", commonName: "Elm Family", isUnlocked: false },
];

export const glossaryData: Record<GlossaryKey, GlossaryCategory> = {
  leaf: {
    label: "Leaf",
    tabs: ["Shape", "Arrangement", "Division", "Texture", "Edges"],
    content: {
      Shape: ["Acicular", "Aristate", "Cordate", "Cuneate", "Digitate", "Deltoid", "Elliptic", "Falcate", "Flabellate", "Hastate", "Lanceolate", "Linear", "Lobed", "Obcordate", "Obovate", "Obtuse", "Round", "Ovate", "Palmate", "Peltate", "Pinnatisect", "Reniform", "Rhomboid", "Spatulate", "Truncate"],
      Arrangement: ["Alternate", "Basal", "Opposite", "Rosette", "Whorled"],
      Division: ["Simple", "Compound", "Bifoliate", "Trifoliate", "Digitate", "Pinnate", "Bipinnate"],
      Texture: ["Glandular", "Glabrous", "Glossy", "Pubescent", "Hirsute", "Sericeous", "Waxy", "Wrinkled"],
      Edges: ["Ciliate", "Crenate", "Dentate", "Denticulate", "Doubly Serrate", "Entire", "Lobed", "Serrate", "Serrulate", "Sinuate", "Spiny", "Undulate"],
    },
  },
  flower: {
    label: "Flower",
    tabs: ["Petal Shape", "Form", "Arrangement", "Texture", "Structure"],
    content: {
      "Petal Shape": ["Fringed", "Notched", "Pointed", "Round", "Ruffled", "Strap-shaped"],
      Form: ["Actinomorphic", "Campanulate", "Cruciform", "Funnelform", "Labiate", "Rosaceous", "Tubular", "Zygomorphic"],
      Arrangement: ["Single", "Catkin", "Corymb", "Head", "Panicle", "Raceme", "Spike", "Umbel"],
      Texture: ["Papery", "Powdery", "Rubbery", "Silky", "Smooth", "Sticky", "Velvety", "Waxy"],
      Structure: ["Flower Structure"],
    },
  },
  fruit: {
    label: "Fruit",
    tabs: ["Form", "Shape", "Texture"],
    content: {
      Form: ["Achene", "Aggregate Fruit", "Berry", "Capsule", "Cone", "Drupe", "Hip", "Legume", "Nut", "Pod", "Samara"],
      Shape: ["Angular", "Asymmetrical", "Coiled", "Elongated", "Flat", "Heart-shaped", "Oval", "Pear-shaped", "Round", "Star-shaped"],
      Texture: ["Bumpy", "Smooth", "Fuzzy", "Hairy", "Glossy", "Leathery", "Ribbed", "Scaly", "Spiky", "Waxy", "Wrinkled"],
    },
  },
  stemBranch: {
    label: "Stem & Branch",
    tabs: ["Shape", "Pattern", "Special Feature", "Texture"],
    content: {
      Shape: ["Flat", "Ridged", "Round", "Square", "Triangular", "Winged"],
      Pattern: ["Lenticels", "Nodes", "Mottled", "Ridges", "Stripes"],
      "Special Feature": ["Aerial Roots", "Hair", "Peeling Bark", "Stipules", "Tendrils", "Thorn", "Twisting Pattern", "Waxy Bloom"],
      Texture: ["Brittle", "Corky", "Fibrous", "Smooth", "Spongy", "Woody"],
    },
  },
};

export const searchRadiusInMeters = 3 * 1609.344;

export function distanceInMeters(
  [lng1, lat1]: Coordinate,
  [lng2, lat2]: Coordinate,
) {
  const earthRadius = 6_371_000;
  const toRadians = (degrees: number) => degrees * (Math.PI / 180);
  const latitudeDelta = toRadians(lat2 - lat1);
  const longitudeDelta = toRadians(lng2 - lng1);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(longitudeDelta / 2) ** 2;

  return earthRadius * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getSpecies(scientificName: string): TreeSpecies | undefined {
  const species = Object.values(familySpecies)
    .flat()
    .find((candidate) => candidate.scientificName === scientificName);
  const details = speciesDetails[scientificName];
  if (!species || !details) return undefined;

  return { ...species, ...details };
}

export function getSpeciesStops(
  features: readonly unknown[],
  location: Coordinate,
  scientificName: string,
): Tree[] {
  const species = getSpecies(scientificName);
  if (!species) return [];

  const trees: Array<{ tree: Tree; distance: number }> = [];

  for (const feature of features) {
    if (!isRecord(feature) || !isRecord(feature.properties) || !isRecord(feature.geometry)) {
      continue;
    }

    const genusSpecies = feature.properties.GenusSpecies;
    const geometry = feature.geometry;
    if (typeof genusSpecies !== "string" || geometry.type !== "Point") continue;

    const featureSpecies = genusSpecies.split(" - ")[0].trim();
    if (featureSpecies !== scientificName) continue;

    const coordinates = geometry.coordinates;
    if (
      !Array.isArray(coordinates) ||
      typeof coordinates[0] !== "number" ||
      typeof coordinates[1] !== "number"
    ) {
      continue;
    }

    const coordinate: Coordinate = [coordinates[0], coordinates[1]];
    const distance = distanceInMeters(location, coordinate);
    if (distance > searchRadiusInMeters) continue;

    trees.push({
      tree: {
        ...species,
        id: `${scientificName}:${coordinate[0]}:${coordinate[1]}`,
        coordinate,
      },
      distance,
    });
  }

  return trees
    .sort((a, b) => a.distance - b.distance)
    .map(({ tree }) => tree);
}
