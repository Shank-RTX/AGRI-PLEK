/* Marketplace query helpers kept separate from the app shell so the same
   rules power the directory, homepage search and the "shop by problem" links. */

export const emptyFilters = {
  sub: 'all',
  price: 'all',
  crop: 'all',
  livestock: 'all',
  region: 'all',
  language: 'all',
  platform: 'all',
  device: 'all',
  offline: 'all',
  farming: 'all',
  pricing: 'all'
};

export function uniqueSorted(values) {
  return [...new Set((values || []).filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

/* Phase 3 — shared discovery vocabulary. These labels are used by the finder,
   the problem desk, the recommendation page and the Explore filters so every
   surface reasons from the same listing metadata. */
export const FARM_TYPES = ['Crop farming', 'Livestock', 'Mixed farming', 'Horticulture', 'Agroforestry', 'Aquaculture'];

export const LIVESTOCK_OPTIONS = ['Cattle', 'Goats & sheep', 'Poultry', 'Pigs', 'Bees', 'Grazing & pasture', 'Mixed livestock'];

export const DEVICE_OPTIONS = ['Smartphone', 'Feature phone', 'Tablet', 'Computer', 'Sensor / field hardware'];

export const OFFLINE_FILTERS = [
  ['all', 'Any connectivity'],
  ['full', 'Works fully offline'],
  ['some', 'Some offline use'],
  ['online', 'Online only']
];

export const CONNECTIVITY_OPTIONS = [
  ['any', 'No preference', 'Show tools for any connection.'],
  ['full', 'Offline is essential', 'Rank tools that keep working without a signal first.'],
  ['some', 'Sometimes offline', 'Prefer tools with cached or partial offline use.'],
  ['online', 'Reliable internet', 'A connection is usually available.']
];

export const BUDGET_OPTIONS = [
  ['any', 'Any budget'],
  ['free', 'Free to use'],
  ['under50', 'Under $50'],
  ['under250', 'Under $250']
];

export const PROBLEM_TOPICS = [
  {
    id: 'water', label: 'Water & irrigation', emoji: '💧',
    blurb: 'Dry soil, leaking pipes, pump scheduling and water accounting.',
    keywords: ['water', 'irrigation', 'drought', 'dry soil', 'moisture', 'leak', 'pump', 'borehole', 'abstraction', 'overwatering', 'solar'],
    categories: ['Irrigation and water management']
  },
  {
    id: 'soil', label: 'Soil health', emoji: '🧪',
    blurb: 'pH, nutrients, salinity, fertiliser planning and soil testing.',
    keywords: ['soil', 'ph', 'npk', 'nutrient', 'salinity', 'fertiliser', 'compost', 'erosion', 'soil test'],
    categories: ['Soil health and testing']
  },
  {
    id: 'pests', label: 'Pests & disease', emoji: '🐛',
    blurb: 'Leaf spots, blight, scouting, thresholds and spray decisions.',
    keywords: ['pest', 'disease', 'leaf', 'blight', 'spot', 'scout', 'spray', 'weed', 'diagnosis', 'outbreak', 'crop damage'],
    categories: ['Pest and disease management']
  },
  {
    id: 'livestock', label: 'Livestock & grazing', emoji: '🐄',
    blurb: 'Animal records, health, breeding, grazing and pollinator hives.',
    keywords: ['livestock', 'cattle', 'herd', 'animal', 'breeding', 'calving', 'milk', 'grazing', 'pasture', 'poultry', 'goat', 'sheep', 'pig', 'hive', 'bee', 'pollination'],
    categories: ['Livestock management']
  },
  {
    id: 'weather', label: 'Weather & climate risk', emoji: '🌦️',
    blurb: 'Frost, hail, rain timing, spray windows and seasonal risk.',
    keywords: ['weather', 'forecast', 'frost', 'hail', 'rain', 'climate', 'flood', 'heat', 'drought risk', 'spray window'],
    categories: ['Weather and climate']
  },
  {
    id: 'finance', label: 'Money & records', emoji: '💰',
    blurb: 'Cash flow, credit, bookkeeping, input costs and compliance.',
    keywords: ['money', 'cash', 'finance', 'credit', 'payment', 'bookkeeping', 'account', 'compliance', 'spray diary', 'record keeping', 'input cost', 'input costs'],
    categories: ['Farm financial management']
  },
  {
    id: 'market', label: 'Selling & buyers', emoji: '🛒',
    blurb: 'Produce prices, verified buyers, dealers and market access.',
    keywords: ['sell', 'buyer', 'market', 'price', 'produce', 'trade', 'dealer', 'supplier', 'market prices'],
    categories: ['Agricultural marketplaces']
  },
  {
    id: 'machinery', label: 'Machinery & energy', emoji: '🚜',
    blurb: 'Tractors, harvesters, parts, fuel, solar power and downtime.',
    keywords: ['tractor', 'machine', 'harvester', 'machinery', 'parts', 'repair', 'fuel', 'downtime', 'fleet', 'mechanisation', 'load shedding', 'pump uptime', 'energy'],
    categories: ['Farm machinery and mechanisation']
  },
  {
    id: 'skills', label: 'Skills & advice', emoji: '🎓',
    blurb: 'Training, extension advice, agronomy and farm business skills.',
    keywords: ['learn', 'training', 'advice', 'extension', 'course', 'skill', 'expert', 'agronomy', 'business skills', 'advisory'],
    categories: ['Agricultural education']
  },
  {
    id: 'data', label: 'Data & integration', emoji: '📊',
    blurb: 'Farm records, dashboards, APIs, yield gaps and benchmarking.',
    keywords: ['data', 'api', 'integrate', 'integration', 'dashboard', 'analytics', 'yield', 'benchmark', 'records', 'record keeping', 'precision', 'data sharing'],
    categories: ['Agricultural data and analytics', 'Precision agriculture']
  },
  {
    id: 'planting', label: 'Planting & harvest', emoji: '🌱',
    blurb: 'Planting dates, seed rates, rotation, harvest timing and drying.',
    keywords: ['plant', 'planting', 'seed', 'harvest', 'rotation', 'season', 'timing', 'yield', 'drying', 'variety', 'planting dates'],
    categories: ['Crop management']
  }
];

const STOP_WORDS = new Set(`
a an the and or of to for in on at by as if is are was were be been being am
i we you they he she it this that these those my our your their its me us them
do does did doing have has had having can could should would will shall may might must
need needs needed want wants wanted like please help looking find show give tell
about from with into over under again more most some any all each every
keep keeps kept track tracking get gets got getting make makes made take takes took
use uses used using good best better worse problem problems issue issues thing things
really very just also still now after before when where why how what which who whom whose
there here than then once only own same such too
dont doesnt didnt isnt arent wasnt werent wont wouldnt cant cannot couldnt shouldnt
im ive ill id youre youve were weve theyre theyve
`.split(/\s+/));

/* Farmer words mapped to the vocabulary used in the listings. Values add
   search terms; the original word is still kept. This is what lets "cows",
   "yellow leaves" or "no signal" find records, crop-health and offline tools
   without sending the sentence to a server. */
const WORD_ALIASES = {
  leaves: ['leaf'], leaf: ['leaf'], yellowing: ['yellow', 'leaf', 'nutrient'], yellow: ['yellow', 'leaf', 'nutrient', 'disease'],
  spots: ['spot', 'leaf', 'disease'], spot: ['spot', 'leaf', 'disease'], blotches: ['spot', 'disease'],
  blight: ['disease', 'leaf'], mildew: ['disease', 'leaf'], rust: ['disease', 'leaf'], rot: ['disease'], rotting: ['disease'],
  wilt: ['disease', 'water'], wilting: ['disease', 'water'], curled: ['disease', 'pest'], holes: ['pest', 'crop damage'],
  bugs: ['pest'], bug: ['pest'], insects: ['pest'], insect: ['pest'], worms: ['pest'], worm: ['pest'],
  caterpillars: ['pest'], caterpillar: ['pest'], aphids: ['pest'], aphid: ['pest'], locusts: ['pest'], locust: ['pest'],
  weeds: ['weed', 'spray'], weed: ['weed', 'spray'], herbicide: ['spray', 'weed'],
  birds: ['pest', 'crop damage'], bird: ['pest', 'crop damage'], quelea: ['pest', 'crop damage'],
  disease: ['disease'], diseases: ['disease'], sick: ['disease', 'health'], sickness: ['disease', 'health'],
  infected: ['disease'], ill: ['disease', 'health'], illness: ['disease', 'health'], dying: ['disease', 'health'],
  water: ['water', 'irrigation', 'moisture'], irrigation: ['irrigation', 'water'], irrigate: ['irrigation', 'water'],
  dry: ['dry', 'drought', 'moisture'], drought: ['drought', 'water', 'weather'], thirsty: ['dry', 'water'],
  pump: ['pump', 'water'], pumps: ['pump', 'water'], borehole: ['borehole', 'pump', 'water'], boreholes: ['borehole', 'pump', 'water'],
  pipe: ['pipe', 'leak', 'water'], pipes: ['pipe', 'leak', 'water'], leak: ['leak', 'water'], leaking: ['leak', 'water'], burst: ['leak', 'water'],
  waterlogged: ['water', 'drainage'], flooded: ['flood', 'water'], flooding: ['flood', 'water'],
  soil: ['soil'], salty: ['salinity', 'soil'], salinity: ['salinity', 'soil'], acidic: ['ph', 'soil'], acid: ['ph', 'soil'],
  fertiliser: ['fertiliser', 'nutrient', 'soil'], fertilizer: ['fertiliser', 'nutrient', 'soil'], manure: ['fertiliser', 'nutrient', 'soil'],
  compost: ['compost', 'soil'], nutrients: ['nutrient', 'soil'], nutrient: ['nutrient', 'soil'],
  erosion: ['erosion', 'soil'], sandy: ['soil'], clay: ['soil'],
  maize: ['maize'], corn: ['maize'], wheat: ['wheat'], rice: ['rice'], coffee: ['coffee'], cotton: ['cotton'],
  tomatoes: ['vegetables'], tomato: ['vegetables'], potatoes: ['vegetables'], potato: ['vegetables'],
  vegetables: ['vegetables'], veg: ['vegetables'], orchards: ['orchards'], orchard: ['orchards'], fruit: ['orchards'],
  beans: ['soybean', 'vegetables'], soybean: ['soybean'], soybeans: ['soybean'], sorghum: ['cereal'], millet: ['cereal'],
  cows: ['cattle', 'herd', 'livestock'], cow: ['cattle', 'herd', 'livestock'], cattle: ['cattle', 'herd', 'livestock'],
  goats: ['goats & sheep', 'grazing', 'livestock'], goat: ['goats & sheep', 'grazing', 'livestock'],
  sheep: ['goats & sheep', 'grazing', 'livestock'], chickens: ['poultry', 'livestock'], chicken: ['poultry', 'livestock'],
  hens: ['poultry', 'livestock'], poultry: ['poultry', 'livestock'], layers: ['poultry'], broilers: ['poultry'],
  pigs: ['pigs', 'livestock'], pig: ['pigs', 'livestock'], bees: ['bees', 'pollination'], bee: ['bees', 'pollination'],
  hives: ['bees', 'pollination'], hive: ['bees', 'pollination'], apiary: ['bees', 'pollination'], pollination: ['pollination', 'bees'],
  herd: ['herd', 'cattle', 'livestock'], livestock: ['livestock'], grazing: ['grazing', 'pasture', 'paddock'],
  graze: ['grazing', 'pasture', 'paddock'], pasture: ['pasture', 'grazing'], grass: ['pasture', 'grazing'],
  fence: ['grazing', 'pasture', 'livestock'], fencing: ['grazing', 'pasture', 'livestock'],
  milk: ['milk', 'dairy', 'livestock health'], milking: ['milk', 'dairy', 'livestock health'], dairy: ['dairy', 'milk'],
  calving: ['breeding', 'animal records'], breeding: ['breeding', 'animal records'], vet: ['health', 'treatment', 'animal records'],
  diarrhoea: ['health', 'treatment', 'animal records'], diarrhea: ['health', 'treatment', 'animal records'],
  eggs: ['poultry', 'livestock health'], egg: ['poultry', 'livestock health'], laying: ['poultry', 'livestock health'],
  /* South African language farm words commonly mixed into English queries. */
  mielies: ['maize'], mielie: ['maize'], iefa: ['wheat'], ummbila: ['maize'], mabele: ['cereal'],
  beeste: ['cattle', 'herd', 'livestock'], inkomo: ['cattle', 'herd', 'livestock'], izinkomo: ['cattle', 'herd', 'livestock'],
  dikwena: ['goats & sheep', 'livestock'], izimvu: ['goats & sheep', 'livestock'], skape: ['goats & sheep', 'livestock'],
  kuku: ['poultry', 'livestock'], izinkukhu: ['poultry', 'livestock'], huku: ['poultry', 'livestock'],
  amanzi: ['water', 'irrigation'], watertekort: ['drought', 'water'], isomiso: ['drought', 'water'],
  umhlabathi: ['soil'], grond: ['soil'], umanyolo: ['fertiliser', 'nutrient', 'soil'],
  isilwane: ['disease', 'health'], ukugula: ['disease', 'health'], siekte: ['disease', 'health'],
  isivuno: ['harvest'], oes: ['harvest'], ukutshala: ['plant', 'planting'], plant: ['plant', 'planting'],
  imali: ['money', 'finance'], geld: ['money', 'finance'], imakethe: ['market', 'buyer'], mark: ['market', 'buyer'],
  imvula: ['rain', 'weather'], reen: ['rain', 'weather'], isithwathwa: ['frost', 'weather'], ryp: ['frost', 'weather'],
  lame: ['health', 'treatment'], lameness: ['health', 'treatment'], cough: ['health', 'treatment'], fever: ['health', 'treatment'],
  vaccination: ['health', 'treatment', 'animal records'], tick: ['health', 'treatment'], mastitis: ['health', 'treatment'],
  rain: ['rain', 'weather', 'forecast'], rainfall: ['rain', 'weather'], rainy: ['rain', 'weather'],
  frost: ['frost', 'weather'], hail: ['hail', 'weather'], storm: ['weather'], storms: ['weather'],
  heat: ['heat', 'weather'], wind: ['weather'], windy: ['weather'], forecast: ['forecast', 'weather'],
  weather: ['weather', 'forecast'],
  money: ['finance', 'cash', 'credit'], cash: ['cash', 'finance', 'payment'], loan: ['credit', 'finance', 'input finance'],
  loans: ['credit', 'finance', 'input finance'], credit: ['credit', 'finance'], afford: ['finance', 'credit'],
  wages: ['labour', 'bookkeeping', 'payment', 'compliance'], wage: ['labour', 'bookkeeping', 'payment'],
  workers: ['labour'], worker: ['labour'], labour: ['labour'], labor: ['labour'], staff: ['labour'],
  pay: ['payment', 'bookkeeping'], payment: ['payment', 'finance'], payments: ['payment', 'finance'],
  records: ['record', 'bookkeeping', 'compliance', 'data'], record: ['record', 'bookkeeping', 'compliance'],
  bookkeeping: ['bookkeeping', 'accounts'], accounts: ['accounts', 'bookkeeping', 'compliance'],
  paperwork: ['paper records', 'compliance', 'bookkeeping'], compliance: ['compliance', 'record'],
  tax: ['compliance', 'bookkeeping'], profit: ['profitability', 'finance'], profitable: ['profitability', 'finance'],
  costs: ['input costs', 'finance'], cost: ['input costs', 'finance'], expenses: ['input costs', 'finance'],
  cheap: ['finance'], budget: ['finance'],
  sell: ['sell', 'market', 'buyer'], selling: ['sell', 'market', 'buyer'], sold: ['sell', 'market'],
  buyer: ['buyer', 'market'], buyers: ['buyer', 'market'], customer: ['buyer', 'market', 'sell'], customers: ['buyer', 'market', 'sell'], market: ['market', 'price', 'buyer'],
  price: ['price', 'market'], prices: ['price', 'market'], trader: ['buyer', 'market'], dealer: ['dealer', 'market'],
  produce: ['produce', 'sell', 'market'], harvest: ['harvest'], harvesting: ['harvest'],
  tractor: ['tractor', 'machinery', 'mechanisation'], tractors: ['tractor', 'machinery', 'mechanisation'],
  plough: ['machinery', 'mechanisation'], plow: ['machinery', 'mechanisation'], harvester: ['harvester', 'machinery'],
  combine: ['harvester', 'machinery'], tiller: ['machinery'], broken: ['repair', 'downtime'], broke: ['repair', 'downtime'],
  repair: ['repair', 'maintenance', 'parts'], repairs: ['repair', 'maintenance', 'parts'], fix: ['repair', 'maintenance'],
  spare: ['spare parts', 'parts'], spares: ['spare parts', 'parts'], part: ['parts'], parts: ['parts'],
  mechanic: ['repair', 'maintenance'], downtime: ['downtime', 'maintenance'], fuel: ['fuel', 'diesel'],
  diesel: ['fuel', 'diesel'], petrol: ['fuel'], theft: ['security', 'fuel'],
  solar: ['solar', 'energy', 'power'], panel: ['solar', 'power'], panels: ['solar', 'power'],
  battery: ['battery', 'power'], electricity: ['energy', 'power'], power: ['power', 'energy'],
  generator: ['generator', 'power'], shedding: ['load shedding', 'energy', 'power'], load: ['load shedding', 'energy'],
  data: ['data'], api: ['api', 'integration'], integrate: ['integration', 'api'], integration: ['integration', 'api'],
  dashboard: ['dashboard', 'analytics'], analytics: ['analytics', 'data'], report: ['record', 'compliance', 'data'],
  reports: ['record', 'compliance', 'data'], benchmark: ['benchmark', 'yield'], benchmarking: ['benchmark', 'yield'],
  yield: ['yield', 'yield gaps'], yields: ['yield', 'yield gaps'],
  learn: ['training', 'course', 'skills'], training: ['training', 'course', 'skills'], course: ['course', 'training'],
  courses: ['course', 'training'], advice: ['advice', 'extension', 'advisory'], expert: ['extension', 'advisory'],
  extension: ['extension', 'advisory'], agronomy: ['agronomy', 'training'], guide: ['advice', 'extension'],
  plant: ['planting', 'seed'], planting: ['planting', 'seed'], sow: ['planting', 'seed'], sowing: ['planting', 'seed'],
  seed: ['seed'], seeds: ['seed'], seedling: ['seedling', 'seed'], seedlings: ['seedling', 'seed'],
  rotation: ['rotation', 'planting'], season: ['season', 'planting'], timing: ['timing', 'planting'],
  storage: ['storage', 'drying', 'harvest'], store: ['storage', 'drying', 'harvest'], stored: ['storage', 'drying'], storing: ['storage', 'drying'], silo: ['storage', 'drying'], silos: ['storage', 'drying'], drying: ['drying', 'harvest'],
  internet: ['offline', 'connection'], network: ['offline', 'connection'], signal: ['offline', 'connection'],
  offline: ['offline'], sms: ['sms']
};

/* Each concept bundles the words a farmer might use with the language the
   listings actually store. A concept only scores when one of its trigger
   words appears, so a sentence never matches every tool in the catalogue. */
const PROBLEM_CONCEPTS = [
  {
    id: 'crop', label: 'crop health and disease', short: 'crop health',
    reason: 'Addresses crop health and disease', topics: ['pests'], categories: ['Pest and disease management'],
    words: ['pest', 'disease', 'leaf', 'spot', 'yellow', 'blight', 'mildew', 'rust', 'rot', 'wilt', 'weed', 'spray', 'scout', 'crop damage', 'crop health', 'diagnosis', 'insect', 'outbreak', 'health', 'treatment', 'quelea'],
    terms: ['pest', 'disease', 'leaf', 'spot', 'yellow', 'blight', 'mildew', 'rust', 'rot', 'wilt', 'weed', 'spray', 'scout', 'crop damage', 'crop health', 'diagnosis', 'outbreak', 'crop protection']
  },
  {
    id: 'water', label: 'water and irrigation', short: 'water',
    reason: 'Addresses water and irrigation', topics: ['water'], categories: ['Irrigation and water management'],
    words: ['water', 'irrigation', 'pump', 'borehole', 'pipe', 'leak', 'dry', 'drought', 'moisture', 'overwatering', 'waterlogged', 'flood', 'drainage', 'well'],
    terms: ['water', 'irrigation', 'pump', 'borehole', 'pipe', 'leak', 'drought', 'moisture', 'overwatering', 'water use', 'water accounting', 'water waste', 'pump scheduling', 'pump uptime']
  },
  {
    id: 'soil', label: 'soil and nutrients', short: 'soil',
    reason: 'Addresses soil and nutrients', topics: ['soil'], categories: ['Soil health and testing'],
    words: ['soil', 'ph', 'salinity', 'nutrient', 'fertiliser', 'compost', 'erosion', 'sandy', 'clay'],
    terms: ['soil', 'ph', 'salinity', 'nutrient', 'fertiliser', 'compost', 'erosion', 'npk', 'soil test', 'nutrient planning', 'fertiliser waste']
  },
  {
    id: 'livestock', label: 'livestock and grazing', short: 'livestock',
    reason: 'Addresses livestock and grazing', topics: ['livestock'], categories: ['Livestock management'],
    words: ['livestock', 'cattle', 'herd', 'goats & sheep', 'poultry', 'pigs', 'bees', 'grazing', 'pasture', 'paddock', 'milk', 'dairy', 'breeding', 'animal records', 'pollination', 'vet'],
    terms: ['livestock', 'cattle', 'herd', 'goats & sheep', 'poultry', 'pigs', 'bees', 'grazing', 'pasture', 'milk', 'dairy', 'breeding', 'animal records', 'health', 'treatment', 'pollination', 'hive', 'paddock', 'livestock health']
  },
  {
    id: 'weather', label: 'weather and climate risk', short: 'weather',
    reason: 'Addresses weather and climate risk', topics: ['weather'], categories: ['Weather and climate'],
    words: ['weather', 'forecast', 'rain', 'frost', 'hail', 'storm', 'heat', 'wind', 'drought', 'flood', 'climate'],
    terms: ['weather', 'forecast', 'rain', 'frost', 'hail', 'storm', 'heat', 'wind', 'drought', 'flood', 'climate', 'spray window', 'spray windows', 'rain timing']
  },
  {
    id: 'finance', label: 'farm money and records', short: 'finance',
    reason: 'Handles farm money and records', topics: ['finance'], categories: ['Farm financial management'],
    words: ['finance', 'cash', 'credit', 'payment', 'bookkeeping', 'accounts', 'compliance', 'labour', 'cost', 'input costs', 'profit', 'tax', 'loan', 'money', 'afford'],
    terms: ['finance', 'cash', 'credit', 'payment', 'bookkeeping', 'accounts', 'compliance', 'input costs', 'profitability', 'farm accounts', 'paper records', 'cash flow', 'buyer payments']
  },
  {
    id: 'market', label: 'selling and buyers', short: 'market access',
    reason: 'Helps with selling and buyers', topics: ['market'], categories: ['Agricultural marketplaces'],
    words: ['sell', 'buyer', 'market', 'price', 'produce', 'trader', 'dealer', 'customer', 'customers'],
    terms: ['sell', 'buyer', 'market', 'price', 'produce', 'trader', 'dealer', 'price discovery', 'market prices', 'buyer access', 'sell produce']
  },
  {
    id: 'machinery', label: 'machinery and repairs', short: 'machinery',
    reason: 'Covers machinery and repairs', topics: ['machinery'], categories: ['Farm machinery and mechanisation'],
    words: ['tractor', 'machinery', 'mechanisation', 'harvester', 'repair', 'maintenance', 'parts', 'spare parts', 'downtime', 'mechanic', 'fuel', 'diesel'],
    terms: ['tractor', 'machinery', 'mechanisation', 'harvester', 'repair', 'maintenance', 'parts', 'spare parts', 'downtime', 'fuel', 'fleet', 'machine hire', 'machinery repair']
  },
  {
    id: 'energy', label: 'power and energy', short: 'energy',
    reason: 'Covers power and energy', topics: ['machinery'],
    words: ['solar', 'energy', 'power', 'electricity', 'battery', 'generator', 'load shedding'],
    terms: ['solar', 'energy', 'power', 'electricity', 'battery', 'generator', 'load shedding', 'pump uptime', 'energy costs']
  },
  {
    id: 'skills', label: 'training and advice', short: 'skills',
    reason: 'Offers training and advice', topics: ['skills'], categories: ['Agricultural education'],
    words: ['training', 'course', 'skills', 'advice', 'extension', 'advisory', 'agronomy', 'learn'],
    terms: ['training', 'course', 'skills', 'advice', 'extension', 'advisory', 'agronomy', 'skills gap', 'business skills', 'agronomy training']
  },
  {
    id: 'data', label: 'farm data and records', short: 'data',
    reason: 'Covers farm data and records', topics: ['data'], categories: ['Agricultural data and analytics', 'Precision agriculture'],
    words: ['data', 'analytics', 'dashboard', 'integration', 'api', 'benchmark', 'yield gaps', 'record', 'records'],
    terms: ['data', 'analytics', 'dashboard', 'integration', 'api', 'benchmark', 'yield gaps', 'record', 'records', 'data sharing', 'farm records sync']
  },
  {
    id: 'planting', label: 'planting and harvest', short: 'planting',
    reason: 'Covers planting and harvest', topics: ['planting'], categories: ['Crop management'],
    words: ['planting', 'seed', 'seedling', 'rotation', 'season', 'timing', 'drying', 'storage', 'plant', 'sow'],
    terms: ['planting', 'seed', 'seedling', 'rotation', 'season', 'timing', 'harvest', 'drying', 'storage', 'planting dates', 'seed rate', 'harvest timing']
  }
];

export function searchBlob(p) {
  return [
    p.name, p.cat, p.sub, p.seller, p.desc,
    ...(p.highlights || []), ...(p.problems || []), ...(p.crops || []),
    ...(p.regions || []), ...(p.languages || []), ...(p.platforms || []),
    p.pricingModel
  ].join(' ').toLowerCase();
}

export function matchesSearch(p, term) {
  const clean = String(term || '').trim().toLowerCase();
  if (!clean) return true;
  const blob = searchBlob(p);
  return clean.split(/\s+/).every((word) => blob.includes(word));
}

export function matchesPrice(p, bucket) {
  if (!bucket || bucket === 'all') return true;
  const price = Number(p.price) || 0;
  if (bucket === 'free') return price === 0 || p.pricingModel === 'Free';
  if (bucket === 'under50') return price < 50;
  if (bucket === '50to250') return price >= 50 && price <= 250;
  if (bucket === 'over250') return price > 250;
  return true;
}

export function matchesValue(list, value, universal) {
  if (!value || value === 'all') return true;
  if (universal && (list || []).includes(universal)) return true;
  return (list || []).includes(value);
}

/* Platform strings are real listing data. Translate them into the device
   classes a farmer recognises, so the compatibility filter is useful on a
   phone without asking the buyer to understand "Web" or "API". */
export function devicesFor(p) {
  if (Array.isArray(p.devices) && p.devices.length) return p.devices;
  const found = new Set();
  (p.platforms || []).forEach((platform) => {
    const value = String(platform || '').toLowerCase();
    if (value === 'sms') found.add('Feature phone');
    if (value === 'ios' || value === 'android') found.add('Smartphone');
    if (value === 'tablet' || value === 'ipad') found.add('Tablet');
    if (value === 'web' || value === 'windows' || value === 'api') found.add('Computer');
    if (value === 'hardware') found.add('Sensor / field hardware');
  });
  return [...found];
}

export function offlineLevelFor(p) {
  if (p.offlineLevel && ['full', 'partial', 'none'].includes(p.offlineLevel)) return p.offlineLevel;
  const value = String(p.offline || '').toLowerCase();
  if (!value || /not specified|none|online only|internet required/.test(value)) return 'none';
  if (/full|works offline|fully offline|on-device|stored offline|offline field|readings stored|register offline|downloadable|lessons download|diary offline|scouting works offline/.test(value)) return 'full';
  return 'partial';
}

export function matchesOffline(p, bucket) {
  if (!bucket || bucket === 'all') return true;
  const level = offlineLevelFor(p);
  if (bucket === 'full') return level === 'full';
  if (bucket === 'some') return level === 'full' || level === 'partial';
  if (bucket === 'online') return level === 'none';
  return true;
}

export function filterProducts(products, { activeCat = 'All', searchTerm = '', filters = emptyFilters } = {}) {
  const f = { ...emptyFilters, ...(filters || {}) };
  return (products || []).filter((p) => {
    const catMatch = activeCat === 'All' || p.cat === activeCat;
    const subMatch = f.sub === 'all' || p.sub === f.sub;
    return catMatch
      && subMatch
      && matchesSearch(p, searchTerm)
      && matchesPrice(p, f.price)
      && matchesValue(p.crops, f.crop, 'Any crop')
      && matchesValue(p.livestock, f.livestock)
      && matchesValue(p.regions, f.region, 'Global')
      && matchesValue(p.languages, f.language)
      && matchesValue(p.platforms, f.platform)
      && matchesValue(p.farming, f.farming)
      && (f.device === 'all' || devicesFor(p).includes(f.device))
      && matchesOffline(p, f.offline)
      && (f.pricing === 'all' || p.pricingModel === f.pricing);
  });
}

export function sortProducts(list, sort) {
  const next = [...list];
  if (sort === 'low') return next.sort((a, b) => a.price - b.price);
  if (sort === 'high') return next.sort((a, b) => b.price - a.price);
  if (sort === 'rating') return next.sort((a, b) => b.rating - a.rating);
  if (sort === 'new') return next.sort((a, b) => new Date(b.addedAt || 0) - new Date(a.addedAt || 0));
  if (sort === 'name') return next.sort((a, b) => a.name.localeCompare(b.name));
  return next;
}

export function popularityScore(p, stats = {}) {
  const s = stats[p.id] || {};
  return (s.orders || 0) * 8
    + (s.carts || 0) * 3
    + (s.saves || 0) * 1.5
    + (s.views || 0) * 0.15
    + (Number(p.rating) || 0) * 4;
}

export function popularProducts(products, stats, limit) {
  return [...products].sort((a, b) => popularityScore(b, stats) - popularityScore(a, stats)).slice(0, limit);
}

export function recentProducts(products, limit) {
  return [...products].sort((a, b) => new Date(b.addedAt || 0) - new Date(a.addedAt || 0)).slice(0, limit);
}

export function filterOptions(products, categories, activeCat) {
  const inCategory = activeCat === 'All' ? products : products.filter((p) => p.cat === activeCat);
  return {
    crops: uniqueSorted(products.flatMap((p) => p.crops || [])),
    livestock: uniqueSorted(products.flatMap((p) => p.livestock || [])),
    regions: uniqueSorted(products.flatMap((p) => p.regions || [])),
    languages: uniqueSorted(products.flatMap((p) => p.languages || [])),
    platforms: uniqueSorted(products.flatMap((p) => p.platforms || [])),
    devices: uniqueSorted(products.flatMap((p) => devicesFor(p))),
    farming: uniqueSorted(products.flatMap((p) => p.farming || [])),
    pricing: uniqueSorted(products.map((p) => p.pricingModel)),
    subcategories: uniqueSorted(inCategory.map((p) => p.sub))
  };
}

export function activeFilterCount(filters, activeCat) {
  return Object.values(filters || {}).filter((value) => value && value !== 'all').length
    + (activeCat && activeCat !== 'All' ? 1 : 0);
}

export function categoryCounts(products, categories) {
  return (categories || []).map((c) => {
    const inCategory = products.filter((p) => p.cat === c.name);
    const present = uniqueSorted(inCategory.map((p) => p.sub).filter(Boolean));
    const declared = (c.subcategories || []).filter((sub) => present.includes(sub));
    const extras = present.filter((sub) => !declared.includes(sub));
    return {
      ...c,
      count: inCategory.length,
      subcategories: [...declared, ...extras]
    };
  });
}

/* Small labels used by the directory and homepage. */
export const PRICE_FILTERS = [
  ['all', 'Any price'],
  ['free', 'Free'],
  ['under50', 'Under $50'],
  ['50to250', '$50 – $250'],
  ['over250', 'Over $250']
];

export const POPULARITY_LABEL = 'Ranked by views, saves, carts and completed orders';

/* ------------------------------------------------------------------
   Phase 3 — metadata-driven discovery, matching and comparison helpers
   ------------------------------------------------------------------ */

function tokenize(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/['\u2019]/g, '')
    .replace(/[^a-z0-9&\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

function uniqueInOrder(values) {
  return [...new Set((values || []).filter(Boolean))];
}

function expandQuery(value) {
  const expanded = new Set();
  tokenize(value).forEach((word) => {
    expanded.add(word);
    (WORD_ALIASES[word] || []).forEach((alias) => expanded.add(alias));
  });
  return [...expanded];
}

export function topicById(id) {
  return PROBLEM_TOPICS.find((topic) => topic.id === id) || null;
}

export function topicsForQuery(query) {
  const clean = String(query || '').toLowerCase();
  if (!clean) return [];
  return PROBLEM_TOPICS.filter((topic) => topic.keywords.some((keyword) => containsTerm(clean, keyword)));
}

export function topicScore(p, topicIdOrObject) {
  const topic = typeof topicIdOrObject === 'string' ? topicById(topicIdOrObject) : topicIdOrObject;
  if (!topic) return { score: 0, hits: [] };
  const hits = [];
  let score = 0;
  if ((p.problemTopics || []).includes(topic.id)) {
    score += 10;
    hits.push(topic.label);
  }
  const problemText = (p.problems || []).join(' ').toLowerCase();
  const desc = String(p.desc || '').toLowerCase();
  topic.keywords.forEach((keyword) => {
    const key = keyword.toLowerCase();
    if (problemText.includes(key)) {
      score += 5;
      hits.push(keyword);
    } else if (desc.includes(key)) {
      score += 2;
      hits.push(keyword);
    }
  });
  if ((topic.categories || []).includes(p.cat)) score += 5;
  return { score, hits: uniqueInOrder(hits).slice(0, 4) };
}

/* Free-text problem search. It expands ordinary farmer words ("yellowing",
   "cows", "money") into the language of the listings and scores only real
   problem tags, descriptions, crops and categories. */
export function analyzeProblemQuery(query) {
  const text = String(query || '').toLowerCase().replace(/['\u2019]/g, '');
  const tokens = expandQuery(text);
  const tokenSet = new Set(tokens);
  const concepts = PROBLEM_CONCEPTS.filter((concept) =>
    concept.words.some((word) => tokenSet.has(word))
  );
  const topics = new Set();
  concepts.forEach((concept) => (concept.topics || []).forEach((id) => topics.add(id)));
  topicsForQuery(text).forEach((entry) => topics.add(entry.id));
  const wantsOffline = /no internet|without internet|offline|no signal|no network|poor (network|connection)|weak (network|connection)|data (cost|costs)|airtime|\bsms\b/.test(text);
  const wantsBudget = /cannot afford|cant afford|no money|cheap|low[- ]cost|budget|loan|credit|free/.test(text);
  const wantsAdvice = /learn|training|course|advice|expert|extension|teach|guide/.test(text);
  return { text, tokens, tokenSet, concepts, topics, wantsOffline, wantsBudget, wantsAdvice };
}

/* Human labels shown under the search box so the farmer can see what the
   desk understood before reading the results. */
export function problemInsights(query) {
  const analysis = analyzeProblemQuery(query);
  const labels = analysis.concepts.map((concept) => concept.short);
  if (analysis.wantsOffline) labels.push('offline first');
  if (analysis.wantsBudget) labels.push('low budget');
  if (analysis.wantsAdvice) labels.push('training or advice');
  return uniqueInOrder(labels).slice(0, 5);
}

function productFields(p) {
  return {
    topics: p.problemTopics || [],
    problems: (p.problems || []).join(' ').toLowerCase(),
    crops: (p.crops || []).join(' ').toLowerCase(),
    livestock: (p.livestock || []).join(' ').toLowerCase(),
    name: String(p.name || '').toLowerCase(),
    cat: [p.cat, p.sub, p.seller].filter(Boolean).join(' ').toLowerCase(),
    desc: [p.desc, ...(p.highlights || [])].filter(Boolean).join(' ').toLowerCase()
  };
}

function catalogueFrequency(products) {
  const df = new Map();
  (products || []).forEach((p) => {
    const words = new Set(tokenize(searchBlob(p)));
    words.forEach((word) => df.set(word, (df.get(word) || 0) + 1));
  });
  return df;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/* Short terms such as "ph" or "heat" must match whole words, or "elephant"
   would look like soil pH and "wheat" would look like heat stress. */
function containsTerm(text, term) {
  const value = String(term || '').toLowerCase();
  if (!value) return false;
  if (/^[a-z0-9&]+$/.test(value)) {
    return new RegExp('(^|[^a-z0-9])' + escapeRegExp(value) + '($|[^a-z0-9])').test(text);
  }
  return text.includes(value);
}

function conceptMatch(fields, concept, queryTerms) {
  let score = 0;
  const hits = [];
  const topicHit = (concept.topics || []).some((id) => fields.topics.includes(id));
  concept.terms.forEach((term) => {
    const key = term.toLowerCase();
    if (!queryTerms.has(key)) return;
    if (containsTerm(fields.problems, key)) {
      score += 8;
      hits.push(key);
    } else if (containsTerm(fields.crops, key) || containsTerm(fields.livestock, key)) {
      score += 6;
      hits.push(key);
    } else if (containsTerm(fields.name, key) || containsTerm(fields.cat, key)) {
      score += 5;
      hits.push(key);
    } else if (containsTerm(fields.desc, key)) {
      score += 2;
      hits.push(key);
    }
  });
  if (topicHit) score += hits.length ? 9 : 4;
  return { score: Math.min(30, score), hits: uniqueInOrder(hits) };
}

/* Rare words count for more than words that appear on many listings. That
   stops "farm", "keep" or "track" from deciding the result order. */
function tokenMatch(fields, token, df, total) {
  let weight = 0;
  if (containsTerm(fields.problems, token)) weight = 5;
  else if (containsTerm(fields.crops, token) || containsTerm(fields.livestock, token)) weight = 4;
  else if (containsTerm(fields.name, token) || containsTerm(fields.cat, token)) weight = 3;
  else if (containsTerm(fields.desc, token)) weight = 1.2;
  if (!weight) return 0;
  const frequency = df.get(token) || 0;
  const idf = Math.log((total + 1) / (frequency + 1)) + 1;
  return weight * Math.min(2.6, idf);
}

function evidenceFor(p, analysis, df, total) {
  const fields = productFields(p);
  const reasons = [];
  const cautions = [];
  const matchedCrops = [];
  const matchedAnimals = [];
  const genericAnimals = [];
  let relevance = 0;

  analysis.concepts.forEach((concept) => {
    const result = conceptMatch(fields, concept, analysis.tokenSet);
    if (!result.score) return;
    relevance += result.score;
    if ((concept.categories || []).includes(p.cat)) relevance += 8;
    if (result.score >= 6) reasons.push(concept.reason);
    result.hits.forEach((hit) => {
      if (containsTerm(fields.crops, hit) && !/^(mixed farm|livestock|any crop)$/.test(hit)) matchedCrops.push(hit);
      if (containsTerm(fields.livestock, hit)) {
        if (/^(livestock|mixed livestock)$/.test(hit)) genericAnimals.push(hit);
        else matchedAnimals.push(hit);
      }
    });
  });

  const conceptTopics = new Set(analysis.concepts.flatMap((concept) => concept.topics || []));
  analysis.topics.forEach((id) => {
    if (conceptTopics.has(id)) return;
    const result = topicScore(p, id);
    if (!result.score) return;
    relevance += Math.min(12, result.score);
    const entry = topicById(id);
    if (entry) reasons.push(entry.label);
  });

  analysis.tokens.forEach((token) => {
    relevance += tokenMatch(fields, token, df, total);
  });

  const animalLabels = ['cattle', 'goats & sheep', 'poultry', 'pigs', 'bees'];
  const askedAnimals = animalLabels.filter((animal) => analysis.tokenSet.has(animal));
  let animalMismatch = false;
  if (askedAnimals.length && fields.livestock) {
    const animalFit = askedAnimals.some((animal) => containsTerm(fields.livestock, animal));
    if (animalFit) {
      relevance += 8;
    } else {
      animalMismatch = true;
      relevance -= 10;
      cautions.push('Not listed for ' + askedAnimals.join(' / ').toLowerCase());
    }
  }

  if (matchedCrops.length) reasons.push('Used for ' + uniqueInOrder(matchedCrops)[0]);
  if (matchedAnimals.length) reasons.push('Built for ' + uniqueInOrder(matchedAnimals)[0].toLowerCase());
  else if (genericAnimals.length && !animalMismatch) reasons.push('Built for livestock');

  if (analysis.wantsOffline) {
    const level = offlineLevelFor(p);
    if (level === 'full') {
      relevance += 16;
      reasons.push('Works fully offline');
    } else if (level === 'partial') {
      relevance += 2;
      cautions.push('Some features need a connection');
    } else {
      relevance -= 22;
      cautions.push('Needs an internet connection');
    }
  }

  if (analysis.wantsBudget) {
    const price = Number(p.price) || 0;
    if (price === 0 || p.pricingModel === 'Free' || p.pricingModel === 'Freemium') {
      relevance += 8;
      reasons.push('Free to start');
    } else if (price <= 50) {
      relevance += 4;
      reasons.push('Low-cost option');
    } else if (price > 250) {
      relevance -= 6;
      cautions.push('Costs more than the low-cost options');
    }
  }

  if (analysis.wantsAdvice && p.cat === 'Agricultural education') {
    relevance += 8;
    reasons.push('Includes practical advice or training');
  }

  if (!reasons.length) {
    const topic = topicById([...analysis.topics][0]);
    reasons.push(topic ? topic.label : 'Listed in ' + (p.cat || 'the directory'));
  }

  return {
    relevance,
    reasons: uniqueInOrder(reasons).slice(0, 4),
    cautions: uniqueInOrder(cautions).slice(0, 3)
  };
}

/* Free-text problem search. It expands ordinary farmer words ("yellowing",
   "cows", "no internet") into the language of the listings, weights the
   fields that matter and scores only real problem tags, crops, livestock,
   categories and descriptions. No sentence leaves the device. */
export function problemResults(products, { query = '', topic = 'all', stats = {} } = {}) {
  const clean = String(query || '').trim();
  const explicitTopic = topic && topic !== 'all' ? topic : null;
  if (!clean && !explicitTopic) return [];

  const analysis = analyzeProblemQuery(clean);
  if (!analysis.tokens.length && !analysis.concepts.length && !explicitTopic) return [];

  const list = products || [];
  const df = catalogueFrequency(list);
  const total = Math.max(1, list.length);

  return list
    .map((p) => {
      const evidence = evidenceFor(p, analysis, df, total);
      let relevance = evidence.relevance;
      const reasons = [...evidence.reasons];
      const cautions = [...evidence.cautions];

      if (explicitTopic) {
        const result = topicScore(p, explicitTopic);
        if (result.score) {
          relevance += result.score;
          const entry = topicById(explicitTopic);
          if (entry) reasons.unshift(entry.label);
        }
      }

      if (relevance < 8) return null;
      const score = relevance
        + (Number(p.rating) || 0) * 0.6
        + Math.min(3, popularityScore(p, stats) / 400);
      return {
        product: p,
        score: Math.round(score * 10) / 10,
        relevance: Math.round(relevance * 10) / 10,
        fit: Math.max(45, Math.min(99, Math.round(45 + relevance * 0.4))),
        reasons: uniqueInOrder(reasons).slice(0, 4),
        cautions: uniqueInOrder(cautions).slice(0, 3)
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.relevance - a.relevance || b.score - a.score);
}

function priceFits(p, budget) {
  if (!budget || budget === 'any') return true;
  const price = Number(p.price) || 0;
  const model = p.pricingModel;
  const freeTier = price === 0 || model === 'Free' || model === 'Freemium';
  if (budget === 'free') return freeTier;
  if (budget === 'under50') return price < 50 || freeTier;
  if (budget === 'under250') return price <= 250 || freeTier;
  return true;
}

function splitTextList(value) {
  return String(value || '')
    .replace(/\([^)]*\)/g, ' ')
    .split(/[,;/]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function regionForLocation(value) {
  const text = String(value || '').toLowerCase();
  if (!text) return '';
  if (/(south africa|kenya|nigeria|ghana|rwanda|uganda|tanzania|zambia|ethiopia|malawi|zimbabwe|africa|free state|nairobi|kampala|lagos|accra|kigali|nakuru|dar es salaam|addis ababa|kumasi|lusaka)/.test(text)) return 'Africa';
  if (/(europe|france|spain|germany|netherlands|italy|portugal|united kingdom|\buk\b|ireland)/.test(text)) return 'Europe';
  if (/(united states|\busa\b|canada|mexico|north america|des moines|chicago)/.test(text)) return 'North America';
  if (/(brazil|argentina|south america|rosario|porto alegre)/.test(text)) return 'South America';
  if (/(india|asia|bengaluru|china|pakistan|bangladesh|vietnam)/.test(text)) return 'Asia';
  return '';
}

export function cropsFromText(text, products = []) {
  const options = uniqueSorted((products || []).flatMap((p) => p.crops || []))
    .filter((crop) => !/^any crop$/i.test(crop) && !/^mixed farm$/i.test(crop) && !/^livestock$/i.test(crop));
  return uniqueSorted(splitTextList(text).map((part) => {
    const lower = part.toLowerCase().replace(/s$/, '');
    return options.find((option) => {
      const value = option.toLowerCase();
      return value === part.toLowerCase() || value.replace(/s$/, '') === lower || value.includes(part.toLowerCase());
    });
  }).filter(Boolean));
}

export function livestockFromText(text) {
  return uniqueSorted(splitTextList(text).map((part) => {
    const lower = part.toLowerCase();
    if (/(cattle|cow|beef|dairy)/.test(lower)) return 'Cattle';
    if (/(goat|sheep)/.test(lower)) return 'Goats & sheep';
    if (/(poultry|chicken|layer|broiler)/.test(lower)) return 'Poultry';
    if (/(pig|pork)/.test(lower)) return 'Pigs';
    if (/(bee|hive|apiary)/.test(lower)) return 'Bees';
    if (/(graze|grazing|pasture|paddock)/.test(lower)) return 'Grazing & pasture';
    if (/(livestock|mixed)/.test(lower)) return 'Mixed livestock';
    return '';
  }).filter(Boolean));
}

export function criteriaFromProfile(account, prefs = {}, products = []) {
  const farmer = account?.farmerProfile || {};
  const organisation = account?.organisationProfile || {};
  const location = farmer.location || organisation.location || prefs.profile?.location || '';
  const interests = account?.settings?.interests || farmer.interests || organisation.interests || [];
  const farming = farmer.farmingType || '';
  return {
    farmType: FARM_TYPES.includes(farming) ? farming : '',
    crops: cropsFromText(farmer.crops, products),
    livestock: livestockFromText(farmer.livestock),
    problems: [],
    problemText: '',
    connectivity: 'any',
    language: prefs.language || account?.settings?.language || 'English',
    budget: 'any',
    region: regionForLocation(location) || 'any',
    location,
    device: 'any',
    interests
  };
}

/* Score one listing against a farmer's answers. Every reason is drawn from
   actual listing data. Hard constraints (language and budget) only return a
   match when the listing can genuinely serve the farmer. */
export function scoreTool(p, criteria = {}, stats = {}) {
  const reasons = [];
  const cautions = [];
  let score = 0;

  const language = criteria.language && criteria.language !== 'any' ? criteria.language : '';
  if (language && !(p.languages || []).includes(language)) return null;
  if (!priceFits(p, criteria.budget)) return null;

  if (criteria.farmType && criteria.farmType !== 'any') {
    if ((p.farming || []).includes(criteria.farmType)) {
      score += 18;
      reasons.push('Fits ' + criteria.farmType.toLowerCase());
    } else if ((p.farming || []).length) {
      score -= 5;
      cautions.push('Listed for ' + p.farming.slice(0, 2).join(' / '));
    }
  }

  const crops = criteria.crops || [];
  if (crops.length) {
    const productCrops = (p.crops || []).map((crop) => crop.toLowerCase());
    const matched = crops.filter((crop) => productCrops.includes(crop.toLowerCase()));
    if (matched.length) {
      score += Math.min(30, matched.length * 12);
      reasons.push('Used for ' + matched.join(', '));
    } else if (productCrops.includes('any crop') || productCrops.includes('mixed farm')) {
      score += 8;
      reasons.push('Works across crop types');
    } else {
      score -= 4;
      cautions.push('Not listed for ' + crops.slice(0, 2).join(', '));
    }
  }

  const livestock = criteria.livestock || [];
  if (livestock.length) {
    const productLivestock = p.livestock || [];
    const matched = livestock.filter((animal) => productLivestock.includes(animal));
    if (matched.length) {
      score += Math.min(28, matched.length * 14);
      reasons.push('Built for ' + matched.join(', ').toLowerCase());
    } else if (productLivestock.includes('Mixed livestock')) {
      score += 8;
      reasons.push('Covers mixed livestock');
    } else {
      score -= 5;
      cautions.push('Livestock use not listed');
    }
  }

  (criteria.problems || []).forEach((id) => {
    const result = topicScore(p, id);
    if (result.score) {
      score += Math.min(24, result.score + 4);
      const entry = topicById(id);
      if (entry) reasons.push(entry.label);
    }
  });

  const problemText = String(criteria.problemText || '').trim();
  if (problemText) {
    const analysis = analyzeProblemQuery(problemText);
    const evidence = evidenceFor(p, analysis, catalogueFrequency([p]), 1);
    score += Math.min(35, evidence.relevance);
    reasons.push(...evidence.reasons);
    cautions.push(...evidence.cautions);
  }

  (criteria.interests || []).forEach((interest) => {
    if (p.cat === interest) {
      score += 6;
      reasons.push('Matches your interest in ' + interest.toLowerCase());
    }
  });

  const level = offlineLevelFor(p);
  if (criteria.connectivity === 'full') {
    if (level === 'full') {
      score += 22;
      reasons.push('Works fully offline');
    } else if (level === 'partial') {
      score += 4;
      cautions.push('Some features need a connection');
    } else {
      score -= 16;
      cautions.push('Needs an internet connection');
    }
  } else if (criteria.connectivity === 'some') {
    if (level === 'full') {
      score += 12;
      reasons.push('Works fully offline');
    } else if (level === 'partial') {
      score += 14;
      reasons.push('Works partly offline');
    } else {
      score -= 8;
      cautions.push('Online only');
    }
  }

  if (language) {
    score += 10;
    reasons.push('Supports ' + language);
  }

  if (criteria.budget && criteria.budget !== 'any') {
    reasons.push(criteria.budget === 'free' ? 'Free to use' : 'Fits your budget');
  }

  if (criteria.region && criteria.region !== 'any') {
    const regions = p.regions || [];
    if (regions.includes(criteria.region)) {
      score += 10;
      reasons.push('Available in ' + criteria.region);
    } else if (regions.includes('Global')) {
      score += 8;
      reasons.push('Global availability');
    } else {
      score -= 6;
      cautions.push('Listed for ' + regions.slice(0, 2).join(', '));
    }
  }

  if (criteria.device && criteria.device !== 'any') {
    const devices = devicesFor(p);
    if (devices.includes(criteria.device)) {
      score += 10;
      reasons.push('Works on ' + criteria.device.toLowerCase());
    } else {
      score -= 8;
      cautions.push('Needs ' + (devices[0] || 'another device'));
    }
  }

  score += (Number(p.rating) || 0) * 1.5;
  score += Math.min(8, popularityScore(p, stats) / 180);
  if ((Number(p.rating) || 0) >= 4.7) reasons.unshift('Rated ' + p.rating + '★');

  if (!reasons.length) reasons.push('Listed in the ' + (p.cat || 'marketplace') + ' directory');
  return {
    product: p,
    score: Math.max(0, Math.round(score * 10) / 10),
    reasons: uniqueInOrder(reasons).slice(0, 6),
    cautions: uniqueInOrder(cautions).slice(0, 3)
  };
}

export function recommendTools(products, criteria = {}, { limit = 8, stats = {} } = {}) {
  return (products || [])
    .map((p) => scoreTool(p, criteria, stats))
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || (Number(b.product.rating) || 0) - (Number(a.product.rating) || 0))
    .slice(0, limit);
}

/* Alternative suggestions are computed from the listing being viewed. They
   are deliberately explainable: same category, shared problem tags, a lower
   price or stronger offline support. */
export function alternativesFor(products, target, limit = 3) {
  if (!target) return [];
  return (products || [])
    .filter((p) => p.id !== target.id)
    .map((p) => {
      let score = 0;
      const reasons = [];
      if (p.cat === target.cat) {
        score += 18;
        reasons.push('Same category');
      }
      if (p.sub && p.sub === target.sub) {
        score += 12;
        reasons.push('Same subcategory');
      }
      const problemOverlap = (p.problems || []).filter((problem) => (target.problems || []).includes(problem));
      if (problemOverlap.length) {
        score += problemOverlap.length * 6;
        reasons.push('Also covers ' + problemOverlap.slice(0, 2).join(' and '));
      }
      const cropOverlap = (p.crops || []).filter((crop) => (target.crops || []).includes(crop));
      if (cropOverlap.length) {
        score += Math.min(12, cropOverlap.length * 3);
        reasons.push('Used for ' + cropOverlap.slice(0, 2).join(', '));
      }
      const livestockOverlap = (p.livestock || []).filter((animal) => (target.livestock || []).includes(animal));
      if (livestockOverlap.length) {
        score += Math.min(12, livestockOverlap.length * 4);
        reasons.push('Works with ' + livestockOverlap.slice(0, 2).join(', ').toLowerCase());
      }
      if ((Number(p.price) || 0) < (Number(target.price) || 0)) {
        score += 4;
        reasons.push('Lower price');
      }
      if (offlineLevelFor(p) === 'full' && offlineLevelFor(target) !== 'full') {
        score += 4;
        reasons.push('Works fully offline');
      }
      score += (Number(p.rating) || 0) * 1.3;
      if ((Number(p.rating) || 0) > (Number(target.rating) || 0)) reasons.push('Rated ' + p.rating + '★');
      return { product: p, score: Math.round(score * 10) / 10, reasons: uniqueInOrder(reasons).slice(0, 3) };
    })
    .filter((entry) => entry.score >= 14)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.reasons.length ? entry : { ...entry, reasons: ['Similar tool in ' + entry.product.cat] });
}

export function cropChoices(products, limit = 30) {
  return uniqueSorted((products || []).flatMap((p) => p.crops || []))
    .filter((crop) => !/^any crop$/i.test(crop) && !/^mixed farm$/i.test(crop) && !/^livestock$/i.test(crop))
    .slice(0, limit);
}

export function toolsForRegion(products, region, criteria = {}, limit = 6) {
  return recommendTools(products, { ...criteria, region, crops: [], livestock: [], problems: [], problemText: '', farmType: '', budget: 'any', language: criteria.language || 'any' }, { limit });
}
