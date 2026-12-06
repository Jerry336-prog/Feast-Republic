export const categories = [
  "Rice Meals",
  "Chicken and Proteins",
  "Local Meals",
  "Snacks and Pastries",
  "Sides and Extras",
  "Drinks",
  "Meal Combos",
].map((name, index) => ({
  id: `cat-${index + 1}`,
  name,
  active: true,
  position: index + 1,
}));
const photo = "/images/nigerian-feast-hero.webp";
const entries = [
  [
    "jollof",
    "Party Jollof Rice",
    2500,
    0,
    "Smoky tomato rice, slow-cooked with peppers and fragrant spices.",
    "12% 70%",
  ],
  [
    "fried-rice",
    "Nigerian Fried Rice",
    2800,
    0,
    "Golden rice with colourful vegetables and a savoury finish.",
    "15% 65%",
  ],
  [
    "coconut-rice",
    "Coconut Rice",
    3000,
    0,
    "A fragrant rice bowl with a delicate coconut flavour.",
    "20% 60%",
  ],
  [
    "chicken",
    "Grilled Chicken",
    3500,
    1,
    "Flame-grilled chicken, finished with a bold pepper glaze.",
    "0% 10%",
  ],
  [
    "fried-chicken",
    "Fried Chicken",
    3000,
    1,
    "Golden, seasoned chicken with a deliciously crisp finish.",
    "0% 20%",
  ],
  [
    "jollof-combo",
    "Jollof Chicken Combo",
    5500,
    6,
    "Party jollof, pepper chicken and sweet fried plantain.",
    "10% 50%",
  ],
  [
    "fried-rice-combo",
    "Fried Rice Chicken Combo",
    5800,
    6,
    "Vegetable rice, grilled chicken and a generous side of plantain.",
    "20% 60%",
  ],
  [
    "egusi",
    "Egusi and Pounded Yam",
    4500,
    2,
    "Rich melon-seed soup with leafy greens and soft pounded yam.",
    "100% 0%",
  ],
  [
    "amala",
    "Amala and Abula",
    3500,
    2,
    "Soft amala served with ewedu, gbegiri and pepper stew.",
    "100% 20%",
  ],
  [
    "plantain",
    "Fried Plantain",
    1000,
    4,
    "Sweet, caramelised slices of golden fried plantain.",
    "50% 100%",
  ],
  [
    "moimoi",
    "Moimoi",
    1200,
    4,
    "Soft steamed bean pudding with a gently spiced pepper blend.",
    "65% 60%",
  ],
  [
    "meat-pie",
    "Meat Pie",
    1500,
    3,
    "Buttery pastry filled with seasoned beef and vegetables.",
    null,
  ],
  [
    "small-chops",
    "Small Chops Box",
    3000,
    3,
    "A party-ready selection of savoury bites.",
    null,
  ],
  [
    "zobo",
    "Zobo",
    800,
    5,
    "A chilled hibiscus drink with a bright, warming spice finish.",
    null,
  ],
  [
    "chapman",
    "Chapman",
    1500,
    5,
    "A fruity, refreshing Nigerian favourite.",
    null,
  ],
  [
    "water",
    "Bottled Water",
    400,
    5,
    "A chilled bottle to keep things simple and refreshing.",
    null,
  ],
];
export const optionGroups = [
  {
    id: "portion",
    name: "Portion size",
    type: "single",
    required: true,
    min: 1,
    max: 1,
    options: [
      { id: "regular", name: "Regular", price: 0, available: true },
      { id: "large", name: "Large", price: 1000, available: true },
    ],
  },
  {
    id: "protein",
    name: "Add a protein",
    type: "single",
    required: false,
    min: 0,
    max: 1,
    options: [
      { id: "none", name: "No extra protein", price: 0, available: true },
      {
        id: "grilled-chicken",
        name: "Grilled chicken",
        price: 3500,
        available: true,
      },
      { id: "beef", name: "Peppered beef", price: 2000, available: true },
    ],
  },
  {
    id: "extras",
    name: "Sides & extras",
    type: "multiple",
    required: false,
    min: 0,
    max: 2,
    options: [
      { id: "dodo", name: "Fried plantain", price: 1000, available: true },
      { id: "moimoi-extra", name: "Moimoi", price: 1200, available: true },
    ],
  },
];
export const initialMenu = entries.map(
  ([id, name, price, category, description, position], index) => ({
    id,
    slug: id,
    name,
    price,
    category: categories[category].name,
    categoryId: categories[category].id,
    description,
    image: photo,
    imageTile: index,
    imagePosition: position || "center",
    tag:
      index === 0
        ? "THE CROWD FAVOURITE"
        : index === 5
          ? "THE WHOLE FEAST"
          : "MADE FOR YOUR CRAVINGS",
    available: true,
    published: true,
    featured: [0, 3, 5, 7].includes(index),
    promoPrice: index === 5 ? 5000 : null,
    optionGroupIds: [0, 1, 2, 5, 6, 7, 8].includes(index)
      ? ["portion", "protein", "extras"]
      : [],
    allergens: [7].includes(index)
      ? "Contains melon seeds. Ask about ingredients before ordering."
      : "Ingredients may include common allergens. Contact the restaurant for specific dietary needs.",
  }),
);
export const initialZones = [
  { id: "zone-1", name: "Central delivery zone", fee: 1500, active: true },
  { id: "zone-2", name: "Extended delivery zone", fee: 2500, active: true },
];
export const initialPromotions = [
  {
    id: "promo-1",
    name: "Welcome to the republic",
    code: "FEAST10",
    type: "percentage",
    value: 10,
    minimum: 3000,
    limit: 100,
    used: 12,
    active: true,
    start: "2026-01-01",
    end: "2027-12-31",
    description:
      "10% off food orders of ₦3,000 or more. Maximum discount ₦2,000.",
    maxDiscount: 2000,
  },
];
