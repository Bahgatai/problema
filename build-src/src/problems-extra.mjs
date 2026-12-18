// Records that demonstrate the universal scope: one person's problem is a record too.
const T = "2026-12-15";
const base = {
  industry: "", discipline: "", keywords: [], type: "personal-problem", status: "open", geo: "Local",
  complexity: "low", difficulty: "medium", root_causes: [], constraints: [], previous_attempts: [],
  research: [], datasets: [], papers: [], patents: [], related_tech: [], resources: [],
  reward: null, budget: null, deadline: null, owner: "Example record", source_name: "Example dataset",
  source_url: null, source_type: "example", discovered: T, updated: T, verified: null,
  license: "Illustrative example content", related: [], verification_level: "unverified",
  suitable_for_agents: false, open_for_collab: true, language: "en", example: true
};
const mk = (o) => ({ ...base, ...o });

export const EXTRA = [
  mk({
    id: "P-0021", slug: "remembering-promises-across-chat-email-and-phone",
    title: "Remembering what I promised people across chat, email and phone",
    short: "Commitments are made in five places and none of them know about the others.",
    statement: [
      "A promise made in a phone call, a deadline agreed in a chat thread and a request buried in an email all become obligations, but they live in separate places. The failure is not forgetting entirely: it is remembering late, or remembering the wrong version.",
      "The problem is to capture commitments at the moment they are made, in whatever channel, and surface them where the person actually looks, without turning into another inbox to maintain."
    ],
    category: "personal-productivity", scope: "personal", industry: "Knowledge work", discipline: "Information management",
    keywords: ["commitments", "task capture", "inbox", "follow-up", "personal knowledge"],
    affected: "Anyone whose work arrives through several channels",
    impact: "Small missed commitments cost trust, and trust is expensive to rebuild.",
    why_unsolved: "Capture is easy; deciding what is actually a commitment, and when it is due, is the hard part, and every tool adds maintenance work that people abandon.",
    root_causes: ["Channels are siloed", "Commitments are implicit in conversation", "Every tracking tool adds its own upkeep"],
    constraints: ["Must not require re-typing what was already said", "Must survive channel switching", "Must be quick enough to use mid-conversation"],
    previous_attempts: ["Manual to-do lists", "Email flags and stars", "Chat search after the fact"],
    research: ["Commitment extraction from conversation", "Personal information management"],
    skills: ["Information retrieval", "UX design", "Language models"],
    expected_outcome: "A capture flow that turns a passing promise into a dated, reviewable item without the person stopping to file it.",
    acceptance_criteria: "A measured reduction in missed commitments over a month of real use, with the false-positive rate reported."
  }),
  mk({
    id: "P-0022", slug: "household-chores-and-money-decisions",
    title: "Household chores and money decisions keep turning into arguments",
    short: "The work of running a home is unevenly visible, and the conversation about it starts from a bad record.",
    statement: [
      "Most households have no shared, factual picture of who does what, what it costs, and what is coming. Discussions about fairness then run on memory and mood, which is exactly the material arguments are made of.",
      "The problem is a household record that is light enough that people keep it up, honest enough to be trusted in a disagreement, and private by default."
    ],
    category: "family-household", scope: "household", industry: "Consumer", discipline: "Human behaviour",
    keywords: ["household", "fairness", "shared record", "budget", "chores"],
    affected: "Households and families",
    impact: "Unspoken imbalance is a recurring source of conflict that a shared record can defuse.",
    why_unsolved: "Tracking tools feel like surveillance when imposed and like homework when voluntary, and the person doing most of the work usually has least time to maintain them.",
    root_causes: ["Invisible labour", "No agreed record", "Tools designed for organisations, not families"],
    constraints: ["Private by default", "Low effort to maintain", "Works for people who dislike apps"],
    previous_attempts: ["Paper rotas", "Shared spreadsheets", "Chore apps abandoned after a week"],
    research: ["Household time-use research", "Consentful shared tracking"],
    skills: ["Product design", "Behavioural research", "Data privacy"],
    expected_outcome: "A household record that both parties trust and actually keep current, with visible agreement on who does what next.",
    acceptance_criteria: "Sustained use by more than one household over several weeks, with an honest report of drop-off."
  }),
  mk({
    id: "P-0023", slug: "quoting-a-job-quickly-without-underpricing",
    title: "Quoting a job quickly without underpricing it",
    short: "Small firms quote from memory under time pressure, then discover the margin was never there.",
    statement: [
      "A small contractor or workshop is asked for a price on a job today. Real costing means materials, labour hours, machine time, waste, travel, risk and payment terms; most quotes are produced from a gut estimate because a proper one would take longer than the customer will wait.",
      "The problem is a quoting process that is fast enough to send the same day, built on the firm's own past jobs rather than industry averages, and honest about the uncertainty in each number."
    ],
    category: "business-operations", scope: "small-business", industry: "Trades and small manufacturing", discipline: "Cost engineering",
    keywords: ["quoting", "job costing", "margin", "small business", "estimating"],
    type: "business-problem",
    affected: "Small contractors, workshops and service firms",
    impact: "Underpriced work is the most common way a profitable-looking small firm runs out of cash.",
    why_unsolved: "Past job data is scattered across invoices, notebooks and memory, so there is nothing systematic to estimate from.",
    root_causes: ["No structured record of past jobs", "Time pressure at quote time", "Overhead and waste routinely omitted"],
    constraints: ["Must work with the data a small firm actually has", "Must fit in minutes", "Must show the assumptions"],
    previous_attempts: ["Spreadsheet templates", "Rules of thumb per trade", "Accounting software after the fact"],
    research: ["Activity-based costing for small firms", "Estimating from sparse historical data"],
    skills: ["Cost accounting", "Operations research", "UX for non-technical users"],
    expected_outcome: "A quote produced in minutes from the firm's own history, with each cost line and its uncertainty visible before it is sent.",
    acceptance_criteria: "Quoted margin compared against realised margin on a run of real jobs."
  }),
  mk({
    id: "P-0024", slug: "shift-handovers-lose-what-the-next-team-needs",
    title: "Shift handovers lose the information the next team needs",
    short: "The state of the work lives in the head of the person going home.",
    statement: [
      "At the end of a shift, the outgoing team knows what is half-done, what is fragile, what the customer was told and what to watch. That knowledge is transferred verbally, briefly, and is gone by the time it matters.",
      "The problem is a handover record that is produced as a by-product of the shift rather than an extra report, and that tells the next team what changed rather than repeating the procedure they already know."
    ],
    category: "business-operations", scope: "workplace", industry: "Operations and services", discipline: "Human factors",
    keywords: ["handover", "shift work", "continuity", "operations", "safety"],
    type: "business-problem",
    affected: "Shift teams in manufacturing, logistics, healthcare and support desks",
    impact: "Lost context shows up as repeat work, missed follow-ups and safety incidents.",
    why_unsolved: "Writing a handover is unpaid admin at the end of a long shift, so it is skipped exactly when it matters most.",
    root_causes: ["Handover is a separate task", "No standard for what matters", "Time pressure at shift change"],
    constraints: ["Must take under a couple of minutes", "Must be usable on a shared terminal", "Must not become surveillance of staff"],
    previous_attempts: ["Paper handover books", "Verbal briefing", "Long forms that get filled with placeholders"],
    research: ["Structured handover protocols in safety-critical work"],
    skills: ["Human factors", "Operations management", "Service design"],
    expected_outcome: "A handover that is produced during the shift and read by the next team without a meeting.",
    acceptance_criteria: "Measured reduction in repeat questions and missed follow-ups across shift changes."
  }),
  mk({
    id: "P-0025", slug: "knowing-which-channel-actually-brings-customers",
    title: "Knowing which channel actually brings customers",
    short: "Small businesses pay for several channels and can name none of their returns.",
    statement: [
      "A small business runs a page, a listing, word of mouth and sometimes paid ads. Enquiries arrive mixed together, so the owner cannot say which effort produced a customer, and budgets get set by whoever last called.",
      "The problem is attribution that works with the messy reality of a small business: phone calls, walk-ins, messages and referrals, without asking customers to fill in forms about how they found you."
    ],
    category: "marketing-sales", scope: "small-business", industry: "Local commerce", discipline: "Marketing analytics",
    keywords: ["attribution", "small business", "marketing spend", "referrals", "enquiries"],
    type: "business-problem",
    affected: "Small businesses spending on marketing without measurement",
    impact: "Money goes to the channel with the best sales pitch rather than the best return.",
    why_unsolved: "Attribution tools assume a website funnel; most small businesses convert in person or on the phone.",
    root_causes: ["Enquiries arrive across channels", "No tracking of source at first contact", "Tooling assumes an online funnel"],
    constraints: ["Must not annoy customers with surveys", "Must work for phone and walk-in business", "Must be cheap"],
    previous_attempts: ["Asking customers how they found you", "Discount codes per channel", "Web analytics on a site that is not the funnel"],
    research: ["Offline attribution", "Call tracking"],
    skills: ["Marketing analytics", "Data engineering", "Small business operations"],
    expected_outcome: "A per-channel cost per acquired customer the owner trusts enough to move budget on.",
    acceptance_criteria: "Attribution verified against a controlled spend change on one channel."
  }),
  mk({
    id: "P-0026", slug: "reconciling-supplier-invoices-against-deliveries",
    title: "Reconciling supplier invoices against deliveries by hand",
    short: "Every month someone matches paper against paper, and errors hide in the gap.",
    statement: [
      "A business orders goods, receives them with a delivery note, and later gets an invoice. Prices change, quantities differ, items are substituted. Matching the three by hand is slow, and the mistakes that survive are usually in the supplier's favour.",
      "The problem is reconciliation that tolerates messy documents, learns each supplier's habits, and flags the few lines a person genuinely needs to look at."
    ],
    category: "finance-admin", scope: "small-business", industry: "Retail and distribution", discipline: "Accounting operations",
    keywords: ["reconciliation", "invoices", "delivery notes", "accounts payable", "documents"],
    type: "business-problem",
    affected: "Small businesses and bookkeepers",
    impact: "Overpayment and lost credit notes accumulate quietly.",
    why_unsolved: "Documents arrive as photos, PDFs and paper, and each supplier formats them differently.",
    root_causes: ["Three documents per transaction", "Inconsistent formats", "No time to check line by line"],
    constraints: ["Must handle scans and photos", "Must not post entries without review", "Must keep an audit trail"],
    previous_attempts: ["Manual spreadsheet matching", "Accounting software imports", "Paying whatever the invoice says"],
    research: ["Document understanding", "Three-way match automation"],
    skills: ["Accounting", "Document AI", "Process design"],
    expected_outcome: "Most lines matched automatically, with exceptions presented with the evidence needed to decide in seconds.",
    acceptance_criteria: "Measured match rate and a review of every exception raised over a full month."
  }),
  mk({
    id: "P-0027", slug: "reporting-a-broken-streetlight-goes-nowhere",
    title: "Reporting a broken streetlight goes nowhere",
    short: "The citizen reports it, hears nothing, and reports it again next month.",
    statement: [
      "Public service reporting usually ends at submission. The person who reported a broken light, a blocked drain or a damaged pavement has no way to know whether it was received, assigned, scheduled or fixed, so they stop reporting and the agency loses its cheapest sensor.",
      "The problem is a visible loop: acknowledgement, an owner, a status the citizen can check, and a closing confirmation, without asking the citizen to create an account or install anything."
    ],
    category: "government-public", scope: "community", industry: "Public services", discipline: "Public administration",
    keywords: ["311", "municipal services", "ticketing", "civic tech", "transparency"],
    type: "social-problem",
    affected: "Residents and municipal maintenance teams",
    impact: "Unresponsive reporting erodes trust and delays small repairs that become expensive ones.",
    why_unsolved: "Agencies run internal work orders that were never designed to talk back to the reporter.",
    root_causes: ["Internal systems with no citizen-facing status", "No owner per report", "Reports duplicated across departments"],
    constraints: ["No app install required", "Must work on a cheap phone", "Must not expose reporter identity publicly"],
    previous_attempts: ["Phone hotlines", "Email inboxes", "Municipal apps with low adoption"],
    research: ["Civic reporting systems", "Service-level transparency"],
    skills: ["Public administration", "Software engineering", "Accessibility"],
    expected_outcome: "A report the citizen can follow to a verified fix, with the agency's backlog visible in aggregate.",
    acceptance_criteria: "Closed-loop reporting demonstrated end to end with real repairs and a public status history."
  }),
  mk({
    id: "P-0028", slug: "new-hires-cannot-find-answers-that-already-exist",
    title: "New hires cannot find answers that already exist inside the company",
    short: "The knowledge is in old tickets, chats and people's heads, and searching it is faster done by asking a colleague.",
    statement: [
      "Every organisation has answered the same questions many times. Those answers sit in closed tickets, chat threads and documents nobody maintains, so a new joiner interrupts a colleague instead of searching, and the interruption becomes the system.",
      "The problem is retrieval that is good enough to trust: correct, current, attributable to a source, and honest when the answer is not there."
    ],
    category: "education", scope: "enterprise", industry: "Any organisation", discipline: "Knowledge management",
    keywords: ["knowledge base", "onboarding", "retrieval", "internal search", "documentation"],
    type: "business-problem",
    affected: "New employees, support teams and the colleagues they interrupt",
    impact: "Slow onboarding and repeated answers are a direct drag on a company's capacity.",
    why_unsolved: "Documents go stale faster than they are written, and a wrong confident answer is worse than no answer.",
    root_causes: ["Knowledge is scattered", "Nobody owns freshness", "Search returns plausible but outdated pages"],
    constraints: ["Must respect access permissions per document", "Must cite its source", "Must admit uncertainty"],
    previous_attempts: ["Wikis", "Chat search", "Onboarding documents"],
    research: ["Retrieval-augmented generation", "Answer freshness scoring"],
    skills: ["Information retrieval", "Knowledge management", "Access control"],
    expected_outcome: "An internal search that answers routine questions with citations and reports its own coverage gaps.",
    acceptance_criteria: "Answer accuracy and freshness measured against a reviewed question set, with permissions verified."
  }),
  mk({
    id: "P-0029", slug: "changing-a-simple-appointment-means-waiting-on-hold",
    title: "Changing a simple appointment means waiting on hold",
    short: "A two-minute change costs half an hour of queueing because the only channel is a phone line.",
    statement: [
      "Rescheduling an appointment, confirming a delivery window or fixing a booking detail often requires a phone call, a queue and a person on the other side typing the same thing. The information needed to make the change is already known to both sides.",
      "The problem is a change flow that is available on the channel the person already uses, that writes back to the operator's system, and that does not create double bookings when two people act at once."
    ],
    category: "everyday-life", scope: "personal", industry: "Services", discipline: "Service design",
    keywords: ["appointments", "queueing", "self-service", "scheduling", "call centre"],
    type: "personal-problem",
    affected: "Anyone who needs to change a booking",
    impact: "Queues are a cost to the customer and a staffing cost to the provider.",
    why_unsolved: "Front-line systems are often closed to self-service channels, and operators fear double bookings more than queues.",
    root_causes: ["Systems of record without a safe write API", "Channel mismatch", "No conflict handling"],
    constraints: ["Must prevent double booking", "Must be accessible without an app", "Must escalate to a human cleanly"],
    previous_attempts: ["Phone-only changes", "Web forms that generate a callback", "Chatbots that cannot write back"],
    research: ["Appointment scheduling systems", "Concurrency-safe booking"],
    skills: ["Service design", "Systems integration", "Accessibility"],
    expected_outcome: "A self-service change that lands in the operator's system immediately, with conflicts handled visibly.",
    acceptance_criteria: "Measured queue reduction with zero double bookings over a trial period."
  })
];
