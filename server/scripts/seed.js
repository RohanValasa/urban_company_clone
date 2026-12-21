// Fills the database with demo accounts for trying Servify end to end:
// 50 customers and 100 approved professionals, mostly in Hyderabad and the rest
// in towns across Telangana, plus extra professionals wherever a service would
// otherwise have nobody in reach (so any address in Greater Hyderabad, outskirts
// included, finds someone for every service).
//
//   npm run seed
//
// Every demo account uses the reserved ".test" email domain, so re-running
// replaces them without touching real accounts. Logins are written to
// TEST_ACCOUNTS.txt at the repository root.
const fs = require("node:fs");
const path = require("node:path");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const config = require("../src/config");
const { User } = require("../src/models/User");
const { Booking } = require("../src/models/Booking");
const { SKILLS } = require("../src/lib/skills");
const { distanceKm } = require("../src/lib/geo");

const DEMO_DOMAINS = ["mailbox.test", "inbox.test", "postbox.test", "letters.test"];
const { TEST_EMAIL: DEMO_EMAIL } = require("../src/lib/testLogin");
// Demo passwords are throwaway, so a lower bcrypt cost keeps seeding quick.
const BCRYPT_COST = 10;

// Same results every run.
function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = random(20261006);
const pick = (list) => list[Math.floor(rand() * list.length)];
const jitter = (n, by = 0.006) => Math.round((n + (rand() - 0.5) * by) * 1e5) / 1e5;

const AREAS = [
  ["Madhapur", 17.4483, 78.3915], ["HITEC City", 17.4435, 78.3772], ["Gachibowli", 17.44, 78.3489],
  ["Kondapur", 17.4609, 78.3568], ["Kukatpally", 17.4849, 78.4138], ["Miyapur", 17.4968, 78.3614],
  ["Jubilee Hills", 17.4326, 78.4071], ["Banjara Hills", 17.4156, 78.4347], ["Ameerpet", 17.4375, 78.4482],
  ["Begumpet", 17.4447, 78.4664], ["Secunderabad", 17.4399, 78.4983], ["Somajiguda", 17.4239, 78.4583],
  ["Himayatnagar", 17.4022, 78.4867], ["Abids", 17.3924, 78.4757], ["Mehdipatnam", 17.3959, 78.4312],
  ["Tolichowki", 17.3999, 78.4136], ["Manikonda", 17.4026, 78.3866], ["Attapur", 17.3707, 78.4235],
  ["Charminar", 17.3616, 78.4747], ["Malakpet", 17.3747, 78.5038], ["Dilsukhnagar", 17.3687, 78.5247],
  ["LB Nagar", 17.3457, 78.5522], ["Uppal", 17.4058, 78.5591], ["Tarnaka", 17.4281, 78.5383],
  ["Habsiguda", 17.4182, 78.5434], ["Kompally", 17.5367, 78.4846],
].map(([name, lat, lng]) => ({ name, lat, lng, city: "Hyderabad" }));

// Outskirts of Greater Hyderabad. With AREAS, these are the places checked so
// every service has someone who travels there.
const OUTSKIRTS = [
  ["Abdullapurmet", 17.3076, 78.639], ["Turkayamjal", 17.2817, 78.5967], ["Hayathnagar", 17.3266, 78.6048],
  ["Ibrahimpatnam", 17.1886, 78.6497], ["Shamshabad", 17.2403, 78.4294], ["Medchal", 17.6297, 78.4814],
  ["Patancheru", 17.5332, 78.2647], ["Ghatkesar", 17.4502, 78.6847], ["Kokapet", 17.397, 78.326],
  ["Bachupally", 17.5432, 78.3633],
].map(([name, lat, lng]) => ({ name, lat, lng, city: "Hyderabad" }));

// Towns elsewhere in Telangana: three professionals and one customer each.
const TOWNS = [
  ["Warangal", 17.9689, 79.5941], ["Karimnagar", 18.4386, 79.1288], ["Nizamabad", 18.6725, 78.0941],
  ["Khammam", 17.2473, 80.1514], ["Nalgonda", 17.0575, 79.2684], ["Mahbubnagar", 16.7488, 78.0035],
  ["Siddipet", 18.1018, 78.852], ["Adilabad", 19.6641, 78.532],
].map(([name, lat, lng]) => ({ name, lat, lng, city: "Telangana" }));
const IN_TOWNS = { customers: TOWNS.length, providers: TOWNS.length * 3 };

const FIRST = [
  "Aarav", "Aditya", "Akhil", "Anil", "Arjun", "Bhavana", "Chaitanya", "Deepika", "Divya", "Farhan",
  "Fatima", "Gayatri", "Harsha", "Imran", "Kavya", "Keerthi", "Kiran", "Lakshmi", "Mahesh", "Meera",
  "Mohammed", "Naveen", "Nikhil", "Pooja", "Pradeep", "Priya", "Rahul", "Ramesh", "Ravi", "Rohan",
  "Sai", "Sameer", "Sana", "Sandeep", "Shreya", "Sneha", "Srinivas", "Suresh", "Swathi", "Tejas",
  "Uday", "Varun", "Venkat", "Vijay", "Yasmin", "Zoya", "Ayesha", "Bhargav", "Hari", "Ishaan",
];
const LAST = [
  "Reddy", "Rao", "Naidu", "Sharma", "Verma", "Khan", "Ali", "Hussain", "Iyer", "Nair",
  "Patel", "Gupta", "Kumar", "Chowdary", "Goud", "Yadav", "Siddiqui", "Varma", "Pillai", "Joshi",
];
const BUILDINGS = ["Lotus Residency", "Green Park Apartments", "Sai Enclave", "Pearl Heights", "Cyber Towers", "Sunrise Villas", "Lake View Homes", "Royal Gardens"];
const ABOUT = [
  (y, s) => `${y} years of experience in ${s}. On time, polite and careful in your home.`,
  (y, s) => `${s} లో ${y} సంవత్సరాల అనుభవం. సమయానికి వచ్చి శుభ్రంగా పని చేస్తాను.`,
  (y, s) => `${s} में ${y} साल का अनुभव। समय पर आता हूँ और काम साफ़-सुथरा करता हूँ।`,
  (y, s) => `${s} میں ${y} سال کا تجربہ۔ وقت کی پابندی اور صاف ستھرا کام۔`,
];

const pad = (n) => String(n).padStart(3, "0");
const usedEmails = new Set();
function emailFor(first, last, i) {
  const base = `${first}.${last}`.toLowerCase();
  let email = `${base}@${DEMO_DOMAINS[i % DEMO_DOMAINS.length]}`;
  for (let n = 2; usedEmails.has(email); n++) email = `${base}${n}@${DEMO_DOMAINS[i % DEMO_DOMAINS.length]}`;
  usedEmails.add(email);
  return email;
}

async function main() {
  await mongoose.connect(config.mongoUri);
  console.log(`Seeding ${mongoose.connection.name}…`);

  const old = await User.find({ email: DEMO_EMAIL }, "_id");
  const oldIds = old.map((u) => u._id);
  await Booking.deleteMany({ $or: [{ user: { $in: oldIds } }, { professional: { $in: oldIds } }] });
  await User.deleteMany({ _id: { $in: oldIds } });

  const customers = [];
  for (let i = 1; i <= 50; i++) {
    const first = pick(FIRST);
    const last = pick(LAST);
    const area = i > 50 - IN_TOWNS.customers ? TOWNS[i - 1 - (50 - IN_TOWNS.customers)] : AREAS[(i * 7) % AREAS.length];
    customers.push({
      name: `${first} ${last}`,
      email: emailFor(first, last, i),
      password: `Customer@${pad(i)}`,
      phone: `71${String(i).padStart(8, "0")}`,
      area,
      address: {
        label: "Home",
        house: `Flat ${100 + Math.floor(rand() * 400)}, ${pick(BUILDINGS)}`,
        area: `${area.name}, ${area.city}`,
        landmark: "",
        lat: jitter(area.lat),
        lng: jitter(area.lng),
      },
    });
  }

  const providers = [];
  for (let i = 1; i <= 100; i++) {
    const first = pick(FIRST);
    const last = pick(LAST);
    const area = i > 100 - IN_TOWNS.providers ? TOWNS[(i - 1 - (100 - IN_TOWNS.providers)) % TOWNS.length] : AREAS[i % AREAS.length];
    const primary = SKILLS[i % SKILLS.length];
    const skills = [primary.key];
    if (rand() < 0.4) {
      const extra = SKILLS[(i * 4 + 3) % SKILLS.length].key;
      if (extra !== primary.key) skills.push(extra);
    }
    const years = 1 + Math.floor(rand() * 15);
    providers.push({
      name: `${first} ${last}`,
      email: emailFor(first, last, i + 50),
      password: `Provider@${pad(i)}`,
      phone: `81${String(i).padStart(8, "0")}`,
      area,
      skills,
      radiusKm: 8 + Math.floor(rand() * 5),
      years,
      about: ABOUT[i % ABOUT.length](years, primary.label.toLowerCase()),
      rating: Math.round((4.5 + rand() * 0.45) * 100) / 100,
      // Spread out without drawing on the random sequence, so names and logins stay the same.
      ratingCount: 15 + ((i * 37) % 380),
      jobsDone: 15 + ((i * 37) % 380) + ((i * 53) % 150),
      language: ["English", "Telugu", "Hindi", "Urdu"][i % ABOUT.length],
    });
  }

  // Fill the gaps: for every place in and around Hyderabad and every service,
  // make sure someone travels there (with 1 km to spare). Picked without the
  // random sequence, so the first 100 accounts stay exactly the same.
  const firstExtra = providers.length + 1;
  const reaches = (p, place) => distanceKm(place, p.area) <= p.radiusKm - 1;
  for (const place of [...AREAS, ...OUTSKIRTS]) {
    for (const skill of SKILLS) {
      if (providers.some((p) => p.skills.includes(skill.key) && reaches(p, place))) continue;
      const i = providers.length + 1;
      const first = FIRST[(i * 7) % FIRST.length];
      const last = LAST[(i * 11) % LAST.length];
      const years = 2 + ((i * 5) % 12);
      providers.push({
        name: `${first} ${last}`,
        email: emailFor(first, last, i + 50),
        password: `Provider@${pad(i)}`,
        phone: `81${String(i).padStart(8, "0")}`,
        area: place,
        skills: [skill.key],
        radiusKm: 12,
        years,
        about: ABOUT[i % ABOUT.length](years, skill.label.toLowerCase()),
        rating: Math.round((4.5 + ((i * 29) % 45) / 100) * 100) / 100,
        ratingCount: 15 + ((i * 37) % 380),
        jobsDone: 15 + ((i * 37) % 380) + ((i * 53) % 150),
        language: ["English", "Telugu", "Hindi", "Urdu"][i % ABOUT.length],
      });
    }
  }

  const hash = (pw) => bcrypt.hash(pw, BCRYPT_COST);
  await User.insertMany(
    await Promise.all(
      customers.map(async (c) => ({
        name: c.name,
        email: c.email,
        phone: c.phone,
        role: "customer",
        passwordHash: await hash(c.password),
        // Shown on development servers so testers can switch to this account.
        testPassword: c.password,
        addresses: [c.address],
      }))
    )
  );
  await User.insertMany(
    await Promise.all(
      providers.map(async (p) => ({
        name: p.name,
        email: p.email,
        phone: p.phone,
        role: "professional",
        passwordHash: await hash(p.password),
        testPassword: p.password,
        provider: {
          skills: p.skills,
          experienceYears: p.years,
          about: p.about,
          area: { label: `${p.area.name}, ${p.area.city}`, lat: jitter(p.area.lat), lng: jitter(p.area.lng) },
          radiusKm: p.radiusKm,
          // Demo profiles skip the document upload; real sign-ups go through the ID check.
          idDoc: { type: "aadhaar", last4: String(1000 + Math.floor(rand() * 9000)), status: "approved", by: "seed", reason: "Demo account", checkedAt: new Date() },
          payout: { method: "upi", upiId: `${p.email.split("@")[0]}@demo` },
          online: true,
          rating: p.rating,
          ratingCount: p.ratingCount,
          jobsDone: p.jobsDone,
        },
      }))
    )
  );

  const label = (key) => SKILLS.find((s) => s.key === key).label;
  const place = (a) => (a.city === "Hyderabad" ? `${a.name}, Hyderabad` : a.name);
  const rule = "=".repeat(78);
  const lines = [
    rule,
    "SERVIFY TEST ACCOUNTS (for testing only)",
    rule,
    "",
    "Made by `npm run seed` in the server folder. Running it again recreates these",
    "same accounts and deletes their bookings. Everything here is made up: the",
    "emails end in .test (they can't receive mail), and the phone numbers and UPI",
    "IDs aren't real. Sign in with the email (or phone) and the password shown.",
    "",
    "Test professionals are already verified and online. They skip the ID upload;",
    "a real professional who signs up has to fill in every detail and upload an ID",
    "that the AI checks before they can get jobs.",
    "",
    "Shortcut on your PC: the app shows each test professional's login on their",
    "card (Top professionals near you, and \"your provider\" on a booking), and each",
    "test customer's login on the professional's job, so you can switch sides",
    "quickly. Only these test accounts show it, and never on a production server",
    "(SHOW_TEST_LOGINS=false turns it off).",
    "",
    "How jobs are matched: a booking goes first to the professional the customer",
    "picked (if any), then to the best rated nearby professional who offers the",
    "service, is online and whose travel distance covers the address.",
    "",
    `Most accounts are in Hyderabad. Professionals ${101 - IN_TOWNS.providers}-100 (three per town) and customers`,
    `${51 - IN_TOWNS.customers}-50 (one per town) are in: ${TOWNS.map((t) => t.name).join(", ")}.`,
    `Professionals ${firstExtra}-${providers.length} fill the gaps, so every service has someone who travels to`,
    `every area of Hyderabad and its outskirts (${OUTSKIRTS.map((t) => t.name).join(", ")}).`,
    "",
    rule,
    `PROFESSIONALS (${providers.length})   password pattern: Provider@001 ... Provider@${pad(providers.length)}`,
    rule,
    "",
    ...providers.flatMap((p, i) => [
      `#${i + 1}  ${p.name}`,
      `    Login      : ${p.email}   Password: ${p.password}`,
      `    Phone      : ${p.phone}`,
      `    Expertise  : ${p.skills.map(label).join(", ")}`,
      `    Experience : ${p.years} year${p.years === 1 ? "" : "s"}`,
      `    Based in   : ${place(p.area)}${p.area.city === "Hyderabad" ? "" : ", Telangana"} (travels up to ${p.radiusKm} km)`,
      `    Rating     : ${p.rating.toFixed(2)} stars from ${p.ratingCount} reviews, ${p.jobsDone} jobs done`,
      `    Speaks     : ${p.language}${p.language === "English" ? "" : ", English"}`,
      `    About      : ${p.about}`,
      "",
    ]),
    rule,
    `CUSTOMERS (${customers.length})   password pattern: Customer@001 ... Customer@050`,
    rule,
    "",
    ...customers.flatMap((c, i) => [
      `#${i + 1}  ${c.name}`,
      `    Login      : ${c.email}   Password: ${c.password}`,
      `    Phone      : ${c.phone}`,
      `    Home       : ${c.address.house}, ${c.address.area}`,
      "",
    ]),
  ];
  const out = path.join(__dirname, "..", "..", "TEST_ACCOUNTS.txt");
  // Windows line endings, so it reads well in Notepad too.
  fs.writeFileSync(out, lines.join("\r\n"));
  console.log(`Created ${customers.length} customers and ${providers.length} professionals.`);
  console.log(`Logins written to ${path.relative(process.cwd(), out)}`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error("Seeding failed:", err.message);
  await mongoose.disconnect();
  process.exit(1);
});
