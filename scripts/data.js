// Realistic-shaped seed data for a fictional town called Ashgrove.
// Kept as plain data (not random generation at insert time) so the demo
// dataset is reproducible and the story behind the graph makes sense.

const neighborhoods = [
  { id: "hood-maple", name: "Maple Heights", city: "Ashgrove" },
  { id: "hood-riverside", name: "Riverside Commons", city: "Ashgrove" },
  { id: "hood-oldmill", name: "Old Mill District", city: "Ashgrove" },
  { id: "hood-birchwood", name: "Birchwood", city: "Ashgrove" },
  { id: "hood-harborview", name: "Harborview", city: "Ashgrove" },
  { id: "hood-sunset", name: "Sunset Terrace", city: "Ashgrove" },
];

const skills = [
  { id: "skill-bike-repair", name: "Bike Repair", category: "Home & Repair" },
  { id: "skill-carpentry", name: "Carpentry", category: "Home & Repair" },
  { id: "skill-plumbing-basics", name: "Basic Plumbing", category: "Home & Repair" },
  { id: "skill-electrical-basics", name: "Basic Electrical", category: "Home & Repair" },
  { id: "skill-sewing", name: "Sewing & Mending", category: "Home & Repair" },
  { id: "skill-furniture-restoration", name: "Furniture Restoration", category: "Home & Repair" },

  { id: "skill-web-dev", name: "Web Development", category: "Tech" },
  { id: "skill-phone-repair", name: "Phone Screen Repair", category: "Tech" },
  { id: "skill-computer-troubleshooting", name: "Computer Troubleshooting", category: "Tech" },
  { id: "skill-photo-editing", name: "Photo Editing", category: "Tech" },
  { id: "skill-3d-printing", name: "3D Printing", category: "Tech" },

  { id: "skill-guitar", name: "Guitar Lessons", category: "Creative" },
  { id: "skill-pottery", name: "Pottery", category: "Creative" },
  { id: "skill-watercolor", name: "Watercolor Painting", category: "Creative" },
  { id: "skill-photography", name: "Photography", category: "Creative" },
  { id: "skill-calligraphy", name: "Calligraphy", category: "Creative" },
  { id: "skill-woodcarving", name: "Woodcarving", category: "Creative" },

  { id: "skill-bread-baking", name: "Bread Baking", category: "Food" },
  { id: "skill-fermentation", name: "Fermentation & Pickling", category: "Food" },
  { id: "skill-cake-decorating", name: "Cake Decorating", category: "Food" },
  { id: "skill-canning", name: "Home Canning", category: "Food" },

  { id: "skill-yoga", name: "Yoga Instruction", category: "Wellness" },
  { id: "skill-massage", name: "Therapeutic Massage", category: "Wellness" },
  { id: "skill-meditation", name: "Meditation Coaching", category: "Wellness" },
  { id: "skill-nutrition", name: "Nutrition Planning", category: "Wellness" },

  { id: "skill-spanish", name: "Spanish Tutoring", category: "Language" },
  { id: "skill-mandarin", name: "Mandarin Tutoring", category: "Language" },
  { id: "skill-french", name: "French Tutoring", category: "Language" },
  { id: "skill-sign-language", name: "ASL Basics", category: "Language" },

  { id: "skill-vegetable-gardening", name: "Vegetable Gardening", category: "Garden" },
  { id: "skill-composting", name: "Composting", category: "Garden" },
  { id: "skill-beekeeping", name: "Backyard Beekeeping", category: "Garden" },
  { id: "skill-tree-pruning", name: "Tree Pruning", category: "Garden" },

  { id: "skill-pet-sitting", name: "Pet Sitting", category: "Care" },
  { id: "skill-elder-care-basics", name: "Elder Care Companionship", category: "Care" },
  { id: "skill-tax-help", name: "Basic Tax Filing Help", category: "Care" },
  { id: "skill-resume-writing", name: "Resume Writing", category: "Care" },
];

// level: "beginner" | "intermediate" | "expert"
// priority: "low" | "medium" | "high"
const people = [
  { id: "p-amara", name: "Amara Osei", hood: "hood-maple", bio: "Retired electrician, now fixes anything with a plug and a lot of patience.",
    offers: [{ skill: "skill-electrical-basics", level: "expert", since: "2019-03-01", description: "Rewiring, outlets, breaker panels — safety first." },
              { skill: "skill-bike-repair", level: "intermediate", since: "2021-06-01", description: "Flats, gears, brakes." }],
    wants: [{ skill: "skill-spanish", priority: "medium", description: "Want to talk to my daughter-in-law's family." },
            { skill: "skill-pottery", priority: "low", description: "Curious, never tried." }] },

  { id: "p-luca", name: "Luca Ferrante", hood: "hood-oldmill", bio: "Full-stack developer by day, sourdough obsessive by night.",
    offers: [{ skill: "skill-web-dev", level: "expert", since: "2016-01-15", description: "React, Node, can help you get a small site live." },
              { skill: "skill-bread-baking", level: "intermediate", since: "2022-02-01", description: "Sourdough starters and shaping." }],
    wants: [{ skill: "skill-carpentry", priority: "high", description: "Want to build a bookshelf that doesn't sag." },
            { skill: "skill-guitar", priority: "low", description: "Always wanted to learn." }] },

  { id: "p-devi", name: "Devi Ramachandran", hood: "hood-riverside", bio: "Yoga teacher and mother of two, mornings are for stretching, evenings for chaos.",
    offers: [{ skill: "skill-yoga", level: "expert", since: "2015-09-01", description: "Vinyasa and restorative, all levels." },
              { skill: "skill-meditation", level: "intermediate", since: "2018-01-01", description: "Simple breath-based practice." }],
    wants: [{ skill: "skill-tax-help", priority: "high", description: "Freelance taxes are a nightmare." },
            { skill: "skill-web-dev", priority: "medium", description: "Want a simple booking page for classes." }] },

  { id: "p-marcus", name: "Marcus Webb", hood: "hood-birchwood", bio: "Carpenter, builds sheds on weekends and complains about it happily.",
    offers: [{ skill: "skill-carpentry", level: "expert", since: "2012-05-01", description: "Furniture, shelving, small structures." },
              { skill: "skill-furniture-restoration", level: "intermediate", since: "2020-01-01", description: "Refinishing old pieces." }],
    wants: [{ skill: "skill-photography", priority: "medium", description: "Want decent photos of finished pieces to sell." },
            { skill: "skill-elder-care-basics", priority: "low", description: "Helping out with my father sometimes." }] },

  { id: "p-hana", name: "Hana Kobayashi", hood: "hood-harborview", bio: "Potter with a home studio, always has clay under her fingernails.",
    offers: [{ skill: "skill-pottery", level: "expert", since: "2014-04-01", description: "Wheel throwing and glazing, beginner-friendly." }],
    wants: [{ skill: "skill-3d-printing", priority: "medium", description: "Want to prototype glaze test tiles." },
            { skill: "skill-nutrition", priority: "low", description: "Trying to eat better around long studio days." }] },

  { id: "p-oren", name: "Oren Blackwood", hood: "hood-sunset", bio: "Software architect who grows more tomatoes than any two people can eat.",
    offers: [{ skill: "skill-vegetable-gardening", level: "expert", since: "2013-03-01", description: "Raised beds, companion planting, pest control." },
              { skill: "skill-computer-troubleshooting", level: "expert", since: "2005-01-01", description: "Slow laptops, weird errors, backups." }],
    wants: [{ skill: "skill-cake-decorating", priority: "low", description: "Daughter's birthday is coming up." },
            { skill: "skill-massage", priority: "medium", description: "Bad back from bending over garden beds." }] },

  { id: "p-priya", name: "Priya Nair", hood: "hood-maple", bio: "Massage therapist, believes everyone is one good stretch away from feeling better.",
    offers: [{ skill: "skill-massage", level: "expert", since: "2017-01-01", description: "Deep tissue and relaxation, in-home sessions." }],
    wants: [{ skill: "skill-electrical-basics", priority: "high", description: "My studio lighting keeps tripping the breaker." },
            { skill: "skill-french", priority: "low", description: "Trip to Montreal next year." }] },

  { id: "p-callum", name: "Callum Reyes", hood: "hood-riverside", bio: "High school Spanish teacher, tutors on the side for extra grocery money.",
    offers: [{ skill: "skill-spanish", level: "expert", since: "2011-08-01", description: "Conversational and grammar, any level." }],
    wants: [{ skill: "skill-bike-repair", priority: "medium", description: "Commuter bike needs constant babying." },
            { skill: "skill-photo-editing", priority: "low", description: "Want to clean up old family photos." }] },

  { id: "p-fatima", name: "Fatima Al-Sayed", hood: "hood-oldmill", bio: "Runs a small catering side-business, ferments everything she can find.",
    offers: [{ skill: "skill-fermentation", level: "expert", since: "2016-05-01", description: "Kimchi, sauerkraut, hot sauce." },
              { skill: "skill-canning", level: "intermediate", since: "2019-01-01", description: "Jams and pickles, water bath method." }],
    wants: [{ skill: "skill-resume-writing", priority: "high", description: "Trying to pivot to catering full time." },
            { skill: "skill-web-dev", priority: "medium", description: "Need an online menu and order form." }] },

  { id: "p-noah", name: "Noah Kessler", hood: "hood-birchwood", bio: "Repairs phones out of his garage, mostly for neighborhood teenagers.",
    offers: [{ skill: "skill-phone-repair", level: "expert", since: "2018-01-01", description: "Screens, batteries, water damage triage." },
              { skill: "skill-3d-printing", level: "intermediate", since: "2021-01-01", description: "Small parts, phone cases, brackets." }],
    wants: [{ skill: "skill-guitar", priority: "medium", description: "Want to learn for a friend's wedding." },
            { skill: "skill-composting", priority: "low", description: "Trying to cut down on garbage." }] },

  { id: "p-sofia", name: "Sofia Marchetti", hood: "hood-harborview", bio: "Freelance photographer, shoots weddings and, apparently, everyone's tomatoes.",
    offers: [{ skill: "skill-photography", level: "expert", since: "2015-01-01", description: "Portraits, events, product shots." },
              { skill: "skill-photo-editing", level: "expert", since: "2015-01-01", description: "Lightroom and Photoshop retouching." }],
    wants: [{ skill: "skill-carpentry", priority: "medium", description: "Need a proper backdrop stand." },
            { skill: "skill-meditation", priority: "low", description: "Wedding season is a lot." }] },

  { id: "p-ravi", name: "Ravi Chandran", hood: "hood-sunset", bio: "Retired accountant, does neighbors' taxes for the price of a coffee.",
    offers: [{ skill: "skill-tax-help", level: "expert", since: "2020-01-01", description: "Basic personal and small freelance returns." }],
    wants: [{ skill: "skill-vegetable-gardening", priority: "medium", description: "First year with a real backyard." },
            { skill: "skill-woodcarving", priority: "low", description: "Retirement hobby search." }] },

  { id: "p-yara", name: "Yara Haddad", hood: "hood-maple", bio: "Calligrapher who does wedding invitations and gets very serious about nib angles.",
    offers: [{ skill: "skill-calligraphy", level: "expert", since: "2017-01-01", description: "Modern and traditional scripts." },
              { skill: "skill-watercolor", level: "intermediate", since: "2019-01-01", description: "Loose florals, mostly self-taught." }],
    wants: [{ skill: "skill-web-dev", priority: "high", description: "Need a portfolio site badly." },
            { skill: "skill-yoga", priority: "low", description: "Hunched over a desk all day." }] },

  { id: "p-tomas", name: "Tomas Novak", hood: "hood-riverside", bio: "Beekeeper with three hives and opinions about honey you didn't ask for.",
    offers: [{ skill: "skill-beekeeping", level: "expert", since: "2014-01-01", description: "Starting a hive, harvesting, swarm handling." },
              { skill: "skill-composting", level: "intermediate", since: "2016-01-01", description: "Hot composting, troubleshooting smell issues." }],
    wants: [{ skill: "skill-furniture-restoration", priority: "low", description: "Inherited a rough old dresser." },
            { skill: "skill-mandarin", priority: "medium", description: "Business trip to Shanghai next spring." }] },

  { id: "p-elena", name: "Elena Popescu", hood: "hood-oldmill", bio: "Home baker who decorates cakes elaborate enough to make you nervous to cut them.",
    offers: [{ skill: "skill-cake-decorating", level: "expert", since: "2018-01-01", description: "Fondant, buttercream, tiered cakes." },
              { skill: "skill-bread-baking", level: "intermediate", since: "2020-01-01", description: "Enriched doughs, braided loaves." }],
    wants: [{ skill: "skill-photography", priority: "medium", description: "Cake photos never do them justice." },
            { skill: "skill-tax-help", priority: "high", description: "Side business taxes are confusing." }] },

  { id: "p-james", name: "James O'Connell", hood: "hood-birchwood", bio: "Plumber, semi-retired, still can't say no to a leaky faucet story.",
    offers: [{ skill: "skill-plumbing-basics", level: "expert", since: "2000-01-01", description: "Leaks, clogs, fixture swaps." }],
    wants: [{ skill: "skill-pet-sitting", priority: "medium", description: "Need someone reliable when we travel." },
            { skill: "skill-meditation", priority: "low", description: "Doctor's orders, mostly ignored." }] },

  { id: "p-grace", name: "Grace Kim", hood: "hood-harborview", bio: "Nutritionist who meal preps like it's a competitive sport.",
    offers: [{ skill: "skill-nutrition", level: "expert", since: "2019-01-01", description: "Meal planning, label reading, no fad diets." }],
    wants: [{ skill: "skill-sewing", priority: "low", description: "Want to hem my own clothes finally." },
            { skill: "skill-bike-repair", priority: "medium", description: "Old road bike needs a tune-up." }] },

  { id: "p-imani", name: "Imani Thabo", hood: "hood-sunset", bio: "ASL interpreter, teaches basics to anyone who asks twice.",
    offers: [{ skill: "skill-sign-language", level: "expert", since: "2013-01-01", description: "Everyday conversational ASL." }],
    wants: [{ skill: "skill-furniture-restoration", priority: "low", description: "Flea market finds pile up." },
            { skill: "skill-fermentation", priority: "medium", description: "Want to make my own hot sauce." }] },

  { id: "p-diego", name: "Diego Fuentes", hood: "hood-maple", bio: "Woodcarver, mostly spoons, occasionally something ambitious.",
    offers: [{ skill: "skill-woodcarving", level: "expert", since: "2015-01-01", description: "Spoon carving, relief carving basics." }],
    wants: [{ skill: "skill-computer-troubleshooting", priority: "high", description: "Laptop is basically a brick." },
            { skill: "skill-spanish", priority: "low", description: "Grandparents only speak Spanish." }] },

  { id: "p-mei", name: "Mei Lin", hood: "hood-riverside", bio: "Mandarin tutor and part-time tax preparer during the spring rush.",
    offers: [{ skill: "skill-mandarin", level: "expert", since: "2016-01-01", description: "Beginner to conversational." },
              { skill: "skill-tax-help", level: "intermediate", since: "2021-01-01", description: "Seasonal help, personal returns only." }],
    wants: [{ skill: "skill-guitar", priority: "low", description: "Something for evenings that isn't a screen." },
            { skill: "skill-pottery", priority: "medium", description: "Want a hobby with my hands." }] },

  { id: "p-samuel", name: "Samuel Ekwueme", hood: "hood-oldmill", bio: "Guitar teacher, plays in a very part-time blues band.",
    offers: [{ skill: "skill-guitar", level: "expert", since: "2010-01-01", description: "Beginner to intermediate, any genre." }],
    wants: [{ skill: "skill-phone-repair", priority: "high", description: "Cracked screen for three months now." },
            { skill: "skill-vegetable-gardening", priority: "low", description: "Apartment balcony ambitions." }] },

  { id: "p-nadia", name: "Nadia Petrova", hood: "hood-birchwood", bio: "Elder care companion, also somehow the block's unofficial dog walker.",
    offers: [{ skill: "skill-elder-care-basics", level: "expert", since: "2017-01-01", description: "Companionship, light housekeeping, errands." },
              { skill: "skill-pet-sitting", level: "intermediate", since: "2019-01-01", description: "Dogs and cats, overnight okay." }],
    wants: [{ skill: "skill-resume-writing", priority: "medium", description: "Looking to move into home health aide work." },
            { skill: "skill-yoga", priority: "low", description: "Sore back from lifting." }] },

  { id: "p-victor", name: "Victor Adeyemi", hood: "hood-harborview", bio: "HR manager who writes resumes for fun, which is a strange sentence to type.",
    offers: [{ skill: "skill-resume-writing", level: "expert", since: "2014-01-01", description: "Resumes, cover letters, LinkedIn cleanup." }],
    wants: [{ skill: "skill-massage", priority: "medium", description: "Desk job, bad posture, the usual." },
            { skill: "skill-bread-baking", priority: "low", description: "Stress relief, mostly." }] },

  { id: "p-wren", name: "Wren Sullivan", hood: "hood-sunset", bio: "Freelance seamstress, alters everything from prom dresses to work uniforms.",
    offers: [{ skill: "skill-sewing", level: "expert", since: "2012-01-01", description: "Alterations, mending, basic garment construction." }],
    wants: [{ skill: "skill-web-dev", priority: "medium", description: "Want a simple site to take booking requests." },
            { skill: "skill-composting", priority: "low", description: "Fabric scraps aside, food waste guilt." }] },

  { id: "p-benjamin", name: "Benjamin Cole", hood: "hood-maple", bio: "Retired teacher, tends a small orchard and prunes for half the block.",
    offers: [{ skill: "skill-tree-pruning", level: "expert", since: "2005-01-01", description: "Fruit trees, ornamentals, timing advice." }],
    wants: [{ skill: "skill-phone-repair", priority: "low", description: "Grandkids keep breaking their hand-me-downs." },
            { skill: "skill-meditation", priority: "medium", description: "Trying to slow down in retirement." }] },

  { id: "p-clara", name: "Clara Jensen", hood: "hood-riverside", bio: "French tutor, moved to Ashgrove three years ago and never left the book club.",
    offers: [{ skill: "skill-french", level: "expert", since: "2015-01-01", description: "Conversational, exam prep, kids welcome." }],
    wants: [{ skill: "skill-carpentry", priority: "low", description: "Bookshelves, always more bookshelves." },
            { skill: "skill-nutrition", priority: "medium", description: "New to cooking for one." }] },

  { id: "p-idris", name: "Idris Mensah", hood: "hood-oldmill", bio: "3D printing hobbyist who has strong opinions about nozzle temperatures.",
    offers: [{ skill: "skill-3d-printing", level: "expert", since: "2017-01-01", description: "Custom parts, prototypes, repairs." }],
    wants: [{ skill: "skill-woodcarving", priority: "low", description: "Wants to combine wood and printed parts." },
            { skill: "skill-elder-care-basics", priority: "medium", description: "Helping with an aging parent." }] },

  { id: "p-olivia", name: "Olivia Bennett", hood: "hood-birchwood", bio: "Watercolor painter who teaches a Sunday class in her garage.",
    offers: [{ skill: "skill-watercolor", level: "expert", since: "2013-01-01", description: "Landscapes and botanicals, beginner-friendly." }],
    wants: [{ skill: "skill-plumbing-basics", priority: "high", description: "Garage sink has been dripping for weeks." },
            { skill: "skill-sign-language", priority: "low", description: "New neighbor is Deaf, want to say more than hello." }] },

  { id: "p-hassan", name: "Hassan Farouk", hood: "hood-harborview", bio: "Bike mechanic, runs pop-up repair stands at the farmers market.",
    offers: [{ skill: "skill-bike-repair", level: "expert", since: "2011-01-01", description: "Everything short of frame welding." }],
    wants: [{ skill: "skill-calligraphy", priority: "low", description: "Wants to hand-letter market signage." },
            { skill: "skill-cake-decorating", priority: "medium", description: "Daughter wants to learn together." }] },

  { id: "p-lena", name: "Lena Ahlberg", hood: "hood-sunset", bio: "Meditation coach, ex-corporate, allergic to jargon now.",
    offers: [{ skill: "skill-meditation", level: "expert", since: "2018-01-01", description: "Stress-focused, secular, small groups okay." }],
    wants: [{ skill: "skill-tree-pruning", priority: "low", description: "Overgrown apple tree, mild panic." },
            { skill: "skill-web-dev", priority: "medium", description: "Simple class schedule page." }] },

  { id: "p-felix", name: "Felix Brandt", hood: "hood-maple", bio: "Amateur beekeeper's rival — grows heirloom vegetables and won't discuss yield with Oren.",
    offers: [{ skill: "skill-vegetable-gardening", level: "intermediate", since: "2020-01-01", description: "Heirloom tomatoes and peppers, raised beds." },
              { skill: "skill-composting", level: "expert", since: "2015-01-01", description: "Cold and hot composting, worm bins." }],
    wants: [{ skill: "skill-beekeeping", priority: "medium", description: "Pollination has been weak this year." },
            { skill: "skill-photography", priority: "low", description: "Wants better garden photos." }] },

  { id: "p-aisha", name: "Aisha Malik", hood: "hood-riverside", bio: "Pet sitter and dog trainer, has met every dog in a six-block radius.",
    offers: [{ skill: "skill-pet-sitting", level: "expert", since: "2016-01-01", description: "Dogs, cats, small pets, daily visits or overnight." }],
    wants: [{ skill: "skill-sewing", priority: "low", description: "Wants to make dog bandanas to sell." },
            { skill: "skill-nutrition", priority: "medium", description: "Trying to eat better between dog walks." }] },
];

// Directed trust edges (a -> b means a trusts / vouches for b) with a
// strength between 0 and 1. Deliberately not symmetric or fully connected —
// this is what makes multi-hop queries interesting rather than trivial.
const trust = [
  ["p-amara", "p-priya", 0.9, "2020-01-10"],
  ["p-amara", "p-luca", 0.6, "2021-04-01"],
  ["p-luca", "p-yara", 0.8, "2022-01-01"],
  ["p-luca", "p-oren", 0.7, "2021-09-01"],
  ["p-devi", "p-lena", 0.95, "2019-05-01"],
  ["p-devi", "p-grace", 0.7, "2020-11-01"],
  ["p-marcus", "p-james", 0.85, "2018-01-01"],
  ["p-marcus", "p-sofia", 0.6, "2022-06-01"],
  ["p-hana", "p-mei", 0.75, "2021-02-01"],
  ["p-hana", "p-diego", 0.65, "2020-08-01"],
  ["p-oren", "p-felix", 0.5, "2021-01-01"],
  ["p-oren", "p-ravi", 0.8, "2019-03-01"],
  ["p-priya", "p-amara", 0.9, "2020-01-10"],
  ["p-priya", "p-nadia", 0.7, "2021-07-01"],
  ["p-callum", "p-clara", 0.85, "2017-01-01"],
  ["p-callum", "p-mei", 0.6, "2022-02-01"],
  ["p-fatima", "p-elena", 0.9, "2019-01-01"],
  ["p-fatima", "p-idris", 0.55, "2022-04-01"],
  ["p-noah", "p-idris", 0.8, "2020-05-01"],
  ["p-noah", "p-samuel", 0.65, "2021-11-01"],
  ["p-sofia", "p-marcus", 0.6, "2022-06-01"],
  ["p-sofia", "p-hassan", 0.7, "2021-03-01"],
  ["p-ravi", "p-felix", 0.75, "2019-10-01"],
  ["p-yara", "p-clara", 0.6, "2022-08-01"],
  ["p-tomas", "p-felix", 0.9, "2016-01-01"],
  ["p-tomas", "p-benjamin", 0.7, "2018-04-01"],
  ["p-elena", "p-hassan", 0.65, "2021-05-01"],
  ["p-james", "p-olivia", 0.7, "2019-02-01"],
  ["p-grace", "p-aisha", 0.8, "2020-09-01"],
  ["p-imani", "p-nadia", 0.6, "2021-06-01"],
  ["p-diego", "p-victor", 0.55, "2022-01-01"],
  ["p-mei", "p-samuel", 0.7, "2020-03-01"],
  ["p-samuel", "p-noah", 0.65, "2021-11-01"],
  ["p-nadia", "p-victor", 0.85, "2018-06-01"],
  ["p-victor", "p-wren", 0.6, "2022-03-01"],
  ["p-wren", "p-benjamin", 0.7, "2019-09-01"],
  ["p-benjamin", "p-clara", 0.6, "2020-02-01"],
  ["p-clara", "p-lena", 0.75, "2019-12-01"],
  ["p-idris", "p-olivia", 0.6, "2021-08-01"],
  ["p-olivia", "p-hassan", 0.65, "2020-10-01"],
  ["p-hassan", "p-aisha", 0.8, "2019-04-01"],
  ["p-lena", "p-felix", 0.55, "2022-05-01"],
  ["p-felix", "p-oren", 0.7, "2020-01-01"],
  ["p-aisha", "p-devi", 0.9, "2018-03-01"],
];

// A subset of trust relationships that also resulted in a rated swap.
const swaps = [
  ["p-amara", "p-priya", "skill-electrical-basics", "2023-02-14", 5],
  ["p-luca", "p-yara", "skill-web-dev", "2023-05-20", 5],
  ["p-devi", "p-lena", "skill-yoga", "2022-11-03", 4],
  ["p-marcus", "p-james", "skill-carpentry", "2023-01-09", 5],
  ["p-hana", "p-mei", "skill-pottery", "2023-03-18", 5],
  ["p-oren", "p-ravi", "skill-vegetable-gardening", "2022-09-30", 4],
  ["p-callum", "p-clara", "skill-spanish", "2023-04-11", 5],
  ["p-fatima", "p-elena", "skill-fermentation", "2023-06-02", 4],
  ["p-noah", "p-idris", "skill-phone-repair", "2023-02-27", 5],
  ["p-tomas", "p-felix", "skill-beekeeping", "2022-08-15", 5],
  ["p-james", "p-olivia", "skill-plumbing-basics", "2023-07-01", 4],
  ["p-grace", "p-aisha", "skill-nutrition", "2023-01-22", 5],
  ["p-hassan", "p-aisha", "skill-bike-repair", "2023-05-05", 5],
  ["p-aisha", "p-devi", "skill-pet-sitting", "2022-12-12", 5],
];

module.exports = { neighborhoods, skills, people, trust, swaps };
