// Turns a spoken or typed counter order ("do Crocin aur ek Dolo") into bill actions.
// A toy: a fixed shelf of ten items and sample prices, enough to show the idea.

export type ShelfItem = { id: string; name: string; rate: number; aliases: string[] };

export const SHELF: ShelfItem[] = [
  { id: "crocin", name: "Crocin 500", rate: 30, aliases: ["crocin", "krosin", "क्रोसिन"] },
  { id: "dolo", name: "Dolo 650", rate: 34, aliases: ["dolo", "डोलो"] },
  { id: "ors", name: "ORS sachet", rate: 22, aliases: ["ors", "ओआरएस"] },
  { id: "vicks", name: "Vicks VapoRub", rate: 55, aliases: ["vicks", "viks", "विक्स"] },
  { id: "digene", name: "Digene", rate: 28, aliases: ["digene", "dijin", "डाइजीन"] },
  { id: "combiflam", name: "Combiflam", rate: 45, aliases: ["combiflam", "कॉम्बिफ्लेम"] },
  { id: "bandaid", name: "Band-Aid", rate: 10, aliases: ["bandaid", "बैंडेड"] },
  { id: "volini", name: "Volini gel", rate: 95, aliases: ["volini", "वोलिनी"] },
  { id: "cetirizine", name: "Cetirizine", rate: 18, aliases: ["cetirizine", "cetrizine", "citrizine"] },
  { id: "betadine", name: "Betadine", rate: 60, aliases: ["betadine", "बीटाडीन"] },
];

const NUMBERS: Record<string, number> = {
  ek: 1, one: 1, a: 1, एक: 1,
  do: 2, two: 2, दो: 2,
  teen: 3, tin: 3, three: 3, तीन: 3,
  char: 4, chaar: 4, four: 4, चार: 4,
  paanch: 5, panch: 5, five: 5, पांच: 5, पाँच: 5,
  chhe: 6, che: 6, chah: 6, six: 6, छह: 6,
  saat: 7, seven: 7, सात: 7,
  aath: 8, eight: 8, आठ: 8,
  nau: 9, nine: 9, नौ: 9,
  das: 10, ten: 10, दस: 10,
};

const REMOVE_WORDS = ["hata", "hatao", "hatado", "remove", "delete", "nikal", "nikalo", "cancel", "हटा", "हटाओ"];
const CLEAR_PHRASES = ["naya bill", "new bill", "clear bill", "bill clear", "sab hata", "नया बिल"];

export type OrderAction =
  | { type: "add"; item: ShelfItem; qty: number }
  | { type: "remove"; item: ShelfItem }
  | { type: "clear" };

export function parseOrder(raw: string): OrderAction[] {
  const text = raw
    .toLowerCase()
    .replace(/band[\s-]?aid/g, "bandaid")
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return [];
  if (CLEAR_PHRASES.some((phrase) => text.includes(phrase))) return [{ type: "clear" }];

  // Each clause ("teen Band-Aid" / "Dolo hata do") is an add or a removal on its own.
  const clauses = text.split(/\s(?:aur|and|or|और)\s/);
  const actions: OrderAction[] = [];

  for (const clause of clauses) {
    const tokens = clause.split(" ");
    const removing = tokens.some((token) => REMOVE_WORDS.includes(token));
    let pendingQty: number | null = null;

    for (const token of tokens) {
      const asNumber = /^\d+$/.test(token) ? parseInt(token, 10) : NUMBERS[token];
      const item = SHELF.find((entry) => entry.aliases.includes(token));
      if (item) {
        if (removing) actions.push({ type: "remove", item });
        else actions.push({ type: "add", item, qty: pendingQty ?? 1 });
        pendingQty = null;
      } else if (asNumber !== undefined && asNumber > 0 && asNumber <= 20) {
        // Bigger numbers are strengths ("Dolo 650"), not quantities.
        // "do" is both Hindi for two and part of "hata do"; ignore it in a removal.
        if (!removing) pendingQty = asNumber;
      }
    }
  }
  return actions;
}

export type BillLine = { item: ShelfItem; qty: number };

export function applyActions(bill: BillLine[], actions: OrderAction[]): BillLine[] {
  let next = bill;
  for (const action of actions) {
    if (action.type === "clear") next = [];
    else if (action.type === "remove") next = next.filter((line) => line.item.id !== action.item.id);
    else {
      const existing = next.find((line) => line.item.id === action.item.id);
      next = existing
        ? next.map((line) => (line === existing ? { ...line, qty: Math.min(line.qty + action.qty, 99) } : line))
        : [...next, { item: action.item, qty: action.qty }];
    }
  }
  return next;
}
