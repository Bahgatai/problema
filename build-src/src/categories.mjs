export const CATEGORIES = [
  { slug: "everyday-life", name: "Everyday Life", blurb: "The friction of ordinary days: errands, access, waiting, small recurring failures." },
  { slug: "personal-productivity", name: "Personal Productivity", blurb: "Keeping track of commitments, time, attention and one's own work." },
  { slug: "family-household", name: "Family and Household", blurb: "Running a home and the relationships inside it." },
  { slug: "work-careers", name: "Work and Careers", blurb: "Finding work, changing work, and the conditions of work." },
  { slug: "business-operations", name: "Business Operations", blurb: "How a business actually runs day to day: handovers, quoting, delivery." },
  { slug: "marketing-sales", name: "Marketing and Sales", blurb: "Reaching customers, and knowing which effort produced them." },
  { slug: "finance-admin", name: "Finance and Administration", blurb: "Money records, paperwork, compliance and the cost of keeping them straight." },
  { slug: "manufacturing", name: "Manufacturing", blurb: "Making things faster, cheaper and with fewer defects." },
  { slug: "engineering", name: "Engineering", blurb: "Physical systems, materials, packaging, machines and the physics they fight." },
  { slug: "software-tech", name: "Software and Technology", blurb: "Software, AI systems and the reliability of computation." },
  { slug: "agriculture", name: "Agriculture", blurb: "Growing food on land and water that are getting harder." },
  { slug: "energy", name: "Energy", blurb: "Storage, generation, grids and the cost of keeping power available." },
  { slug: "water", name: "Water", blurb: "Supply, treatment, desalination and the concentrate left behind." },
  { slug: "environment", name: "Environment", blurb: "Pollution, waste, carbon and the chemistry of cleaning up." },
  { slug: "healthcare", name: "Healthcare", blurb: "Diagnosis, treatment, access and the biology that still resists us." },
  { slug: "education", name: "Education", blurb: "Teaching, learning, and knowing whether either happened." },
  { slug: "transportation", name: "Transportation", blurb: "Moving people and goods without the current costs." },
  { slug: "science-research", name: "Science and Research", blurb: "Open questions that are simple to state and still unanswered." },
  { slug: "social-challenges", name: "Social Challenges", blurb: "Problems where the hard part is people, institutions and incentives." },
  { slug: "government-public", name: "Government and Public Services", blurb: "Services the public depends on and the loop back to the citizen." },
  { slug: "other", name: "Other", blurb: "Records that do not fit a category yet, kept rather than discarded." }
];

export const SCOPES = [
  { slug: "personal", name: "Personal", note: "One person's own problem." },
  { slug: "household", name: "Household", note: "A home or family." },
  { slug: "workplace", name: "Individual workplace", note: "One person inside an organisation." },
  { slug: "team", name: "Team", note: "A team's shared problem." },
  { slug: "department", name: "Department", note: "A function inside a company." },
  { slug: "small-business", name: "Small business", note: "A whole small company." },
  { slug: "enterprise", name: "Enterprise", note: "A large organisation." },
  { slug: "community", name: "Community", note: "A neighbourhood or group." },
  { slug: "city", name: "City / region", note: "A city or region." },
  { slug: "national", name: "National", note: "A country-level problem." },
  { slug: "global", name: "Global", note: "Affects everyone." },
  { slug: "scientific", name: "Scientific / research", note: "An open research question." }
];

export const STATUSES = [
  { slug: "open", name: "Open", note: "Currently seeking solutions." },
  { slug: "unsolved", name: "Unsolved", note: "No verified solution is recorded." },
  { slug: "partially-solved", name: "Partially solved", note: "Some aspects have been addressed." },
  { slug: "in-progress", name: "In progress", note: "Active work is happening." },
  { slug: "proposed-solution", name: "Proposed solution", note: "A solution has been proposed and not yet verified." },
  { slug: "under-verification", name: "Under verification", note: "A proposed solution is being evaluated." },
  { slug: "solved", name: "Solved", note: "A solution has been verified." },
  { slug: "expired", name: "Expired", note: "An associated deadline has passed." },
  { slug: "closed", name: "Closed", note: "No longer accepting contributions." },
  { slug: "disputed", name: "Disputed", note: "The status or claimed solution is contested." },
  { slug: "unverified", name: "Unverified", note: "Insufficient evidence to confirm the current status." }
];

export const TYPES = [
  { slug: "unsolved-problem", name: "Unsolved problem" },
  { slug: "research-question", name: "Research question" },
  { slug: "technical-challenge", name: "Technical challenge" },
  { slug: "business-problem", name: "Business problem" },
  { slug: "personal-problem", name: "Personal problem" },
  { slug: "social-problem", name: "Social problem" },
  { slug: "invention-opportunity", name: "Invention opportunity" },
  { slug: "open-competition", name: "Open competition" },
  { slug: "funded-challenge", name: "Funded challenge" },
  { slug: "call-for-solutions", name: "Public call for solutions" },
  { slug: "data-challenge", name: "Data or research challenge" }
];
