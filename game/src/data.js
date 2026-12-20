// Aurora Post — Night Mail Run: all charted content for the polar mail run.
// 8 fjord harbours, 24 mail routes, 8 lighthouse wardens, 24 postmarks,
// 18 hangar upgrades, 3 difficulties and the endless Polar Night loop.

export const HARBOURS = [
  { name: "Emberwick", sub: "the lantern harbour where every run begins", sky: ["#0b1030", "#27406e"], aurora: ["#39ffb0", "#2bb3ff"], water: "#123a5e", peak: "#2c4468", snow: "#dfeaf5", accent: "#ffb347", lighthouse: "Emberwick Light" },
  { name: "Glassfjord", sub: "black water under a mirror of green fire", sky: ["#081226", "#1d3a5f"], aurora: ["#4dffc3", "#7a5cff"], water: "#0d2f4d", peak: "#243c5c", snow: "#e6f2fb", accent: "#7df0ff", lighthouse: "Glassfjord Beacon" },
  { name: "Whalebone Bay", sub: "ribs of old giants arch over the anchorage", sky: ["#10102e", "#3a2f5e"], aurora: ["#ff7ad9", "#39ffb0"], water: "#17365c", peak: "#332f57", snow: "#e9e4f7", accent: "#ff9ecf", lighthouse: "Whalebone Watch" },
  { name: "Ternlight Cove", sub: "a thousand white wings roost on the skerries", sky: ["#0a1a2e", "#27536b"], aurora: ["#5cffd4", "#ffe66d"], water: "#11425c", peak: "#2a4a5e", snow: "#eaf6ef", accent: "#ffe66d", lighthouse: "Ternlight Tower" },
  { name: "Skerryholme", sub: "stone islets strung like beads on dark silk", sky: ["#0d0f2b", "#2b2f63"], aurora: ["#39c2ff", "#39ffb0"], water: "#102f56", peak: "#2e3560", snow: "#dfe9f7", accent: "#8fd0ff", lighthouse: "Skerryholme Lamp" },
  { name: "Nightjar Port", sub: "the village that only wakes after midnight", sky: ["#120d2b", "#402a5e"], aurora: ["#b47aff", "#39ffb0"], water: "#1a2f57", peak: "#3a2f5c", snow: "#ece4f9", accent: "#c9a0ff", lighthouse: "Nightjar Lantern" },
  { name: "Frosthaven Reach", sub: "ice sings against the floats all night long", sky: ["#08182b", "#1e4a63"], aurora: ["#7dffea", "#4d7aff"], water: "#0e3a55", peak: "#274a63", snow: "#f2f8fc", accent: "#aef3ff", lighthouse: "Frosthaven Light" },
  { name: "Aurora Crown", sub: "the last post office beneath the crown of the sky", sky: ["#0a0a2e", "#33245e"], aurora: ["#39ffb0", "#ff7ad9"], water: "#142e5c", peak: "#322a5e", snow: "#f4ecfb", accent: "#ffd76d", lighthouse: "Crown of the North" },
];

// 24 charted mail routes: three ways out of every harbour.
export const ROUTES = [
  { name: "Lantern Drift", kind: "calm", stamps: 40, risk: 1 }, { name: "Postman's Shortcut", kind: "rich", stamps: 75, risk: 2 }, { name: "Ember Squall Cut", kind: "perilous", stamps: 120, risk: 3 },
  { name: "Mirrorwater Run", kind: "calm", stamps: 45, risk: 1 }, { name: "Glasshouse Channel", kind: "rich", stamps: 85, risk: 2 }, { name: "Shatter-Ice Sprint", kind: "perilous", stamps: 135, risk: 3 },
  { name: "Ribshadow Passage", kind: "calm", stamps: 50, risk: 1 }, { name: "Bonewhite Narrows", kind: "rich", stamps: 95, risk: 2 }, { name: "Leviathan's Wake", kind: "perilous", stamps: 150, risk: 3 },
  { name: "Ternfeather Glide", kind: "calm", stamps: 55, risk: 1 }, { name: "Roostkeeper's Round", kind: "rich", stamps: 105, risk: 2 }, { name: "Whitewing Tempest", kind: "perilous", stamps: 165, risk: 3 },
  { name: "Beadstring Channel", kind: "calm", stamps: 60, risk: 1 }, { name: "Skerry Toll Road", kind: "rich", stamps: 115, risk: 2 }, { name: "Reef of Bells", kind: "perilous", stamps: 180, risk: 3 },
  { name: "Midnight Milk Run", kind: "calm", stamps: 65, risk: 1 }, { name: "Nightjar Circuit", kind: "rich", stamps: 125, risk: 2 }, { name: "The Sleepwalker's Gap", kind: "perilous", stamps: 195, risk: 3 },
  { name: "Singing Ice Reach", kind: "calm", stamps: 70, risk: 1 }, { name: "Frosthaven Express", kind: "rich", stamps: 135, risk: 2 }, { name: "Calving Front Dash", kind: "perilous", stamps: 215, risk: 3 },
  { name: "Crownlight Approach", kind: "calm", stamps: 80, risk: 1 }, { name: "The Final Sorting", kind: "rich", stamps: 150, risk: 2 }, { name: "Aurora Crown Gauntlet", kind: "perilous", stamps: 240, risk: 3 },
];

// 8 lighthouse-keeper wardens: storm guardians who test every mail pilot.
export const WARDENS = [
  { name: "Old Tam of the Lantern", title: "Keeper of Emberwick Light", hp: 60, hue: "#ffb347", taunt: "Mind the squall, little postie." },
  { name: "Sister Mirror", title: "Keeper of Glassfjord Beacon", hp: 80, hue: "#7df0ff", taunt: "The ice shows you your own fear." },
  { name: "The Bonewhite Widow", title: "Keeper of Whalebone Watch", hp: 100, hue: "#ff9ecf", taunt: "Every letter here is addressed to the deep." },
  { name: "Captain Tern", title: "Keeper of Ternlight Tower", hp: 120, hue: "#ffe66d", taunt: "My white wings will ground you yet." },
  { name: "The Skerry Tollkeeper", title: "Keeper of Skerryholme Lamp", hp: 145, hue: "#8fd0ff", taunt: "Three stamps to pass. Or your hull." },
  { name: "Mother Nightjar", title: "Keeper of Nightjar Lantern", hp: 170, hue: "#c9a0ff", taunt: "Sleep now. The mail can wait forever." },
  { name: "Frosthaven's Iron Choir", title: "Keepers of Frosthaven Light", hp: 200, hue: "#aef3ff", taunt: "Hear the ice sing your name." },
  { name: "THE AURORA POSTMASTER", title: "Keeper of the Crown of the North", hp: 260, hue: "#ffd76d", taunt: "No letter has ever passed me undelivered. Or delivered." },
];

// 24 collectible postmarks, one hidden in the rings of every route.
export const POSTMARKS = [
  "Emberwick First-Day", "Glassfjord Mirror", "Whalebone Rib", "Ternlight Feather", "Skerryholme Bead", "Nightjar Wing",
  "Frosthaven Bell", "Aurora Crown", "Lantern Drift", "Mirrorwater", "Ribshadow", "Ternfeather", "Beadstring",
  "Midnight Milk", "Singing Ice", "Crownlight", "Postman's Shortcut", "Shatter-Ice", "Leviathan Wake", "Whitewing",
  "Reef of Bells", "Sleepwalker's Gap", "Calving Front", "Final Sorting",
];

// 18 stacking hangar upgrades, bought with stamps between legs.
export const UPGRADES = [
  { id: "hull", name: "Riveted Float Hull", desc: "+25 max hull, patched now", cost: 60 },
  { id: "patch", name: "Dockside Patch-Up", desc: "Restore 45 hull at the dock", cost: 45 },
  { id: "tank", name: "Long-Range Tank", desc: "+30 max fuel", cost: 55 },
  { id: "jerry", name: "Jerry-Can Reserve", desc: "Refill fuel to full", cost: 35 },
  { id: "boost", name: "Aurora Boost Coils", desc: "+40 max boost, faster refill", cost: 70 },
  { id: "flare", name: "Twin Flare Racks", desc: "Flares hit harder (+1 dmg)", cost: 80 },
  { id: "rapid", name: "Rapid Flare Chute", desc: "Fire flares 35% faster", cost: 75 },
  { id: "ring", name: "Gilded Ring Sense", desc: "Rings pay +50% stamps", cost: 65 },
  { id: "magnet", name: "Satchel Magnet", desc: "Pickups drift toward you", cost: 60 },
  { id: "combo", name: "Combo Postage", desc: "Combo decays half as fast", cost: 70 },
  { id: "roll", name: "Featherlight Ailerons", desc: "Barrel roll recharges faster", cost: 55 },
  { id: "shield", name: "Lantern Shield", desc: "One free hit each leg", cost: 90 },
  { id: "engine", name: "Tuned Night Engine", desc: "+12% cruise speed & score", cost: 85 },
  { id: "lamp", name: "Storm Lamp Array", desc: "Storm cells hurt 40% less", cost: 65 },
  { id: "wings", name: "Frost-Shed Wings", desc: "Sharper steering", cost: 60 },
  { id: "satchel", name: "Bottomless Mail Satchel", desc: "Parcels pay double stamps", cost: 75 },
  { id: "compass", name: "True-North Compass", desc: "Warden orbs fly slower", cost: 80 },
  { id: "heart", name: "Postmaster's Blessing", desc: "+15 hull, +15 fuel, +15 boost", cost: 100 },
];

export const DIFFICULTIES = [
  { name: "Cadet", desc: "Gentle fjords, forgiving wardens", dmg: 0.7, reward: 1, speed: 0.92 },
  { name: "Captain", desc: "The run as the old keepers flew it", dmg: 1, reward: 1.35, speed: 1 },
  { name: "Ace of the Aurora", desc: "Storms, tolls and no mercy", dmg: 1.45, reward: 1.9, speed: 1.1 },
];
