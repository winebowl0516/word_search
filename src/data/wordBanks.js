/**
 * 英文單字主題題庫
 * 每個獨立主題皆收錄 65 個以上精選英文單字（全大寫純字母），
 * 確保即使在「惡夢 (50+ 字)」難度下也能抽出充足且不重複的單字。
 */

export const WORD_BANKS = {
  mix: {
    id: "mix",
    label: "綜合挑戰 (All Mix)",
    words: [] // 執行時由所有主題動態合併
  },
  animals: {
    id: "animals",
    label: "動物世界 (Animals)",
    words: [
      "ELEPHANT", "GIRAFFE", "PENGUIN", "DOLPHIN", "KANGAROO", "CHEETAH",
      "OCTOPUS", "FLAMINGO", "HEDGEHOG", "SQUIRREL", "PANTHER", "LEOPARD",
      "HAMSTER", "PEACOCK", "LOBSTER", "RACCOON", "BUFFALO", "GAZELLE",
      "PELICAN", "SPARROW", "ROOSTER", "CRICKET", "LADYBUG", "FIREFLY",
      "GORILLA", "MEERKAT", "WALRUS", "NARWHAL", "MANATEE", "CARIBOU",
      "ALBATROSS", "ANTELOPE", "ARMADILLO", "BADGER", "BEAVER", "BOBCAT",
      "CAMEL", "CANARY", "CATFISH", "CHAMELEON", "CHIPMUNK", "COBRA",
      "COUGAR", "COYOTE", "DONKEY", "DRAGONFLY", "EAGLE", "FALCON",
      "FERRET", "GAZELLE", "GECKO", "GOLDFISH", "GRIZZLY", "HYENA",
      "IGUANA", "IMPALA", "JACKAL", "JAGUAR", "JELLYFISH", "KOALA",
      "LEMUR", "LLAMA", "MARMOT", "MONGOOSE", "MOSQUITO", "OCELOT",
      "ORANGUTAN", "OSTRICH", "OTTER", "PANDA", "PARROT", "PLATYPUS",
      "PORCUPINE", "PUFFIN", "PYTHON", "RABBIT", "REINDEER", "SALMON",
      "SCORPION", "SEAHORSE", "SHARK", "SLOTH", "STARFISH", "STINGRAY",
      "SWALLOW", "TERMITE", "TIGER", "TOUCAN", "TURTLE", "VULTURE",
      "WEASEL", "WHALE", "WOMBAT", "ZEBRA"
    ]
  },
  technology: {
    id: "technology",
    label: "科技與程式 (Technology)",
    words: [
      "ALGORITHM", "DATABASE", "COMPILER", "FIREWALL", "KEYBOARD", "SOFTWARE",
      "HARDWARE", "PROTOCOL", "TERMINAL", "FUNCTION", "VARIABLE", "FRONTEND",
      "BACKEND", "NETWORK", "BROWSER", "MONITOR", "SPEAKER", "BATTERY",
      "CIRCUIT", "QUANTUM", "ROBOTICS", "SILICON", "STORAGE", "UPGRADE",
      "VERSION", "VIRTUAL", "WIRELESS", "ENCRYPT", "DECRYPT", "ENDPOINT",
      "FRAMEWORK", "GATEWAY", "HOSTING", "INSTALL", "KERNEL", "LATENCY",
      "LIBRARY", "MACHINE", "MALWARE", "MEMORY", "MICROCHIP", "MODULE",
      "OFFLINE", "OPTICAL", "PACKAGE", "PAYLOAD", "PIXEL", "PLATFORM",
      "PLUGIN", "POINTER", "PRIVACY", "PROCESS", "PROFILE", "PROGRAM",
      "PROJECT", "QUANTIZE", "QUERY", "RELEASE", "RENDER", "REPLICA",
      "RUNTIME", "SANDBOX", "SCANNER", "SCRIPT", "SECURITY", "SENSOR",
      "SERVER", "SERVICE", "SESSION", "SHADER", "SIGNAL", "SOCKET",
      "STREAM", "SYNTAX", "SYSTEM", "TABLET", "THREAD", "TIMEOUT",
      "TOKEN", "TOOLBAR", "TRAFFIC", "TRIGGER", "UNICODE", "UPLOAD",
      "UTILITY", "VECTOR", "WEBHOOK", "WIDGET", "WINDOW", "WORKFLOW"
    ]
  },
  food: {
    id: "food",
    label: "美食饗宴 (Food & Drink)",
    words: [
      "AVOCADO", "PANCAKE", "PRETZEL", "BROWNIE", "BURRITO", "LASAGNA",
      "MUFFIN", "NOODLES", "OATMEAL", "OMELET", "POPCORN", "PUDDING",
      "RAVIOLI", "RISOTTO", "SAUSAGE", "SPINACH", "WAFFLE", "YOGURT",
      "ALMOND", "APRICOT", "BANANA", "BISCUIT", "BLUEBERRY", "BROCCOLI",
      "CABBAGE", "CARAMEL", "CARROT", "CASHEW", "CELERY", "CHEDDAR",
      "CHERRY", "CHICKEN", "CHOWDER", "CINNAMON", "COCONUT", "COFFEE",
      "COOKIE", "CRACKER", "CROISSANT", "CUCUMBER", "CUPCAKE", "CUSTARD",
      "DUMPLING", "EGGPLANT", "ESPRESSO", "FOCACCIA", "GARLIC", "GELATO",
      "GINGER", "GRANOLA", "GRAPEFRUIT", "HAZELNUT", "HONEYDEW", "HUMMUS",
      "JALAPENO", "KETCHUP", "LEMONADE", "LETTUCE", "MACARONI", "MANGO",
      "MARSHMALLOW", "MUSTARD", "NECTARINE", "NUTMEG", "OLIVE", "ONION",
      "ORANGE", "OYSTER", "PAPAYA", "PARSLEY", "PASTRY", "PEANUT",
      "PEPPER", "PICKLE", "PINEAPPLE", "PISTACHIO", "PIZZA", "PLUM",
      "POTATO", "PUMPKIN", "RADISH", "RASPBERRY", "SALAD", "SANDWICH",
      "SESAME", "SHERBET", "SHRIMP", "SMOOTHIE", "SORBET", "SPAGHETTI",
      "STRAWBERRY", "TIRAMISU", "TOMATO", "TRUFFLE", "VANILLA", "WALNUT"
    ]
  },
  nature: {
    id: "nature",
    label: "自然與宇宙 (Nature & Space)",
    words: [
      "VOLCANO", "GLACIER", "MONSOON", "HORIZON", "ECLIPSE", "NEBULA",
      "GRAVITY", "ASTEROID", "COMPASS", "CRYSTAL", "DROUGHT", "EQUINOX",
      "FOSSIL", "GALAXY", "GEYSER", "GRANITE", "HARVEST", "ICEBERG",
      "JUNGLE", "LAGOON", "LIGHTNING", "MEADOW", "METEOR", "MINERAL",
      "MOUNTAIN", "ORCHARD", "PLANET", "PLATEAU", "PRAIRIE", "QUARTZ",
      "RAINBOW", "REDWOOD", "SAVANNA", "SOLSTICE", "STARLIGHT", "SUNRISE",
      "SUNSET", "TEMPEST", "THUNDER", "TORNADO", "TSUNAMI", "TUNDRA",
      "TWILIGHT", "VALLEY", "WATERFALL", "WETLAND", "WILDFIRE", "AURORA",
      "AUTUMN", "BLOSSOM", "BOULDER", "BREEZE", "CANYON", "CASCADE",
      "CAVERN", "CLIMATE", "CLOVER", "COASTAL", "COMET", "CORAL",
      "COSMOS", "CRATER", "CYPRESS", "DESERT", "DRIZZLE", "ESTUARY",
      "EVERGREEN", "FJORD", "FOREST", "GEOLOGY", "HABITAT", "HEATHER",
      "ISLAND", "JASMINE", "KELP", "LANDSLIDE", "LAVENDER", "MANGROVE",
      "MARSH", "MIST", "NECTAR", "OASIS", "OCEAN", "ORBIT",
      "PEBBLE", "POLLEN", "QUASAR", "RIVER", "SATURN", "SPRING",
      "STREAM", "SUMMIT", "TIMBER", "TROPICS", "UNIVERSE", "WILLOW"
    ]
  },
  travel: {
    id: "travel",
    label: "旅遊與地理 (Travel & World)",
    words: [
      "AIRPORT", "PASSPORT", "LUGGAGE", "COMPASS", "JOURNEY", "EMBASSY",
      "HOSTEL", "RESORT", "HARBOR", "STATION", "TICKET", "TOURIST",
      "VOYAGE", "BAGGAGE", "BOARDING", "BRIDGE", "CABIN", "CAMPING",
      "CAPITAL", "CARAVAN", "CASTLE", "CATHEDRAL", "CHARTER", "CITADEL",
      "COASTLINE", "CONCIERGE", "CRUISE", "CULTURE", "CURRENCY", "CUSTOMS",
      "DEPARTURE", "DESTINY", "DISTRICT", "DOWNTOWN", "EXCURSION", "EXPLORE",
      "EXPRESS", "FERRY", "FLIGHT", "FORTRESS", "FRONTIER", "GALLERY",
      "GATEWAY", "GONDOLA", "HIGHWAY", "HISTORY", "HOLIDAY", "HOTEL",
      "ITINERARY", "LANDMARK", "LANGUAGE", "LOCAL", "LOUNGE", "MAPLE",
      "MARKET", "METRO", "MONUMENT", "MUSEUM", "NAUTICAL", "ODYSSEY",
      "OUTBACK", "PALACE", "PANORAMA", "PARKWAY", "PASSAGE", "PAVILION",
      "PENINSULA", "PILGRIM", "PLAZA", "PORTRAIT", "POSTCARD", "PROVINCE",
      "RAILWAY", "REGION", "ROUTE", "SAFARI", "SAILING", "SCENERY",
      "SEAPORT", "SHUTTLE", "SKYLINE", "SOUVENIR", "SUBWAY", "SUITCASE",
      "TEMPLE", "TERMINAL", "TERRACE", "THEATER", "TOWER", "TRANSIT",
      "TREKKING", "TROLLEY", "VACATION", "VILLAGE", "VISTA", "WANDER"
    ]
  },
  daily: {
    id: "daily",
    label: "日常生活與興趣 (Daily Life)",
    words: [
      "BACKPACK", "BLANKET", "CALENDAR", "CANDLE", "CERAMIC", "CHAPTER",
      "CHECKER", "CLOSET", "COMFORT", "CONCERT", "COOKING", "CRAYON",
      "CURTAIN", "CUSHION", "CYCLING", "DANCING", "DIARY", "DRAWING",
      "EARPHONE", "ENVELOPE", "EXERCISE", "FASHION", "FESTIVAL", "FICTION",
      "FISHING", "FLOWER", "FRIENDS", "FURNITURE", "GARDEN", "GUITAR",
      "HAMMOCK", "HANDBAG", "HARMONY", "HEADSET", "HOBBY", "HOMEWORK",
      "JOURNAL", "JUGGLING", "KARAOKE", "KEYCHAIN", "KITCHEN", "KNITTING",
      "LANTERN", "LAUNDRY", "LEISURE", "LIBRARY", "LOCKER", "MAGAZINE",
      "MAILBOX", "MARATHON", "MIRROR", "MORNING", "MUSICAL", "NAPKIN",
      "NECKLACE", "NOTEBOOK", "ORIGAMI", "PAINTER", "PAPERBACK", "PERFUME",
      "PHOTO", "PIANO", "PICNIC", "PILLOW", "PLANNER", "PLAYLIST",
      "POCKET", "PODCAST", "POTTERY", "PUZZLE", "QUILTING", "READING",
      "RECIPE", "RELAX", "RIBBON", "ROUTINE", "RUNNING", "SCISSORS",
      "SCULPTOR", "SEWING", "SHELTER", "SKATING", "SKETCH", "SLIPPER",
      "SOFA", "SPEAKER", "STAMP", "STATIONERY", "STRETCH", "STUDIO",
      "SWEATER", "SWIMMING", "TEAPOT", "TENNIS", "UMBRELLA", "VIOLIN",
      "WALLET", "WEEKEND", "WORKSHOP", "WRITING"
    ]
  }
};

/**
 * 取得指定主題清理並去重後的單字清單
 * @param {string} categoryId
 * @returns {string[]}
 */
export function getCategoryWords(categoryId) {
  let raw = [];
  if (categoryId === "mix" || !WORD_BANKS[categoryId]) {
    Object.values(WORD_BANKS).forEach((bank) => {
      if (bank.id !== "mix") {
        raw.push(...bank.words);
      }
    });
  } else {
    raw = WORD_BANKS[categoryId].words;
  }

  const unique = new Set();
  for (const w of raw) {
    const cleaned = w.toUpperCase().replace(/[^A-Z]/g, "");
    if (cleaned.length >= 3) {
      unique.add(cleaned);
    }
  }
  return Array.from(unique);
}

export function getCategoriesList() {
  return Object.values(WORD_BANKS).map(({ id, label }) => ({ id, label }));
}
