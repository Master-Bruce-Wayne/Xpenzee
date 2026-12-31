import { LuUtensils, LuShoppingBag, LuCarFront, LuZap, LuClapperboard, LuTag, LuHouse, LuHeartPulse, LuBook } from "react-icons/lu";

const icons = [
  [/food|dining|coffee|meal|restaurant/i, LuUtensils, "#ffdceb"],
  [/shop|grocer/i, LuShoppingBag, "#eae1ff"],
  [/travel|transport|fuel|cab/i, LuCarFront, "#ffe6c9"],
  [/bill|utilit|phone/i, LuZap, "#caf3ee"],
  [/entertain|movie|music/i, LuClapperboard, "#d9e8ff"],
  [/rent|home/i, LuHouse, "#fff0cc"],
  [/health|medic/i, LuHeartPulse, "#ffdceb"],
  [/educat|book/i, LuBook, "#eae1ff"],
];

export default function CategoryIcon({ name }) {
  const [, Icon, background] = icons.find(([pattern]) => pattern.test(name)) || [null, LuTag, "#ececee"];
  return <span className="category-icon" style={{ background }}><Icon /></span>;
}
