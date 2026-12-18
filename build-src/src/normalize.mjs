import { PROBLEMS } from "./problems.mjs";
import { EXTRA } from "./problems-extra.mjs";

const CAT_MAP = {
  climate: "environment", health: "healthcare", ai: "software-tech", materials: "engineering",
  robotics: "engineering", math: "science-research", space: "engineering", social: "education",
  transport: "transportation"
};
const SCOPE = {
  "P-0013": "global", "P-0014": "scientific", "P-0015": "scientific", "P-0016": "scientific",
  "P-0019": "global", "P-0012": "small-business", "P-0009": "global", "P-0010": "global",
  "P-0020": "global", "P-0001": "global", "P-0007": "global"
};

export function normalize(p) {
  return {
    ...p,
    category: CAT_MAP[p.category] || p.category,
    subcategory: p.subcategory || null,
    scope: p.scope || SCOPE[p.id] || "global",
    visibility: p.visibility || "public"
  };
}

export const ALL = [...PROBLEMS, ...EXTRA].map(normalize);
