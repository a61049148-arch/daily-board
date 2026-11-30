// Seni's vision: the goals, the unlock order, the style plan and the rules, as defaults for the Vision page (lib/vision.js).
// Rows in the vision table (kind + data) are merged over these by id, so edits made in the app win.
// Nothing personal lives here: income is only what's logged in the app, and private photos are uploaded there.

// The assumptions behind every number. Editable in the app (Plan, Assumptions).
export const SETTINGS = { tax: 42, save: 25, down: 20, rate: 6.5, carRate: 7, salesTax: 9.5, life: 6000 };

// Where the money comes from. Income is logged per month in the app.
export const ENGINES = [
  { id: "tn", name: "True North", sub: "Education and TN Partners Group. The main engine.", area: "truenorth" },
  { id: "bl", name: "Baselab", sub: "Short-form content agency.", area: "baselab" },
  { id: "dg", name: "D&G Carpet Cleaning", sub: "Helping your dad now. A stake later.", area: "dg" },
  { id: "ai", name: "AI tool", sub: "One simple tool, sold on marketing. Self-funded.", area: "personal" },
];

// stage 0 = have it now. Cars: price, fees, insurance, upkeep, running cost a month. extra = one-off cost (wrap, tint).
export const GOALS = [
  { id: "tesla", kind: "car", stage: 0, name: "Tesla Model Y", spec: "2026 Juniper. Satin black wrap, black wheels, full tint.", img: "/vision/model-y.jpg", price: 54912, fixed: 835, fixedL: "Current payment", extra: 6500, extraL: "Satin black wrap and full tint", ins: 300, run: 100, runL: "Charging" },
  { id: "g63", kind: "car", stage: 1, name: "Mercedes-AMG G63", spec: "2025, all black, under 7,000 mi", img: "/vision/g63.jpg", price: 190000, ins: 650, upkeep: 250, run: 400, runL: "Gas" },
  { id: "hur", kind: "car", stage: 2, name: "Lamborghini Huracán EVO Spyder", spec: "Gloss black, black wheels, yellow calipers, under 7,000 mi", img: "/vision/huracan.jpg", price: 275000, fees: 3000, ins: 900, upkeep: 600, run: 300, runL: "Gas" },
  { id: "style", kind: "style", stage: 2, name: "Watches, suits, designer", spec: "AP Royal Oak 15400ST in black, then Loro Piana and Ralph Lauren Purple Label.", img: "/vision/ap.jpg", price: 40000, priceL: "AP Royal Oak 15400ST, pre-owned plus black coating", monthly: 5000, monthlyL: "Suits and designer, about one suit a month" },
  { id: "duc", kind: "car", stage: 3, name: "Ducati Panigale V4 S", spec: "All black, black wheels, dark screen", img: "/vision/ducati.jpg", price: 36000, fees: 1500, extra: 3000, extraL: "Gloss black wrap", ins: 150, upkeep: 120, run: 40, runL: "Gas" },
  { id: "mcl", kind: "car", stage: 4, name: "McLaren 720S", spec: "2021 coupe, about 5,800 mi. Wrapped satin black.", img: "/vision/mclaren.jpg", price: 289999, fees: 3000, extra: 7000, extraL: "Satin black wrap", ins: 900, upkeep: 600, run: 300, runL: "Gas" },
  { id: "cul", kind: "car", stage: 5, name: "Rolls-Royce Cullinan", spec: "All black, black wheels, dark tint, under 7,000 mi", img: "/vision/cullinan.jpg", price: 400000, ins: 900, upkeep: 500, run: 450, runL: "Gas" },
  { id: "house", kind: "house", stage: 6, name: "5134 Oakdale Ave", spec: "Woodland Hills. 6 bed, 6.5 bath, 6,377 sq ft, 2026 build", img: "", price: 5695000 },
];

// The garage row on the board, left to right.
export const GARAGE = ["cul", "g63", "tesla", "mcl", "hur", "duc"];

// Moodboard photos. More can be added in the app.
export const PHOTOS = [
  { id: "ph-look", img: "/vision/style-look.jpg", label: "The everyday look", order: 1 },
  { id: "ph-ap", img: "/vision/ap.jpg", label: "AP Royal Oak, black", order: 2 },
  { id: "ph-suit", img: "/vision/style-suit.jpg", label: "Purple Label, black", order: 3 },
  { id: "ph-flat", img: "/vision/style-flat.jpg", label: "The capsule", order: 4 },
  { id: "ph-scent", img: "/vision/style-scent.jpg", label: "The scent shelf", order: 5 },
];

// The wardrobe, built in stages. group: tailoring, knits, shoes, outer, details.
export const CLOSET = [
  { id: "cl-tailor", stage: 0, group: "basics", name: "Tailor everything you keep", note: "Taper trousers, shorten sleeves, take in shirts. The biggest upgrade there is.", cost: 150 },
  { id: "cl-tees", stage: 0, group: "basics", name: "Heavyweight tees, 3 black and 3 white", cost: 180 },
  { id: "cl-denim", stage: 0, group: "basics", name: "Two dark jeans, one black trouser", cost: 300 },
  { id: "cl-chelsea", stage: 0, group: "shoes", name: "Black Chelsea boots", cost: 250 },
  { id: "cl-sneaker", stage: 0, group: "shoes", name: "White leather sneakers", cost: 200 },
  { id: "cl-suit1", stage: 1, group: "tailoring", name: "Charcoal made-to-measure suit", note: "The one that goes everywhere.", cost: 1500 },
  { id: "cl-cash", stage: 1, group: "knits", name: "Cashmere crewnecks: black, charcoal, camel", cost: 900 },
  { id: "cl-shirts", stage: 1, group: "knits", name: "Poplin shirts, 4 white and 2 black", cost: 600 },
  { id: "cl-loafer", stage: 1, group: "shoes", name: "Brown suede loafers", cost: 450 },
  { id: "cl-belt", stage: 1, group: "details", name: "Black leather belt, card holder, dark sunglasses", cost: 700 },
  { id: "cl-ap", stage: 2, group: "details", name: "AP Royal Oak 15400ST, black", note: "Counted in the Watches, suits, designer goal.", cost: 40000 },
  { id: "cl-plsuit", stage: 2, group: "tailoring", name: "Purple Label suits, black and navy", cost: 9000 },
  { id: "cl-dinner", stage: 2, group: "tailoring", name: "Black dinner suit", cost: 5000 },
  { id: "cl-walk", stage: 2, group: "shoes", name: "Loro Piana Summer Walk loafers", cost: 1100 },
  { id: "cl-lpknit", stage: 2, group: "knits", name: "Loro Piana cashmere overshirt and zip cardigan", cost: 6000 },
  { id: "cl-coat", stage: 2, group: "outer", name: "Black cashmere overcoat", cost: 4500 },
  { id: "cl-oxford", stage: 2, group: "shoes", name: "Black oxfords", cost: 900 },
  { id: "cl-bespoke", stage: 4, group: "tailoring", name: "A bespoke suit, cut once the body goal is reached", cost: 8000 },
];

export const SCENTS = [
  { id: "sc-sauvage", stage: 0, role: "Signature, now", name: "Dior Sauvage Elixir", note: "Spicy and warm. Two sprays last all day.", size: "60 ml", cost: 190 },
  { id: "sc-aventus", stage: 1, role: "Daytime", name: "Creed Aventus", note: "Fresh, smoky pineapple and birch. Meetings and daytime.", size: "100 ml", cost: 500 },
  { id: "sc-oud", stage: 2, role: "Evening", name: "Tom Ford Oud Wood", note: "Dark, smooth wood. Dinners in a suit.", size: "50 ml", cost: 300 },
  { id: "sc-tv", stage: 2, role: "Cold nights", name: "Tom Ford Tobacco Vanille", note: "Rich and warm. Winter evenings, one spray.", size: "50 ml", cost: 300 },
  { id: "sc-rare", stage: 4, role: "Later", name: "A rare one, chosen in person", note: "Try niche houses in a store; pick the one nobody else wears.", size: "", cost: 0 },
];

export const GROOMING = [
  { id: "gr-hair", name: "Haircut every two weeks", note: "Same barber, a line-up in between." },
  { id: "gr-skin", name: "Skin, morning and night", note: "Cleanser and moisturiser, SPF in the morning." },
  { id: "gr-nails", name: "Nails trimmed weekly", note: "" },
  { id: "gr-teeth", name: "Teeth whitened twice a year", note: "" },
  { id: "gr-steam", name: "Clothes steamed before they're worn", note: "" },
  { id: "gr-scent", name: "Fragrance: two or three sprays", note: "Neck and chest. Kept in a drawer, away from heat." },
];

export const RULES = [
  { id: "ru-save", title: "Save first", text: "25% of every dollar that comes in is saved before anything is spent." },
  { id: "ru-order", title: "Unlocks in order", text: "Nothing from a later unlock before the earlier one is done." },
  { id: "ru-clear", title: "Clear the line, then buy", text: "A car or a big buy happens only once its income line is cleared for three months and the down payment is saved in cash." },
  { id: "ru-assets", title: "Income builds assets", text: "Time and money go first to what grows income: True North, Baselab, D&G, the AI tool." },
  { id: "ru-paper", title: "Clean paper trail", text: "Pay yourself through the businesses and file clean returns. The house needs two years of them." },
  { id: "ru-quiet", title: "Quiet over loud", text: "Quality, fit and scent over logos. Fewer, better things." },
  { id: "ru-body", title: "Protect the body", text: "Sleep, training and food come before late nights." },
];

export const CHECK_EXAMPLES = [
  "Buy a $1,400 designer hoodie this month",
  "Lease the G63 now through the business",
  "A partner offers me 20% of a new agency for $5k and running sales",
  "Stop scrolling after 10 PM and read instead",
];
