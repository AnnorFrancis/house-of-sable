export const families = {
  "Dresses & occasionwear": [
    "Straight dress",
    "Shift dress",
    "Bodycon dress",
    "Wrap dress",
    "Shirt dress",
    "Sundress",
    "Slip dress",
    "Day dress",
    "Office dress",
    "Cocktail dress",
    "Occasion dress",
    "Evening gown",
    "Bridal gown",
    "Bridesmaid dress",
  ],
  "Structured separates": [
    "Top",
    "Blouse",
    "Corset top",
    "Bodysuit",
    "Skirt",
    "Trousers",
    "Shorts",
    "Matching set",
    "Skirt suit",
    "Trouser suit",
    "Blazer",
    "Waistcoat",
    "Jumpsuit",
    "Playsuit",
    "Co-ord",
  ],
  "Swim & resort": [
    "Bikini set",
    "Bikini top",
    "Bikini bottom",
    "One-piece",
    "Cover-up skirt",
    "Cover-up dress",
    "Beach shirt",
    "Resort shirt",
    "Resort set",
    "Sarong",
  ],
  "Shirts & menswear": [
    "Casual shirt",
    "Formal shirt",
    "Polo",
    "Tee",
    "Tailored trousers",
    "Relaxed trousers",
    "Occasion suit",
  ],
  "Streetwear & denim": [
    "Graphic tee",
    "Hoodie",
    "Sweatshirt",
    "Cargo trousers",
    "Joggers",
    "Denim",
    "Denim jacket",
    "Bomber jacket",
    "Overshirt",
  ],
  "Activewear & lounge": [
    "Leggings",
    "Sports bra",
    "Training shorts",
    "Tracksuit",
    "Lounge set",
    "Pyjamas",
    "Robe",
  ],
  "Shoes & accessories": [
    "Sneakers",
    "Sandals",
    "Heels",
    "Loafers",
    "Boots",
    "Handbag",
    "Tote",
    "Belt",
    "Cap",
    "Jewellery",
    "Scarf",
  ],
};
export const audiences = [
  "dresses",
  "women",
  "resort",
  "men",
  "Unisex",
  "Footwear",
  "Accessories",
  "Kidswear",
  "Bridal",
  "Modest wear",
  "Activewear",
];
export const edits = [
  "Ready-to-wear",
  "Everyday casual",
  "Thrift & vintage",
  "Designer",
  "Streetwear",
  "Denim",
  "Workwear",
  "Occasionwear",
  "Matching sets",
  "Resortwear",
  "Swimwear",
  "Modest wear",
  "Activewear",
  "Loungewear",
  "Accessories",
  "Footwear",
  "Bridal",
  "Kidswear",
];
export function productEdits(p) {
  const s = [p.name, p.type, p.cut].join(" ").toLowerCase();
  const casual =
    /jogger|tee\b|hoodie|polo|cargo|jeans|sweatshirt|casual shirt|shorts|denim/.test(
      s,
    );
  if (Array.isArray(p.edits))
    return [...new Set([...p.edits.filter(edit => edits.includes(edit)), ...(casual ? ["Everyday casual"] : [])])];
  let a = ["Ready-to-wear"];
  if (casual || /knit dress|crewneck knit/.test(s)) a.push("Everyday casual");
  if (/hoodie|jogger|cargo|sweatshirt/.test(s)) a.push("Streetwear");
  if (/legging|sports bra|training short|track jacket/.test(s))
    a.push("Activewear");
  if (/denim|jeans/.test(s)) a.push("Denim", "Streetwear");
  if (/hoodie|tee|polo/.test(s)) a.push("Streetwear");

  if (/\bset\b|co-ord|\bsuit\b/.test(p.type.toLowerCase())) a.push("Matching sets");
  if (p.occasions?.includes("Work")) a.push("Workwear");
  if (p.occasions?.some(o => ["Weddings","Black tie","Cocktail parties","Celebrations"].includes(o))) a.push("Occasionwear");
  if (p.department === "resort" || /resort|beach/.test(s)) a.push("Resortwear");
  if (/swim|bikini|one-piece/.test(s)) a.push("Swimwear");
  return [...new Set(a)];
}
