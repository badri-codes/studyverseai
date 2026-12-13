export type FormulaSeed = {
  id: string;
  subject: string;
  chapter: string;
  name: string;
  expression: string;
  meaning: string;
  trick: string;
  example: string;
};

export const FORMULAS: FormulaSeed[] = [
  { id: "m-quad", subject: "Mathematics", chapter: "Quadratic Equations", name: "Quadratic formula", expression: "x = (-b ± √(b² − 4ac)) / 2a", meaning: "Finds the roots of ax² + bx + c = 0.", trick: "Sing it: 'minus b, plus-minus root, b squared minus four a c, all over two a'.", example: "For x² − 5x + 6 = 0, a=1, b=−5, c=6 → x = 2 or 3." },
  { id: "m-disc", subject: "Mathematics", chapter: "Quadratic Equations", name: "Discriminant", expression: "D = b² − 4ac", meaning: "Tells how many real roots a quadratic has: D>0 two, D=0 one, D<0 none.", trick: "D for Decide how many roots.", example: "x² + 4x + 4 → D = 0, so one repeated root (−2)." },
  { id: "m-circle", subject: "Mathematics", chapter: "Circles", name: "Area of a circle", expression: "A = πr²", meaning: "Area enclosed by a circle of radius r.", trick: "Area = π × r × r. Pie are squared — pie are round!", example: "r = 7 cm → A = 49π ≈ 153.9 cm²." },
  { id: "m-pyth", subject: "Mathematics", chapter: "Triangles", name: "Pythagoras theorem", expression: "a² + b² = c²", meaning: "In a right triangle, the square of the hypotenuse equals the sum of squares of the other sides.", trick: "The longest side gets the lonely square.", example: "Legs 6 and 8 → c = √(36+64) = 10." },
  { id: "m-slope", subject: "Mathematics", chapter: "Coordinate Geometry", name: "Slope of a line", expression: "m = (y₂ − y₁) / (x₂ − x₁)", meaning: "Rise over run between two points.", trick: "Rise on top, run below — like climbing stairs.", example: "Through (1,2) and (3,6): m = 4/2 = 2." },
  { id: "m-ap", subject: "Mathematics", chapter: "Sequences", name: "nth term of an AP", expression: "aₙ = a + (n − 1)d", meaning: "Finds any term of an arithmetic progression with first term a and common difference d.", trick: "Start at a, then take (n−1) steps of size d.", example: "a=2, d=3, n=10 → 2 + 9×3 = 29." },
  { id: "m-sin", subject: "Mathematics", chapter: "Trigonometry", name: "Pythagorean identity", expression: "sin²θ + cos²θ = 1", meaning: "Always true for any angle θ; basis for many trig simplifications.", trick: "sine and cosine are a perfect pair that sums to one.", example: "If sinθ = 0.6 then cosθ = 0.8 (first quadrant)." },
  { id: "p-motion", subject: "Physics", chapter: "Motion", name: "First equation of motion", expression: "v = u + at", meaning: "Final velocity after acceleration a for time t.", trick: "Velocity = starting speed + gain.", example: "u=0, a=2 m/s², t=3 s → v = 6 m/s." },
  { id: "p-newton", subject: "Physics", chapter: "Laws of Motion", name: "Newton's second law", expression: "F = ma", meaning: "Net force equals mass times acceleration.", trick: "Force = mass × acceleration; double the mass, double the force.", example: "m=5 kg, a=4 m/s² → F=20 N." },
  { id: "p-work", subject: "Physics", chapter: "Work & Energy", name: "Work done", expression: "W = F·s·cosθ", meaning: "Work is force times displacement in the direction of force.", trick: "Only the part of force along motion counts.", example: "F=10 N, s=5 m, θ=0 → W=50 J." },
  { id: "p-ohm", subject: "Physics", chapter: "Current Electricity", name: "Ohm's law", expression: "V = IR", meaning: "Voltage equals current times resistance.", trick: "VIR — Voltage Is Resistance × current.", example: "I=2 A, R=5 Ω → V=10 V." },
  { id: "p-power", subject: "Physics", chapter: "Current Electricity", name: "Electrical power", expression: "P = VI = I²R = V²/R", meaning: "Rate at which electrical energy is used.", trick: "Power is Voltage × current; use the form with the values you know.", example: "V=10 V, I=2 A → P=20 W." },
  { id: "p-ke", subject: "Physics", chapter: "Work & Energy", name: "Kinetic energy", expression: "KE = ½mv²", meaning: "Energy of a moving object.", trick: "Half m v squared — speed is squared, so speed matters most.", example: "m=2 kg, v=3 m/s → KE=9 J." },
  { id: "c-mole", subject: "Chemistry", chapter: "Mole Concept", name: "Number of moles", expression: "n = m / M", meaning: "Moles equal mass divided by molar mass.", trick: "n = m over M; moles are the 'dozen' of chemistry.", example: "18 g of water (M=18) → 1 mole." },
  { id: "c-molarity", subject: "Chemistry", chapter: "Solutions", name: "Molarity", expression: "M = n / V(L)", meaning: "Concentration in moles of solute per litre of solution.", trick: "Moles on top, litres below.", example: "1 mol in 1 L → 1 M." },
  { id: "c-ph", subject: "Chemistry", chapter: "Acids & Bases", name: "pH", expression: "pH = −log[H⁺]", meaning: "Lower pH means more acidic; 7 is neutral.", trick: "pH 7 is heaven (neutral); below 7 is acidic, above is basic.", example: "[H⁺]=10⁻³ M → pH 3 (acidic)." },
  { id: "c-gas", subject: "Chemistry", chapter: "Gases", name: "Ideal gas equation", expression: "PV = nRT", meaning: "Relates pressure, volume, moles and temperature.", trick: "P V = n R T — 'Puppies Value nice Riddles Too'.", example: "1 mol at 273 K and 1 atm occupies 22.4 L." },
  { id: "c-yield", subject: "Chemistry", chapter: "Stoichiometry", name: "Percentage yield", expression: "% yield = (actual / theoretical) × 100", meaning: "How much product you actually got versus the maximum possible.", trick: "Actual over theoretical, then percent it.", example: "Got 8 g of 10 g possible → 80%." },
  { id: "c-avog", subject: "Chemistry", chapter: "Mole Concept", name: "Avogadro's number", expression: "N = n × 6.022 × 10²³", meaning: "Number of particles in n moles of a substance.", trick: "One mole always carries 6.022 × 10²³ friends.", example: "0.5 mol → 3.011 × 10²³ particles." },
  { id: "b-photo", subject: "Biology", chapter: "Photosynthesis", name: "Photosynthesis equation", expression: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂", meaning: "Plants convert carbon dioxide and water into glucose and oxygen using light.", trick: "Six of each in, sugar and six oxygen out.", example: "Requires light energy captured by chlorophyll." },
  { id: "b-mag", subject: "Biology", chapter: "Cell Biology", name: "Magnification", expression: "Magnification = image size / actual size", meaning: "How many times larger a specimen appears under a microscope.", trick: "Image on top, actual underneath; keep units the same.", example: "Image 20 mm, actual 0.2 mm → ×100." },
  { id: "b-bmi", subject: "Biology", chapter: "Health", name: "Body Mass Index", expression: "BMI = mass(kg) / height(m)²", meaning: "A rough screening measure of body weight relative to height.", trick: "Kilograms over metres squared.", example: "60 kg, 1.6 m → BMI ≈ 23.4." },
  { id: "b-cardiac", subject: "Biology", chapter: "Circulation", name: "Cardiac output", expression: "CO = heart rate × stroke volume", meaning: "Blood pumped by the heart per minute.", trick: "Beats per minute × blood per beat.", example: "70 bpm × 70 mL ≈ 4.9 L/min." },
  { id: "b-resp", subject: "Biology", chapter: "Respiration", name: "Aerobic respiration", expression: "C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + energy", meaning: "Releasing energy from glucose using oxygen.", trick: "Reverse of photosynthesis — the plant's recipe backwards.", example: "Occurs mainly in mitochondria." },
  { id: "b-sa", subject: "Biology", chapter: "Exchange Surfaces", name: "Surface area to volume ratio", expression: "SA:V = surface area / volume", meaning: "Smaller organisms have a larger ratio, aiding exchange.", trick: "As size grows, volume grows faster than surface.", example: "A 1 cm cube has SA:V = 6:1." },
  { id: "cs-binary", subject: "Computer Science", chapter: "Number Systems", name: "Binary place values", expression: "N = Σ bitᵢ × 2ⁱ", meaning: "Converts binary digits to decimal using powers of two.", trick: "Read right to left: 1, 2, 4, 8, 16, 32…", example: "1010₂ = 8 + 2 = 10." },
  { id: "cs-image", subject: "Computer Science", chapter: "Data Representation", name: "Image file size", expression: "size = width × height × colour depth (bits)", meaning: "Uncompressed bitmap size before headers.", trick: "Pixels × bits per pixel, then divide by 8 for bytes.", example: "100×100 at 24-bit = 240,000 bits = 30 KB." },
  { id: "cs-sound", subject: "Computer Science", chapter: "Data Representation", name: "Sound file size", expression: "size = sample rate × duration × bit depth × channels", meaning: "Storage needed for uncompressed digital audio.", trick: "Samples per second × seconds × bits × channels.", example: "44,100 × 60 × 16 × 2 ≈ 10.6 MB per minute." },
  { id: "cs-compress", subject: "Computer Science", chapter: "Compression", name: "Compression ratio", expression: "ratio = original size / compressed size", meaning: "How many times smaller a file became.", trick: "Original on top, compressed below.", example: "10 MB → 2 MB = 5:1." },
  { id: "cs-bandwidth", subject: "Computer Science", chapter: "Networks", name: "Download time", expression: "time = file size / transfer rate", meaning: "Approximate time to transfer data.", trick: "Keep bits and bytes straight — divide by 8 when needed.", example: "80 MB at 20 Mbps ≈ 32 s." },
];

export type QuestionSeed = {
  id: string;
  subject: string;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

export const QUESTIONS: QuestionSeed[] = [
  { id: "q-m1", subject: "Mathematics", topic: "Quadratic Equations", difficulty: "easy", prompt: "What are the roots of x² − 5x + 6 = 0?", options: ["1 and 6", "2 and 3", "−2 and −3", "5 and 6"], answer: 1, explanation: "Factorise: (x−2)(x−3)=0, so x=2 or x=3." },
  { id: "q-m2", subject: "Mathematics", topic: "Quadratic Equations", difficulty: "medium", prompt: "The discriminant of x² + 4x + 4 = 0 is:", options: ["0", "4", "8", "16"], answer: 0, explanation: "D = b² − 4ac = 16 − 16 = 0, so there is one repeated real root." },
  { id: "q-m3", subject: "Mathematics", topic: "Trigonometry", difficulty: "easy", prompt: "sin²θ + cos²θ equals:", options: ["0", "1", "2sinθ", "tanθ"], answer: 1, explanation: "This Pythagorean identity holds for every angle θ." },
  { id: "q-m4", subject: "Mathematics", topic: "Circles", difficulty: "easy", prompt: "Area of a circle with radius 3 cm:", options: ["6π cm²", "9π cm²", "3π cm²", "12π cm²"], answer: 1, explanation: "A = πr² = π × 3² = 9π cm²." },
  { id: "q-m5", subject: "Mathematics", topic: "Coordinate Geometry", difficulty: "medium", prompt: "Slope of the line through (1, 2) and (3, 6):", options: ["1/2", "2", "4", "−2"], answer: 1, explanation: "m = (6−2)/(3−1) = 4/2 = 2." },
  { id: "q-m6", subject: "Mathematics", topic: "Sequences", difficulty: "medium", prompt: "10th term of an AP with a=2, d=3:", options: ["27", "29", "30", "32"], answer: 1, explanation: "aₙ = a + (n−1)d = 2 + 9×3 = 29." },
  { id: "q-m7", subject: "Mathematics", topic: "Triangles", difficulty: "easy", prompt: "A right triangle has legs 6 and 8. The hypotenuse is:", options: ["9", "10", "12", "14"], answer: 1, explanation: "√(6²+8²) = √100 = 10." },
  { id: "q-m8", subject: "Mathematics", topic: "Algebra", difficulty: "easy", prompt: "Expand (a + b)²:", options: ["a² + b²", "a² + 2ab + b²", "a² − 2ab + b²", "2a + 2b"], answer: 1, explanation: "(a+b)(a+b) = a² + ab + ab + b²." },
  { id: "q-m9", subject: "Mathematics", topic: "Probability", difficulty: "medium", prompt: "Probability of two heads when flipping a fair coin twice:", options: ["1/2", "1/3", "1/4", "3/4"], answer: 2, explanation: "Independent events: ½ × ½ = ¼." },
  { id: "q-p1", subject: "Physics", topic: "Units", difficulty: "easy", prompt: "The SI unit of force is the:", options: ["joule", "newton", "pascal", "watt"], answer: 1, explanation: "1 N is the force that gives 1 kg an acceleration of 1 m/s²." },
  { id: "q-p2", subject: "Physics", topic: "Motion", difficulty: "easy", prompt: "u=0, a=2 m/s², t=3 s. Final velocity?", options: ["3 m/s", "5 m/s", "6 m/s", "9 m/s"], answer: 2, explanation: "v = u + at = 0 + 2×3 = 6 m/s." },
  { id: "q-p3", subject: "Physics", topic: "Laws of Motion", difficulty: "easy", prompt: "Force on 5 kg accelerating at 4 m/s²:", options: ["1.25 N", "9 N", "20 N", "40 N"], answer: 2, explanation: "F = ma = 5 × 4 = 20 N." },
  { id: "q-p4", subject: "Physics", topic: "Current Electricity", difficulty: "easy", prompt: "Current 2 A through 5 Ω. Voltage?", options: ["2.5 V", "7 V", "10 V", "25 V"], answer: 2, explanation: "V = IR = 2 × 5 = 10 V." },
  { id: "q-p5", subject: "Physics", topic: "Work & Energy", difficulty: "medium", prompt: "Work done by a force perpendicular to displacement is:", options: ["maximum", "zero", "negative", "equal to force"], answer: 1, explanation: "cos 90° = 0, so W = Fs cosθ = 0." },
  { id: "q-p6", subject: "Physics", topic: "Light", difficulty: "easy", prompt: "Speed of light in vacuum is about:", options: ["3 × 10⁶ m/s", "3 × 10⁸ m/s", "3 × 10¹⁰ m/s", "300 m/s"], answer: 1, explanation: "3 × 10⁸ m/s (about 300,000 km/s)." },
  { id: "q-p7", subject: "Physics", topic: "Current Electricity", difficulty: "easy", prompt: "Two 2 Ω and 3 Ω resistors in series give:", options: ["1.2 Ω", "2.5 Ω", "5 Ω", "6 Ω"], answer: 2, explanation: "Series resistances add: 2 + 3 = 5 Ω." },
  { id: "q-p8", subject: "Physics", topic: "Work & Energy", difficulty: "easy", prompt: "Kinetic energy of 2 kg moving at 3 m/s:", options: ["6 J", "9 J", "12 J", "18 J"], answer: 1, explanation: "KE = ½mv² = ½ × 2 × 9 = 9 J." },
  { id: "q-p9", subject: "Physics", topic: "Electricity", difficulty: "easy", prompt: "Power equals:", options: ["V/I", "VI", "IR", "V+I"], answer: 1, explanation: "P = VI (also I²R or V²/R)." },
  { id: "q-c1", subject: "Chemistry", topic: "Mole Concept", difficulty: "easy", prompt: "How many moles are in 18 g of water (M = 18 g/mol)?", options: ["0.5", "1", "18", "36"], answer: 1, explanation: "n = m/M = 18/18 = 1 mole." },
  { id: "q-c2", subject: "Chemistry", topic: "Acids & Bases", difficulty: "easy", prompt: "pH of a neutral solution at 25 °C:", options: ["0", "5", "7", "14"], answer: 2, explanation: "Pure water has [H⁺] = 10⁻⁷ M, so pH = 7." },
  { id: "q-c3", subject: "Chemistry", topic: "Mole Concept", difficulty: "easy", prompt: "Avogadro's number is approximately:", options: ["6.022 × 10²³", "3.14 × 10⁸", "9.8 × 10²", "1.6 × 10⁻¹⁹"], answer: 0, explanation: "One mole contains 6.022 × 10²³ particles." },
  { id: "q-c4", subject: "Chemistry", topic: "Bonding", difficulty: "medium", prompt: "Sodium chloride is held together by:", options: ["covalent bonds", "ionic bonds", "metallic bonds", "hydrogen bonds"], answer: 1, explanation: "Na⁺ and Cl⁻ ions attract electrostatically in an ionic lattice." },
  { id: "q-c5", subject: "Chemistry", topic: "Solutions", difficulty: "medium", prompt: "1 mole of solute dissolved in 1 L of solution is:", options: ["0.1 M", "1 M", "10 M", "100 M"], answer: 1, explanation: "Molarity = moles/litres = 1/1 = 1 M." },
  { id: "q-c6", subject: "Chemistry", topic: "Gases", difficulty: "easy", prompt: "The ideal gas equation is:", options: ["PV = nRT", "P = V/nR", "P/V = nT", "PV = mT"], answer: 0, explanation: "Pressure × volume = moles × gas constant × temperature." },
  { id: "q-c7", subject: "Chemistry", topic: "Atomic Structure", difficulty: "easy", prompt: "Atomic number equals the number of:", options: ["neutrons", "protons", "protons + neutrons", "electrons + neutrons"], answer: 1, explanation: "Atomic number is the proton count and defines the element." },
  { id: "q-c8", subject: "Chemistry", topic: "Redox", difficulty: "medium", prompt: "Oxidation is the:", options: ["gain of electrons", "loss of electrons", "loss of protons", "gain of neutrons"], answer: 1, explanation: "OIL RIG: Oxidation Is Loss, Reduction Is Gain of electrons." },
  { id: "q-c9", subject: "Chemistry", topic: "Acids & Bases", difficulty: "easy", prompt: "A solution with pH 3 is:", options: ["acidic", "neutral", "basic", "impossible"], answer: 0, explanation: "pH below 7 is acidic; lower means more acidic." },
  { id: "q-b1", subject: "Biology", topic: "Photosynthesis", difficulty: "easy", prompt: "Which gas is released during photosynthesis?", options: ["carbon dioxide", "nitrogen", "oxygen", "hydrogen"], answer: 2, explanation: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂." },
  { id: "q-b2", subject: "Biology", topic: "Cell Biology", difficulty: "easy", prompt: "Which organelle is the 'powerhouse of the cell'?", options: ["nucleus", "mitochondria", "ribosome", "vacuole"], answer: 1, explanation: "Mitochondria carry out aerobic respiration to release energy." },
  { id: "q-b3", subject: "Biology", topic: "Genetics", difficulty: "easy", prompt: "In DNA, adenine pairs with:", options: ["guanine", "cytosine", "thymine", "uracil"], answer: 2, explanation: "A–T and G–C are the complementary base pairs in DNA." },
  { id: "q-b4", subject: "Biology", topic: "Genetics", difficulty: "easy", prompt: "A normal human body cell has how many chromosomes?", options: ["23", "44", "46", "48"], answer: 2, explanation: "23 pairs = 46 chromosomes." },
  { id: "q-b5", subject: "Biology", topic: "Circulation", difficulty: "easy", prompt: "Which protein carries oxygen in blood?", options: ["albumin", "hemoglobin", "insulin", "fibrin"], answer: 1, explanation: "Haemoglobin binds oxygen in red blood cells." },
  { id: "q-b6", subject: "Biology", topic: "Photosynthesis", difficulty: "easy", prompt: "Photosynthesis happens in the:", options: ["mitochondria", "chloroplast", "nucleus", "ribosome"], answer: 1, explanation: "Chloroplasts contain chlorophyll that captures light energy." },
  { id: "q-b7", subject: "Biology", topic: "Human Body", difficulty: "easy", prompt: "The largest organ of the human body is the:", options: ["liver", "brain", "skin", "lungs"], answer: 2, explanation: "Skin is the largest organ by surface area and weight." },
  { id: "q-b8", subject: "Biology", topic: "Homeostasis", difficulty: "medium", prompt: "Insulin is produced by the:", options: ["liver", "pancreas", "kidney", "thyroid"], answer: 1, explanation: "Beta cells of the pancreas release insulin to lower blood glucose." },
  { id: "q-b9", subject: "Biology", topic: "Circulation", difficulty: "medium", prompt: "Red blood cells are shaped like:", options: ["cubes", "biconcave discs", "spheres", "long tubes"], answer: 1, explanation: "The biconcave shape increases surface area for oxygen exchange." },
  { id: "q-cs1", subject: "Computer Science", topic: "Number Systems", difficulty: "easy", prompt: "Binary 1010 equals which decimal number?", options: ["8", "10", "12", "20"], answer: 1, explanation: "1×8 + 0×4 + 1×2 + 0×1 = 10." },
  { id: "q-cs2", subject: "Computer Science", topic: "Web", difficulty: "easy", prompt: "HTML stands for:", options: ["HyperText Markup Language", "High Tech Modern Language", "HyperTool Multi Language", "Home Text Markup Link"], answer: 0, explanation: "HTML structures content on the web." },
  { id: "q-cs3", subject: "Computer Science", topic: "Programming", difficulty: "easy", prompt: "Which loop repeats while a condition remains true?", options: ["for", "while", "switch", "if"], answer: 1, explanation: "A while loop checks its condition before each iteration." },
  { id: "q-cs4", subject: "Computer Science", topic: "Data Representation", difficulty: "easy", prompt: "A bit can hold:", options: ["0 or 1", "0 to 9", "a letter", "any number"], answer: 0, explanation: "A bit is binary: 0 or 1." },
  { id: "q-cs5", subject: "Computer Science", topic: "Data Representation", difficulty: "easy", prompt: "1 byte equals:", options: ["2 bits", "4 bits", "8 bits", "16 bits"], answer: 2, explanation: "8 bits make one byte." },
  { id: "q-cs6", subject: "Computer Science", topic: "Web", difficulty: "easy", prompt: "CSS is mainly used to:", options: ["store data", "style web pages", "run servers", "compile code"], answer: 1, explanation: "CSS controls layout, colours, fonts and visual presentation." },
  { id: "q-cs7", subject: "Computer Science", topic: "Algorithms", difficulty: "medium", prompt: "An algorithm is best described as:", options: ["a programming language", "a step-by-step method to solve a problem", "a type of computer", "a database"], answer: 1, explanation: "An algorithm is a finite sequence of clear steps." },
  { id: "q-cs8", subject: "Computer Science", topic: "Databases", difficulty: "medium", prompt: "SQL SELECT is used to:", options: ["delete a database", "retrieve data", "style pages", "compile code"], answer: 1, explanation: "SELECT queries read rows from tables." },
  { id: "q-cs9", subject: "Computer Science", topic: "Algorithms", difficulty: "hard", prompt: "Time complexity of binary search on a sorted array:", options: ["O(1)", "O(n)", "O(log n)", "O(n²)"], answer: 2, explanation: "Each step halves the search range, giving O(log n)." },
];

export const LIFE_PROBLEMS = [
  {
    key: "phone-addiction", title: "Phone Addiction", icon: "Smartphone", accent: "violet",
    subtitle: "Turn the scroll into a choice, not a reflex.",
    why: "Short-form feeds are engineered to keep you pulling to refresh. Your brain isn't broken — the loop is just very well designed.",
    dailyChallenge: "Keep your phone outside arm's reach for one 25-minute focus block.",
    tips: ["Set a daily screen-time budget and check it at 8pm.", "Move social apps off your home screen.", "Use grayscale mode after your study cut-off."],
  },
  {
    key: "late-sleeping", title: "Late Sleeping", icon: "Moon", accent: "indigo",
    subtitle: "Build a wind-down your brain actually enjoys.",
    why: "Screens and late caffeine delay melatonin. A repeating wind-down cue helps your body expect sleep.",
    dailyChallenge: "Start a 20-minute no-screens wind-down before your target bedtime.",
    tips: ["Pick a bedtime you can hit 5 nights a week.", "Dim lights and stop caffeine after 4pm.", "Charge your phone outside the bedroom."],
  },
  {
    key: "waking-late", title: "Waking Up Late", icon: "Sunrise", accent: "amber",
    subtitle: "Win the first ten minutes of your day.",
    why: "Snoozing fragments sleep and makes you groggier. A consistent wake time anchors your body clock.",
    dailyChallenge: "Put your alarm across the room and get up at the first ring.",
    tips: ["Keep the same wake time even on weekends.", "Get daylight within 20 minutes of waking.", "Prepare tomorrow's clothes and bag tonight."],
  },
  {
    key: "skipping-breakfast", title: "Skipping Breakfast", icon: "Coffee", accent: "orange",
    subtitle: "Fuel your brain before your first class.",
    why: "Long overnight fasts can make focus and mood wobble mid-morning. A simple breakfast smooths the landing.",
    dailyChallenge: "Eat one protein + one fruit before your first study block.",
    tips: ["Prep overnight oats or fruit the night before.", "Keep a grab-and-go option in your bag.", "Start with water if solid food feels heavy."],
  },
  {
    key: "less-water", title: "Drinking Less Water", icon: "Droplets", accent: "cyan",
    subtitle: "Small sips, steady focus.",
    why: "Even mild dehydration can feel like tiredness or a headache. Students often confuse thirst with snack cravings.",
    dailyChallenge: "Finish one full water bottle before your afternoon study session.",
    tips: ["Keep a bottle on your desk, not in your bag.", "Drink a glass with every meal.", "Pair sips with each Pomodoro break."],
  },
  {
    key: "no-study-plan", title: "No Study Plan", icon: "CalendarRange", accent: "violet",
    subtitle: "From chaos to a realistic weekly rhythm.",
    why: "Without a plan, urgent-but-small tasks crowd out important learning. A schedule makes study decisions automatic.",
    dailyChallenge: "Generate one planner week and complete the first block.",
    tips: ["Plan for 70% of your free time, not 100%.", "Put revision before new topics in exam weeks.", "Leave one buffer block each day."],
  },
  {
    key: "forgetting-formulas", title: "Forgetting Formulas", icon: "Sigma", accent: "blue",
    subtitle: "Remember by retrieving, not re-reading.",
    why: "Memory strengthens each time you pull a formula out of your head. Rereading feels productive but is much weaker.",
    dailyChallenge: "Review 5 Formula Vault cards without looking first.",
    tips: ["Use active recall, then check the answer.", "Review formulas at spaced intervals.", "Attach a silly story or rhyme to tricky ones."],
  },
  {
    key: "exam-stress", title: "Exam Stress", icon: "HeartPulse", accent: "rose",
    subtitle: "Calm body first, then the page.",
    why: "Stress narrows attention and working memory. Slow breathing signals your nervous system that you are safe.",
    dailyChallenge: "Do 2 minutes of 4-4-6 breathing before a practice test.",
    tips: ["Break revision into small, finishable chunks.", "Write worries down before studying.", "Practice under timed conditions to reduce surprises."],
  },
  {
    key: "procrastination", title: "Procrastination", icon: "Timer", accent: "amber",
    subtitle: "The five-minute trick beats motivation.",
    why: "Starting is the hardest part; once begun, the task feels smaller. Waiting to 'feel ready' keeps the loop alive.",
    dailyChallenge: "Set a 5-minute timer and open the exact page you're avoiding.",
    tips: ["Define the tiniest first action.", "Use a 25/5 focus cycle.", "Remove one friction point before you start."],
  },
  {
    key: "pocket-money", title: "Pocket Money Tracking", icon: "Wallet", accent: "emerald",
    subtitle: "Know where your money goes, gently.",
    why: "Small untracked spends add up quietly. Awareness alone usually changes spending without any strict budget.",
    dailyChallenge: "Log every spend today, including the tiny ones.",
    tips: ["Log spending right after it happens.", "Set a weekly fun-money cap.", "Save a fixed slice the day you receive money."],
  },
  {
    key: "mood-swings", title: "Mood Swings", icon: "CloudSun", accent: "sky",
    subtitle: "Name it to tame it.",
    why: "Labelling an emotion reduces its intensity. Journaling helps you spot patterns across sleep, food and study load.",
    dailyChallenge: "Write one sentence: 'I feel ___ because ___.'",
    tips: ["Rate mood 1–5 daily and note the trigger.", "Protect sleep and meals on hard days.", "Talk to a trusted adult if low mood persists."],
  },
  {
    key: "no-exercise", title: "No Exercise Routine", icon: "Activity", accent: "lime",
    subtitle: "Movement is a study tool.",
    why: "Short movement breaks improve blood flow, mood and attention. You do not need a gym or a full hour.",
    dailyChallenge: "Do 3 minutes of movement every study break.",
    tips: ["Attach movement to an existing habit.", "Walk during a phone call.", "Schedule one longer activity weekly."],
  },
  {
    key: "no-reading", title: "No Reading Habit", icon: "BookOpen", accent: "amber",
    subtitle: "Ten pages at a time.",
    why: "Reading stamina grows with tiny daily reps. Choosing enjoyable material makes the habit stick.",
    dailyChallenge: "Read 10 pages of anything you enjoy.",
    tips: ["Keep a book where you sit idle.", "Track a reading streak, not pages.", "Swap 15 minutes of scrolling for reading."],
  },
  {
    key: "messy-notes", title: "Messy Notes", icon: "NotebookPen", accent: "violet",
    subtitle: "One home for every subject.",
    why: "Scattered notes create re-learning. A simple subject/chapter structure makes revision dramatically faster.",
    dailyChallenge: "Move today's notes into the correct subject notebook.",
    tips: ["Title notes with subject + chapter + date.", "Summarise in your own words.", "Use the Notes Organiser weekly."],
  },
  {
    key: "low-confidence", title: "Low Confidence", icon: "Sparkles", accent: "fuchsia",
    subtitle: "Evidence beats affirmations.",
    why: "Confidence grows from small completed promises to yourself — not from pretending you feel great.",
    dailyChallenge: "Write down one thing you understood today that you didn't yesterday.",
    tips: ["Keep an evidence log of wins.", "Compare yourself to last month.", "Attempt questions before feeling ready."],
  },
  {
    key: "goal-tracking", title: "Goal Tracking", icon: "Target", accent: "blue",
    subtitle: "Make progress visible.",
    why: "Vague goals are hard to act on. A metric and a deadline turn intention into a next step.",
    dailyChallenge: "Add one goal and log progress toward it.",
    tips: ["Use numbers, not 'study more'.", "Review goals weekly.", "Shrink a big goal to a 7-day version."],
  },
  {
    key: "bad-posture", title: "Bad Study Posture", icon: "Armchair", accent: "teal",
    subtitle: "Sit tall, breathe easy.",
    why: "Sustained slumped posture restricts breathing and causes neck and back strain that distracts you.",
    dailyChallenge: "Reset your desk height and screen at eye level.",
    tips: ["Feet flat, hips at 90°, screen at eye level.", "Stand and stretch each break.", "Keep shoulders relaxed, not raised."],
  },
  {
    key: "missed-revisions", title: "Missed Revisions", icon: "RotateCcw", accent: "indigo",
    subtitle: "Let the system remember for you.",
    why: "Revision gets postponed because it has no fixed slot. A scheduler turns it into a small daily queue.",
    dailyChallenge: "Clear today's due Formula Vault reviews.",
    tips: ["Revise in short, frequent sessions.", "Review at 1, 3, 7 and 21 days.", "Use the planner's revision blocks."],
  },
  {
    key: "notifications", title: "Distracting Notifications", icon: "BellOff", accent: "rose",
    subtitle: "Quiet the noise, keep the essentials.",
    why: "Every buzz pulls attention, and refocusing takes minutes. Batching notifications protects deep work.",
    dailyChallenge: "Turn off all non-essential notifications for one study block.",
    tips: ["Use Do Not Disturb during focus sessions.", "Keep calls and alarms allowed.", "Check messages only at planned breaks."],
  },
  {
    key: "wasted-weekends", title: "Wasted Weekends", icon: "PartyPopper", accent: "pink",
    subtitle: "Rest with intention, not by accident.",
    why: "A weekend with no shape drifts. A light plan with real rest protects both recovery and Monday momentum.",
    dailyChallenge: "Plan one study block and one thing you'll enjoy this weekend.",
    tips: ["Pick one main academic goal per weekend.", "Schedule rest and social time too.", "Do the hardest block before noon."],
  },
] as const;

export const LIFE_MAP = Object.fromEntries(LIFE_PROBLEMS.map((p) => [p.key, p]));

export const ACHIEVEMENTS = [
  { key: "first-steps", name: "First Steps", description: "Complete onboarding and set up your universe.", icon: "Rocket" },
  { key: "first-focus", name: "Deep Diver", description: "Finish your first focus session.", icon: "Timer" },
  { key: "focus-10", name: "Focus Machine", description: "Complete 10 focus sessions.", icon: "Zap" },
  { key: "streak-3", name: "On a Roll", description: "Study 3 days in a row.", icon: "Flame" },
  { key: "streak-7", name: "Unstoppable", description: "Keep a 7-day study streak.", icon: "Crown" },
  { key: "quiz-perfect", name: "Flawless", description: "Score 100% in any quiz.", icon: "Target" },
  { key: "game-5", name: "Arena Regular", description: "Finish 5 study games.", icon: "Gamepad2" },
  { key: "notes-5", name: "Note Architect", description: "Create 5 organised notes.", icon: "NotebookPen" },
  { key: "formula-10", name: "Formula Keeper", description: "Master 10 formulas.", icon: "Sigma" },
  { key: "level-5", name: "Rising Star", description: "Reach level 5.", icon: "Star" },
  { key: "plan-week", name: "Architect", description: "Generate a full study plan.", icon: "CalendarRange" },
] as const;

export const ACHIEVEMENT_MAP = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.key, a]));

export const SUBJECT_PRESETS = [
  "Mathematics", "Physics", "Chemistry", "Biology", "English", "Computer Science",
  "History", "Geography", "Economics", "Accountancy", "Business Studies", "Psychology",
  "Political Science", "Environmental Science", "Hindi", "French", "Spanish", "Art",
];

export const BOARDS = [
  "CBSE", "ICSE / ISC", "State Board", "IB", "Cambridge IGCSE / A Level", "University", "Other",
];

export const LANGUAGES = ["English", "Hindi", "Bengali", "Marathi", "Telugu", "Tamil", "Gujarati", "Kannada", "Malayalam", "Punjabi", "Urdu", "French", "Spanish"];

export const MUSIC_STYLES = [
  { key: "rap", name: "Rap", description: "Punchy, rhythmic bars for fast recall.", emoji: "🎤" },
  { key: "pop", name: "Pop", description: "Catchy hooks you can hum in the exam hall.", emoji: "🎧" },
  { key: "motivational", name: "Motivational", description: "Uplifting anthem energy for hard topics.", emoji: "🔥" },
  { key: "slow", name: "Slow Learning", description: "Calm paced lines with breathing space.", emoji: "🌙" },
  { key: "rhyme", name: "Rhyming Song", description: "AABB rhymes that stick like glue.", emoji: "🎵" },
  { key: "jingle", name: "Memory Jingle", description: "Short, repeatable 8-line earworm.", emoji: "✨" },
] as const;

export const EXPLAIN_MODES = [
  { key: "simple", label: "Explain simply", icon: "Feather" },
  { key: "examples", label: "With examples", icon: "Lightbulb" },
  { key: "steps", label: "Step by step", icon: "ListOrdered" },
  { key: "story", label: "Like a story", icon: "BookOpen" },
  { key: "diagram", label: "Give me a diagram", icon: "Shapes" },
  { key: "test", label: "Test my understanding", icon: "HelpCircle" },
] as const;

export const GAME_DEFS = [
  { key: "quiz-battle", name: "Quiz Battle", description: "Rapid-fire MCQs from your subjects. Build a combo streak.", emoji: "⚔️", accent: "from-violet-500 to-indigo-500", minutes: 3 },
  { key: "boss-battle", name: "Chapter Boss", description: "Five questions, three hearts. Defeat the chapter guardian.", emoji: "🐉", accent: "from-rose-500 to-orange-500", minutes: 4 },
  { key: "speed-test", name: "Speed Test", description: "60 seconds. How many can you get right?", emoji: "⚡", accent: "from-amber-400 to-orange-500", minutes: 1 },
  { key: "memory-match", name: "Formula Match", description: "Pair each formula with its meaning.", emoji: "🧠", accent: "from-emerald-400 to-teal-500", minutes: 3 },
  { key: "fill-blank", name: "Fill the Gap", description: "Complete the formula. One missing piece.", emoji: "🧩", accent: "from-sky-400 to-blue-500", minutes: 3 },
  { key: "word-scramble", name: "Word Scramble", description: "Unscramble key academic terms against the clock.", emoji: "🔤", accent: "from-fuchsia-500 to-purple-500", minutes: 2 },
] as const;
