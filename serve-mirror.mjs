import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MIRROR_DIR = path.join(__dirname, "mirror");
const DB_PATH = path.join(__dirname, "local-db.json");
const PORT = Number(process.env.PORT || 3000);

const ALL_LEGENDS = [
    "yaa", "ananse", "tsali", "anokye", "oseitutu", "agorkoli", "tohazie",
    "oburumankoma", "odapagyan", "oson", "agojie", "yennenga", "shaka",
    "asebu", "ayikushie", "shango", "jakpa", "tackie", "amina", "sundiata", "dode"
];

const WEEKLY_LEGENDS = ["yaa", "ananse", "tsali", "anokye", "oseitutu", "agorkoli"];

const STORY_CHAPTERS = [
    {
        id: "ch1-ejisu",
        act: "ACT I · KUMASI COUNCIL",
        title: "The Golden Stool Will Not Yield",
        speaker: "Yaa Asantewaa",
        line: "If the men of Ashanti will not go forward, then we will. We shall take our muskets and defend the Golden Stool.",
        p1: "yaa",
        p2: "tackie",
        stage: "kumase-1900",
        nextScene: "At the council's edge, blades are drawn to test resolve before the march begins."
    },
    {
        id: "ch2-feyiase",
        act: "ACT II · FEYIASE (1701)",
        title: "Covenant of Sword & Oath",
        speaker: "Osei Tutu I & Okomfo Anokye",
        line: "Before the drums roll at Feyiase, spirit and steel must prove they stand as one.",
        p1: "oseitutu",
        p2: "anokye",
        stage: "feyiase-1701",
        nextScene: "The sacred sword and royal akrafena clash across the forest clearing."
    },
    {
        id: "ch3-zazzau",
        act: "ACT III · ZAZZAU & OYO",
        title: "Walls of Clay and Thunder",
        speaker: "Queen Amina",
        line: "Every city wall in Zazzau was raised through iron will—no storm shakes a sovereign guard.",
        p1: "amina",
        p2: "shango",
        stage: "oyo-plain",
        nextScene: "Thunder answers twin sabres across the open plain."
    },
    {
        id: "ch4-katamanso",
        act: "ACT IV · COASTAL TIDE",
        title: "Reckoning by the Surf",
        speaker: "Tackie Kome I",
        line: "From inland groves to the Atlantic swell, legends meet where the tide turns.",
        p1: "tackie",
        p2: "oburumankoma",
        stage: "keta-anyako",
        nextScene: "Waves crash against the shore as the final clash begins."
    }
];

const ANCESTRAL_LORE = {
    yaa: {
        name: "Yaa Asantewaa",
        origin: "Ejisu, Ashanti (Ghana)",
        era: "c. 1840–1921",
        summary: "Queen Mother of Ejisu who rallied Ashanti leaders in 1900 to defend the Golden Stool and sovereignty during the War of the Golden Stool.",
        didYouKnow: "The Yaa Asantewaa Girls' Senior High School in Kumasi, founded in 1960, is named in her honour for her courage and leadership."
    },
    ananse: {
        name: "Kwaku Ananse",
        origin: "Akan Oral Tradition (Ghana / West Africa)",
        era: "Folklore & Oral Tradition",
        summary: "Clever trickster and cultural icon of Akan storytelling whose resourcefulness and traps outwit larger adversaries.",
        didYouKnow: "Anansesɛm (spider stories) remain a cornerstone of Akan proverbs, drama, and moral instruction."
    },
    tsali: {
        name: "Togbe Tsali",
        origin: "Anlo Ewe Tradition (Ghana / Togo)",
        era: "Ancestral Lore",
        summary: "Figure of Ewe oral lore linked with deep esoteric knowledge, coastal rhythm, and resilience.",
        didYouKnow: "Twin bells and polyrhythmic percussion sit at the heart of Ewe ceremonial music."
    },
    anokye: {
        name: "Okomfo Anokye",
        origin: "Awukugua / Kumase, Ashanti (Ghana)",
        era: "Late 17th – Early 18th Century",
        summary: "Co-founder and high priest of the Ashanti Confederacy who summoned the Golden Stool from the sky as the spiritual soul of the nation.",
        didYouKnow: "According to oral tradition, Okomfo Anokye planted a sword into the ground at Kumase that no hand could pull free."
    },
    oseitutu: {
        name: "Osei Tutu I",
        origin: "Kumase, Ashanti Empire (Ghana)",
        era: "c. 1660s–1717",
        summary: "First Asantehene who united the Akan states into a formidable empire and secured victory at Feyiase.",
        didYouKnow: "The Feyiase campaign marked a turning point that established Kumase as the centre of the Ashanti union."
    },
    agorkoli: {
        name: "Togbui Agorkoli",
        origin: "Notsie / Ewe Migration Lore (Ghana / Togo)",
        era: "Oral History",
        summary: "Remembered in Ewe migration history as the ruler of Notsie whose high walls frame the storied exodus.",
        didYouKnow: "The Notsie wall narrative is a central milestone in Ewe oral history."
    },
    tohazie: {
        name: "Tohazie",
        origin: "Dagbon / Northern Savanna (Ghana)",
        era: "Oral History",
        summary: "Celebrated in Dagbon oral tradition as the 'Red Hunter', noted for bushcraft and royal lineage ties.",
        didYouKnow: "Praise singers and oral historians preserve Tohazie's stories across Dagbon."
    },
    oburumankoma: {
        name: "Oburumankoma",
        origin: "Fante / Coastal Ghana",
        era: "Ancestral Migration Lore",
        summary: "Remembered in Fante tradition as a powerful leader and elder who guided people across water and coastal terrain.",
        didYouKnow: "Coastal oral histories frequently link leadership, navigation, and endurance with the rhythms of the sea."
    },
    odapagyan: {
        name: "Odapagyan",
        origin: "Akan Forest Lore (Ghana)",
        era: "Oral Tradition",
        summary: "Agile forest-canopy warrior archetype inspired by birds of prey and swift aerial strikes.",
        didYouKnow: "Akan proverbs often draw on the sharp sight and timing of forest raptors."
    },
    oson: {
        name: "Oson",
        origin: "Ghana / West Africa",
        era: "Oral Tradition",
        summary: "Heavyweight power archetype rooted in elephant (osono) strength, poise, and earth-shaking force.",
        didYouKnow: "In Akan royal imagery, the elephant symbolizes majesty, strength, and calm authority."
    },
    agojie: {
        name: "Agojie",
        origin: "Dahomey (Benin / West Africa)",
        era: "17th – 19th Century",
        summary: "All-female royal military regiment renowned for close-quarters cutlass discipline and battlefield resolve.",
        didYouKnow: "The Agojie were among West Africa's best-known organized female fighting regiments."
    },
    yennenga: {
        name: "Princess Yennenga",
        origin: "Mossi / Mamprusi Lore (Burkina Faso / Ghana Borderland)",
        era: "12th Century Tradition",
        summary: "Skilled horsearcher and warrior princess celebrated in Mossi founding lore.",
        didYouKnow: "Yennenga's legend bridges Mossi and northern Ghanaian historical traditions."
    },
    shaka: {
        name: "Shaka",
        origin: "Zulu Kingdom (Southern Africa)",
        era: "c. 1787–1828",
        summary: "Ruler who transformed Zulu military tactics with close-quarters spearwork and shield formations.",
        didYouKnow: "His military reforms reshaped 19th-century statecraft in southern Africa."
    },
    asebu: {
        name: "Asebu Amanfi",
        origin: "Asebu / Central Coast (Ghana)",
        era: "17th Century Lore",
        summary: "Legendary coastal ruler remembered in Ghanaian oral tradition for extraordinary strength.",
        didYouKnow: "Oral stories in the Asebu area recount Amanfi's feats of endurance and strength."
    },
    ayikushie: {
        name: "Ayikushie",
        origin: "Ga / Coastal Ghana",
        era: "Ancestral Lore",
        summary: "Shield-and-sabre coastal warrior archetype focused on guard discipline and counter-strikes.",
        didYouKnow: "Coastal Ga heritage celebrates both ceremonial procession and martial solidarity."
    },
    dode: {
        name: "Dode Akaabi",
        origin: "Ga Dangme Tradition (Ghana)",
        era: "17th Century",
        summary: "Prominent figure in Ga oral history remembered in traditional songs and lore.",
        didYouKnow: "Dode Akaabi's legacy endures in Ga oral storytelling and cultural memory."
    },
    jakpa: {
        name: "Ndewura Jakpa",
        origin: "Gonja Kingdom (Northern Ghana)",
        era: "17th Century",
        summary: "Founder ruler who expanded the Gonja state across northern savanna trade routes.",
        didYouKnow: "Gonja oral tradition honours Ndewura Jakpa as the unifying founder of the kingdom."
    },
    tackie: {
        name: "Tackie Kome I",
        origin: "Accra / Ga Mashie (Ghana)",
        era: "19th Century",
        summary: "Ga Mantse who led forces at the 1826 Battle of Katamanso alongside allied coalitions.",
        didYouKnow: "Katamanso remains one of the most celebrated coalition battles in Ghanaian history."
    },
    amina: {
        name: "Queen Amina",
        origin: "Zazzau / Zaria (Northern Nigeria)",
        era: "16th Century",
        summary: "Famed warrior queen of Zazzau renowned for cavalry campaigns, trade routes, and monumental earthen fortifications.",
        didYouKnow: "The famous earthen walls surrounding Zaria are widely associated in oral history with Queen Amina's expansion era."
    },
    shango: {
        name: "Shango",
        origin: "Oyo (Southwestern Nigeria)",
        era: "Classical Yoruba Tradition",
        summary: "Third Alaafin of Oyo in Yoruba tradition, celebrated in oral poetry and art as a forceful ruler associated with thunder and lightning.",
        didYouKnow: "The double-headed axe (oshe Shango) is one of the most recognizable motifs in Yoruba artistic heritage."
    },
    sundiata: {
        name: "Sundiata Keita",
        origin: "Manden / Mali Empire (West Africa)",
        era: "13th Century",
        summary: "Founder of the Mali Empire whose epic journey is preserved by West African griots (jeliw).",
        didYouKnow: "The Epic of Sundiata is one of West Africa's enduring oral history traditions passed down for generations."
    }
};

const RIVAL_BANTER = {
    "yaa:tackie": {
        intro: "Yaa Asantewaa raises her musket: 'The Golden Stool answers to no one!' — Tackie Kome I braces his line: 'Stand firm for Katamanso!'",
        win: "Yaa Asantewaa holds the field: 'Ejisu stands unbroken!'"
    },
    "yaa:amina": {
        intro: "Yaa Asantewaa sets her stance for Ejisu: 'Sovereignty is defended with steel!' — Queen Amina answers from Zazzau: 'Every wall and road is won in battle!'",
        win: "The field falls quiet as the victorious sovereign claims the arena."
    },
    "amina:shango": {
        intro: "Queen Amina levels her glaive across the plain: 'Every wall and road in Zazzau is earned!' — Shango calls the storm: 'Let Oyo's thunder answer!'",
        win: "Queen Amina claims the field: 'Zazzau's banner flies high!'"
    },
    "shango:oburumankoma": {
        intro: "Shango raises the oshe axe: 'Lightning splits the sky!' — Oburumankoma stands like the tide: 'The sea meets every storm!'",
        win: "Shango's thunder echoes across the coastal horizon."
    },
    "oseitutu:anokye": {
        intro: "Osei Tutu I draws the akrafena: 'By the union we forged!' — Okomfo Anokye waves his whisk: 'By the law that binds the stool!'",
        win: "Osei Tutu I seals the clash: 'Unity wins the day!'"
    }
};

const ITEM_PRICES = {
    photo: { cost: 1500, currency: "cowries" },
    "frame:photo": { cost: 1500, currency: "cowries" },
    gold: { cost: 800, currency: "cowries" },
    "frame:gold": { cost: 800, currency: "cowries" },
    "gold-leaf": { cost: 800, currency: "cowries" },
    "frame:gold-leaf": { cost: 800, currency: "cowries" },
    bronze: { cost: 600, currency: "cowries" },
    "frame:bronze": { cost: 600, currency: "cowries" },
    indigo: { cost: 800, currency: "cowries" },
    "frame:indigo": { cost: 800, currency: "cowries" },
    sankofa: { cost: 1000, currency: "cowries" },
    "frame:sankofa": { cost: 1000, currency: "cowries" },
    "adinkra-gold": { cost: 150, currency: "honour" },
    "frame:adinkra-gold": { cost: 150, currency: "honour" },
    "sahel-earth": { cost: 180, currency: "honour" },
    "frame:sahel-earth": { cost: 180, currency: "honour" },
    unbowed: { cost: 400, currency: "cowries" },
    "title:unbowed": { cost: 400, currency: "cowries" }
};

const DAILY_REWARDS = [25, 25, 40, 40, 50, 60, 100];

const STAGES = [
    "kumase-1900", "kakum-night", "keta-anyako", "kwaman-1701", "feyiase-1701",
    "notse", "fante-square", "stallions-crossing", "cotonou-seafront",
    "water-place", "mhlathuze", "mouree-point", "oyo-plain", "mole-escarpment",
    "kinka-shore", "zazzau-road", "manden-road", "great-accra-1625"
];

const GHOST_HANDLES = [
    { name: "Shark", country: "GH", pingMs: 18 },
    { name: "KwesiCombo", country: "GH", pingMs: 24 },
    { name: "Yaa_Kumasi", country: "GH", pingMs: 19 },
    { name: "EfuaStorm", country: "GH", pingMs: 31 },
    { name: "Kweku_Volta", country: "GH", pingMs: 28 },
    { name: "Amina_Zazzau", country: "NG", pingMs: 42 },
    { name: "TundeOyo", country: "NG", pingMs: 35 },
    { name: "ChidiEnugu", country: "NG", pingMs: 39 }
];

const MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".webp": "image/webp",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".glb": "model/gltf-binary",
    ".gltf": "model/gltf+json",
    ".bin": "application/octet-stream",
    ".hdr": "application/octet-stream",
    ".mp3": "audio/mpeg",
    ".ogg": "audio/ogg",
    ".wav": "audio/wav",
    ".m4a": "audio/mp4",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".ico": "image/x-icon"
};

function buildUser(overrides = {}) {
    return {
        id: "local-player",
        name: "Hackers Lord",
        username: "hackerslord",
        displayUsername: "Hackers Lord",
        email: "hackerslord@gmail.com",
        emailVerified: true,
        handle: "hackerslord",
        avatarChar: "yaa",
        frame: null,
        cardFrame: null,
        title: null,
        cowries: 505,
        honour: 50,
        rating: 1500,
        matches: 0,
        wins: 0,
        losses: 0,
        streak: 0,
        bestStreak: 0,
        bestCombo: 0,
        owned: ["yaa", "ananse", "tsali"],
        unlocked: ["yaa", "ananse", "tsali"],
        legends: ["yaa", "ananse", "tsali"],
        frames: [],
        titles: [],
        perks: ["perk:noads"],
        legalVersion: 1,
        ...overrides
    };
}

function createInitialDb() {
    return {
        signedIn: false,
        user: buildUser(),
        clans: [],
        tournaments: [],
        challenges: [],
        matchHistory: [],
        settledMatchIds: [],
        friends: [],
        outgoingRequests: [],
        dailyRewardDay: 0,
        lastDailyClaimDate: null
    };
}

function loadDb() {
    if (!fs.existsSync(DB_PATH)) {
        const fresh = createInitialDb();
        fs.writeFileSync(DB_PATH, JSON.stringify(fresh, null, 2), "utf8");
        return fresh;
    }
    try {
        const parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
        const base = createInitialDb();
        return {
            ...base,
            ...parsed,
            signedIn: Boolean(parsed.signedIn),
            settledMatchIds: Array.isArray(parsed.settledMatchIds) ? parsed.settledMatchIds : [],
            friends: Array.isArray(parsed.friends) ? parsed.friends : [],
            outgoingRequests: Array.isArray(parsed.outgoingRequests) ? parsed.outgoingRequests : [],
            user: buildUser(parsed.user || {})
        };
    } catch {
        return createInitialDb();
    }
}

let db = loadDb();

function saveDb() {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
    } catch (err) {
        console.error("[DB Save Error]", err);
    }
}

function getRotationPayload() {
    const endsAt = Date.now() + 4 * 86400000;
    return {
        legends: WEEKLY_LEGENDS,
        rotation: WEEKLY_LEGENDS,
        free: WEEKLY_LEGENDS,
        endsAt,
        nextAt: endsAt
    };
}

function getDailyRewardState() {
    const today = new Date().toISOString().slice(0, 10);
    const claimedToday = db.lastDailyClaimDate === today;
    const dayIndex = Math.min(DAILY_REWARDS.length - 1, db.dailyRewardDay ?? 0);
    const reward = DAILY_REWARDS[dayIndex] ?? 25;
    return {
        day: dayIndex + 1,
        dayIndex,
        reward,
        claimedToday,
        canClaim: db.signedIn && !claimedToday,
        days: DAILY_REWARDS.map((amount, idx) => ({
            day: idx + 1,
            reward: amount,
            claimed: claimedToday ? idx <= dayIndex : idx < dayIndex
        })),
        nextAt: Date.now() + 24 * 3600 * 1000
    };
}

function getWalletPayload() {
    const cowries = db.signedIn ? (db.user.cowries ?? 0) : 0;
    const honour = db.signedIn ? (db.user.honour ?? 0) : 0;
    const owned = db.signedIn ? (db.user.owned ?? ["yaa"]) : [];
    const activeFrame = db.signedIn ? (db.user.frame ?? db.user.cardFrame ?? null) : null;
    const activeTitle = db.signedIn ? (db.user.title ?? null) : null;
    return {
        now: Date.now(),
        cowries,
        honour,
        wallet: { cowries, honour },
        owned,
        unlocked: owned,
        frames: db.user.frames ?? [],
        titles: db.user.titles ?? [],
        frame: activeFrame,
        cardFrame: activeFrame,
        title: activeTitle,
        rotation: getRotationPayload(),
        dailyReward: getDailyRewardState(),
        daily: {
            matchEarned: Math.min(300, (db.user.wins ?? 0) * 100),
            cap: 300,
            challenges: []
        }
    };
}

function resolveShopCost(rawKey, body = {}) {
    const key = String(rawKey || "");
    const short = key.includes(":") ? key.split(":")[1] : key;
    if (body.price !== undefined && !Number.isNaN(Number(body.price)) && Number(body.price) > 0) {
        return { cost: Number(body.price), currency: body.currency === "honour" ? "honour" : "cowries" };
    }
    if (ITEM_PRICES[key]) return ITEM_PRICES[key];
    if (ITEM_PRICES[short]) return ITEM_PRICES[short];
    if (ALL_LEGENDS.includes(short)) {
        const idx = ALL_LEGENDS.indexOf(short);
        return { cost: 800 + (idx % 4) * 200, currency: "cowries" };
    }
    if (key.startsWith("title:") || body.kind === "title" || body.type === "title") {
        return { cost: 400, currency: "cowries" };
    }
    if (key.startsWith("frame:") || body.kind === "frame" || body.type === "frame") {
        return { cost: 800, currency: "cowries" };
    }
    return { cost: 400, currency: body.currency === "honour" ? "honour" : "cowries" };
}

function getRivalQuote(p1, p2) {
    const direct = RIVAL_BANTER[`${p1}:${p2}`] || RIVAL_BANTER[`${p2}:${p1}`];
    if (direct) return direct;
    const l1 = ANCESTRAL_LORE[p1]?.name || p1;
    const l2 = ANCESTRAL_LORE[p2]?.name || p2;
    return {
        intro: `${l1} steps forward against ${l2} — ancestral pride and honour on the line.`,
        win: `${l1} prevails, carrying the memory of the ancestors forward.`
    };
}

function readBody(req) {
    return new Promise((resolve) => {
        let raw = "";
        req.on("data", (chunk) => (raw += chunk));
        req.on("end", () => {
            try {
                resolve(raw ? JSON.parse(raw) : {});
            } catch {
                resolve({});
            }
        });
    });
}

function sendJson(res, data, status = 200, extraHeaders = {}) {
    res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        ...extraHeaders
    });
    res.end(JSON.stringify(data));
}

function settleMatchResult(body = {}) {
    const items = Array.isArray(body)
        ? body
        : Array.isArray(body.matches)
            ? body.matches
            : [body];

    let totalEarned = 0;
    let totalHonour = 0;
    let imported = 0;
    let lastWon = false;
    let lastBreakdown = [];

    for (const item of items) {
        if (!item || typeof item !== "object") continue;
        const matchId = item.id ? String(item.id) : null;
        if (matchId && db.settledMatchIds.includes(matchId)) continue;
        if (matchId) db.settledMatchIds.push(matchId);

        const ownerSide = Number(item.ownerSide ?? 0);
        const won = Boolean(item.won ?? item.victory ?? (item.winner === ownerSide));
        lastWon = won;
        const bestCombo = Number(item.bestCombo ?? item.maxCombo ?? item.combo ?? 0);
        const hitsLanded = Number(item.hitsLanded ?? item.hits ?? 0);
        const baseReward = won ? 50 : 5;
        const comboBonus = won ? Math.min(50, bestCombo * 5) : 0;
        const hitBonus = won ? Math.min(25, Math.floor(hitsLanded / 10) * 5) : 0;
        const earned = baseReward + comboBonus + hitBonus;
        const honourGain = won ? 15 : 2;

        lastBreakdown = [
            { label: won ? "Match win" : "Match played", delta: baseReward },
            ...(comboBonus > 0 ? [{ label: `Best combo (${bestCombo})`, delta: comboBonus }] : []),
            ...(hitBonus > 0 ? [{ label: `Hits landed (${hitsLanded})`, delta: hitBonus }] : [])
        ];

        totalEarned += earned;
        totalHonour += honourGain;
        imported++;

        if (db.signedIn) {
            db.user.matches = (db.user.matches ?? 0) + 1;
            db.user.cowries = (db.user.cowries ?? 0) + earned;
            db.user.honour = (db.user.honour ?? 0) + honourGain;
            db.user.bestCombo = Math.max(db.user.bestCombo ?? 0, bestCombo);
            if (won) {
                db.user.wins = (db.user.wins ?? 0) + 1;
                db.user.streak = (db.user.streak ?? 0) + 1;
                db.user.bestStreak = Math.max(db.user.bestStreak ?? 0, db.user.streak);
                db.user.rating = (db.user.rating ?? 1500) + 20;
            } else {
                db.user.losses = (db.user.losses ?? 0) + 1;
                db.user.streak = 0;
                db.user.rating = Math.max(1000, (db.user.rating ?? 1500) - 12);
            }
            db.matchHistory.unshift({ ...item, earned, settledAt: Date.now() });
        }
    }

    if (db.signedIn && imported > 0) saveDb();

    return {
        ok: true,
        imported,
        checked: true,
        settled: true,
        won: lastWon,
        matchEarned: totalEarned,
        earned: totalEarned,
        cowriesEarned: totalEarned,
        honourEarned: totalHonour,
        breakdown: lastBreakdown,
        ...getWalletPayload(),
        rating: db.user.rating,
        user: db.signedIn ? db.user : null
    };
}

async function handleApi(req, res, pathname) {
    const body = req.method === "POST" || req.method === "PATCH" || req.method === "PUT"
        ? await readBody(req)
        : {};

    if (pathname === "/api/story") {
        return sendJson(res, { chapters: STORY_CHAPTERS });
    }

    if (pathname === "/api/auth-providers") {
        return sendJson(res, { providers: ["google"], social: ["google"], google: true });
    }

    if (pathname === "/api/auth/sign-in/social") {
        db.signedIn = true;
        db.user = buildUser({
            ...db.user,
            name: "Hackers Lord",
            username: "hackerslord",
            displayUsername: "Hackers Lord",
            handle: "hackerslord",
            email: "hackerslord@gmail.com",
            emailVerified: true
        });
        saveDb();
        const redirectUrl = body.callbackURL || `http://localhost:${PORT}/?auth=1`;
        return sendJson(
            res,
            { url: redirectUrl, redirect: true, token: "local-google-token", user: db.user },
            200,
            { "set-auth-token": "local-google-token" }
        );
    }

    if (
        pathname === "/api/auth/sign-in/email" ||
        pathname === "/api/auth/sign-in/username" ||
        pathname === "/api/auth/sign-up/email"
    ) {
        const label = body.username || body.name || (body.email ? body.email.split("@")[0] : "hackerslord");
        db.signedIn = true;
        db.user = buildUser({
            ...db.user,
            name: label,
            username: label,
            displayUsername: label,
            handle: label,
            email: body.email || db.user.email || "hackerslord@gmail.com",
            emailVerified: true
        });
        saveDb();
        return sendJson(
            res,
            { user: db.user, session: { id: "local-session", userId: db.user.id }, token: "local-token" },
            200,
            { "set-auth-token": "local-token" }
        );
    }

    if (pathname === "/api/auth/sign-out") {
        db.signedIn = false;
        saveDb();
        return sendJson(res, { ok: true, session: null, user: null });
    }

    if (pathname === "/api/auth/get-session") {
        if (!db.signedIn) return sendJson(res, { session: null, user: null });
        return sendJson(res, {
            session: { id: "local-session", userId: db.user.id },
            user: db.user
        });
    }

    if (pathname === "/api/me" && req.method === "PATCH") {
        if (body.avatarChar) db.user.avatarChar = body.avatarChar;
        if (body.frame !== undefined) {
            db.user.frame = body.frame;
            db.user.cardFrame = body.frame;
        }
        if (body.cardFrame !== undefined) {
            db.user.cardFrame = body.cardFrame;
            db.user.frame = body.cardFrame;
        }
        if (body.title !== undefined) db.user.title = body.title;
        saveDb();
        return sendJson(res, {
            ok: true,
            user: db.user,
            profile: {
                avatar_char: db.user.avatarChar,
                frame: db.user.frame ?? db.user.cardFrame ?? null,
                title: db.user.title ?? null,
                name_change_at: 0
            },
            ...getWalletPayload()
        });
    }

    if (pathname === "/api/me") {
        if (!db.signedIn) {
            return sendJson(res, {
                user: null,
                sessions: [],
                accounts: [],
                ...getWalletPayload()
            });
        }
        return sendJson(res, {
            user: db.user,
            profile: {
                avatar_char: db.user.avatarChar,
                frame: db.user.frame ?? db.user.cardFrame ?? null,
                title: db.user.title ?? null,
                name_change_at: 0
            },
            sessions: [{ id: "local-session", current: true }],
            accounts: [{ providerId: "credential" }],
            unlocks: db.user.owned,
            ...getWalletPayload()
        });
    }

    if (pathname === "/api/me/handle" && body.handle) {
        db.user.handle = body.handle;
        db.user.username = body.handle;
        db.user.displayUsername = body.handle;
        db.user.name = body.handle;
        saveDb();
        return sendJson(res, { ok: true, handle: body.handle, user: db.user });
    }

    if (pathname === "/api/lore") {
        const p1 = String(body.p1 || body.char1 || "yaa");
        const p2 = String(body.p2 || body.char2 || "tackie");
        return sendJson(res, {
            legends: ANCESTRAL_LORE,
            p1Lore: ANCESTRAL_LORE[p1] || null,
            p2Lore: ANCESTRAL_LORE[p2] || null,
            rival: getRivalQuote(p1, p2)
        });
    }

    if (pathname.includes("daily") && (pathname.includes("claim") || req.method === "POST")) {
        const state = getDailyRewardState();
        if (db.signedIn && !state.claimedToday) {
            const today = new Date().toISOString().slice(0, 10);
            db.user.cowries = (db.user.cowries ?? 0) + state.reward;
            db.lastDailyClaimDate = today;
            db.dailyRewardDay = (db.dailyRewardDay ?? 0) + 1;
            saveDb();
        }
        return sendJson(res, {
            ok: true,
            claimed: true,
            reward: state.reward,
            cowriesEarned: state.reward,
            ...getWalletPayload()
        });
    }

    if (
        pathname.includes("match") &&
        (pathname.includes("end") ||
            pathname.includes("finish") ||
            pathname.includes("result") ||
            pathname.includes("report") ||
            pathname.includes("settle") ||
            req.method === "POST")
    ) {
        return sendJson(res, settleMatchResult(body));
    }

    if (pathname === "/api/rotation") {
        return sendJson(res, getRotationPayload());
    }

    if (pathname === "/api/wallet") {
        return sendJson(res, getWalletPayload());
    }

    if (pathname === "/api/prices") {
        const prices = Object.fromEntries(ALL_LEGENDS.map((id, i) => [id, { price: 800 + (i % 4) * 200, base: 800 + (i % 4) * 200 }]));
        return sendJson(res, { prices, legends: prices, frames: {}, titles: {} });
    }

    if (pathname.startsWith("/api/shop") || pathname.includes("buy") || pathname.includes("unlock")) {
        const rawKey = body.item || body.sku || (body.kind && body.id ? `${body.kind}:${body.id}` : (body.id || body.legend));
        if (db.signedIn && rawKey) {
            const { cost, currency } = resolveShopCost(rawKey, body);
            if (!db.user.owned.includes(rawKey)) {
                if (currency === "honour" && (db.user.honour ?? 0) >= cost) {
                    db.user.honour -= cost;
                    db.user.owned.push(rawKey);
                    saveDb();
                } else if (currency === "cowries" && (db.user.cowries ?? 0) >= cost) {
                    db.user.cowries -= cost;
                    db.user.owned.push(rawKey);
                    saveDb();
                }
            }
        }
        return sendJson(res, { ok: true, ...getWalletPayload() });
    }

    if (pathname === "/api/announcements") {
        return sendJson(res, { announcements: [] });
    }

    if (pathname === "/api/achievements") {
        return sendJson(res, { progress: {}, earned: [] });
    }

    if (pathname.includes("challenge")) {
        const resetsAt = Date.now() + 8 * 3600 * 1000;
        return sendJson(res, {
            now: Date.now(),
            resetsAt,
            nextAt: resetsAt,
            challenges: [],
            daily: [],
            trials: [],
            weekend: null,
            cup: null,
            weekly: { wins: db.user.wins ?? 0, target: 15, reward: 500, claimed: false },
            calendar: { days: [true, false, false, false, false, false, false], today: 0 },
            progress: {}
        });
    }

    if (pathname.includes("clan")) {
        if (req.method === "POST" && body.name) {
            const owner = db.signedIn ? db.user.handle : "Guest";
            const created = {
                id: `clan-${Date.now()}`,
                name: String(body.name),
                tag: String(body.tag || body.name.slice(0, 3)).toUpperCase(),
                leader: owner,
                members: [owner],
                open: body.open !== false,
                rating: db.user.rating,
                wins: 0,
                losses: 0
            };
            db.clans.unshift(created);
            saveDb();
            return sendJson(res, { ok: true, clan: created, clans: db.clans });
        }
        return sendJson(res, { clans: db.clans, invites: [], clan: db.clans[0] || null });
    }

    if (pathname.includes("leaderboard")) {
        return sendJson(res, { entries: [], leaderboard: [] });
    }

    if (
        pathname.includes("tour") ||
        pathname === "/api/tournaments" ||
        pathname === "/api/ftours" ||
        pathname === "/api/ftours/public" ||
        pathname === "/api/otours" ||
        pathname === "/api/me/otours"
    ) {
        if (req.method === "POST" && (body.title || body.name)) {
            const entrant = db.signedIn ? db.user.handle : "Guest";
            const created = {
                id: `tour-${Date.now()}`,
                title: String(body.title || body.name),
                format: body.format || "Single Elimination",
                status: "open",
                prizeCowries: Number(body.prizeCowries || 1000),
                entrants: [entrant],
                stage: body.stage || "kumase-1900"
            };
            db.tournaments.unshift(created);
            saveDb();
            return sendJson(res, { ok: true, tournament: created, tournaments: db.tournaments });
        }
        return sendJson(res, { tournaments: db.tournaments });
    }

    if (pathname.includes("friend") || pathname === "/api/friends" || pathname === "/api/friends/recent") {
        const target = String(body.handle || body.username || body.name || body.to || "").trim();
        if (req.method === "POST" && target) {
            if (!db.outgoingRequests.includes(target)) {
                db.outgoingRequests.push(target);
                saveDb();
            }
            return sendJson(res, {
                ok: true,
                status: "pending",
                requested: true,
                handle: target,
                friends: db.friends,
                incoming: [],
                outgoing: db.outgoingRequests,
                requests: db.outgoingRequests,
                recent: [],
                players: [],
                users: [],
                results: []
            });
        }
        return sendJson(res, {
            friends: db.friends,
            incoming: [],
            outgoing: db.outgoingRequests,
            requests: db.outgoingRequests,
            recent: [],
            players: [],
            users: [],
            results: []
        });
    }

    if (pathname === "/api/blocks") {
        return sendJson(res, { blocks: [] });
    }

    return sendJson(res, { ok: true, ...getWalletPayload() });
}

function resolveFallbackPortrait(filePath) {
    const rel = path.relative(MIRROR_DIR, filePath).replaceAll("\\", "/");
    const keyMatch = /^assets\/portraits\/([a-z0-9-]+)_key\.webp$/i.exec(rel);
    if (keyMatch) {
        const basePortrait = path.join(MIRROR_DIR, "assets", "portraits", `${keyMatch[1]}.webp`);
        if (fs.existsSync(basePortrait) && fs.statSync(basePortrait).isFile()) {
            return basePortrait;
        }
    }
    return null;
}

function buildMkOverlayScript() {
    const chaptersJson = JSON.stringify(STORY_CHAPTERS);
    const legendsJson = JSON.stringify(ALL_LEGENDS);
    return `
<!-- AKOFENA_MK11_OVERLAY -->
<style>
  #akofena-mk-dock {
    position: fixed;
    right: 14px;
    bottom: 14px;
    z-index: 9999;
    display: flex;
    gap: 8px;
    font-family: system-ui, -apple-system, sans-serif;
  }
  .ak-mk-btn {
    background: rgba(16, 12, 10, 0.92);
    color: #fcd116;
    border: 1px solid rgba(252, 209, 22, 0.55);
    border-radius: 10px;
    padding: 8px 12px;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.05em;
    cursor: pointer;
    box-shadow: 0 8px 24px rgba(0,0,0,0.55);
  }
  .ak-mk-btn:hover { background: #fcd116; color: #1a1206; }
  #akofena-mk-modal {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 10000;
    background: rgba(0, 0, 0, 0.78);
    align-items: center;
    justify-content: center;
    padding: 16px;
    font-family: system-ui, -apple-system, sans-serif;
  }
  #akofena-mk-modal.open { display: flex; }
  .ak-mk-card {
    width: 100%;
    max-width: 720px;
    background: #140f0c;
    color: #f4e9d3;
    border: 1px solid rgba(252, 209, 22, 0.45);
    border-radius: 16px;
    padding: 20px;
    box-shadow: 0 24px 64px rgba(0,0,0,0.85);
  }
  .ak-mk-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 14px; }
  .ak-mk-box { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 12px 14px; margin-bottom: 12px; }
  select.ak-mk-sel { background: #1e1611; color: #fff; border: 1px solid rgba(252,209,22,0.4); border-radius: 8px; padding: 6px 10px; font-weight: 700; }
</style>
<div id="akofena-mk-dock">
  <button id="akOpenStoryBtn" class="ak-mk-btn">STORY MODE</button>
  <button id="akOpenAssistKeysBtn" class="ak-mk-btn">ASSIST & KEYS</button>
</div>
<div id="akofena-mk-modal">
  <div class="ak-mk-card">
    <div class="ak-mk-row">
      <strong id="akModalTitle" style="font-size:18px;color:#fcd116;text-transform:uppercase;">Story Mode & Assist</strong>
      <button id="akCloseModalBtn" class="ak-mk-btn">CLOSE</button>
    </div>
    <div id="akModalBody"></div>
  </div>
</div>
<script>
(() => {
  const chapters = ${chaptersJson};
  const legends = ${legendsJson};
  let chapterIdx = 0;
  let assistId = localStorage.getItem("akofena_assist_char") || "ananse";
  let assistReady = true;
  let assistCd = 0;

  const modal = document.getElementById("akofena-mk-modal");
  const bodyEl = document.getElementById("akModalBody");
  const titleEl = document.getElementById("akModalTitle");

  function openModal(mode) {
    modal.classList.add("open");
    if (mode === "story") {
      const ch = chapters[chapterIdx] || chapters[0];
      titleEl.textContent = "MK11-Style Story Mode";
      bodyEl.innerHTML = \`
        <div class="ak-mk-box">
          <div style="font-size:11px;font-weight:800;color:#fcd116;letter-spacing:0.12em;">\${ch.act}</div>
          <div style="font-size:22px;font-weight:900;margin:4px 0;">\${ch.title}</div>
          <div style="font-size:12px;color:#d6c7b2;margin-bottom:10px;">Matchup: <strong>\${ch.p1.toUpperCase()}</strong> vs <strong>\${ch.p2.toUpperCase()}</strong> · Arena: <strong>\${ch.stage}</strong></div>
          <p style="font-style:italic;color:#fff4d6;line-height:1.5;">"\${ch.line}" — <strong>\${ch.speaker}</strong></p>
          <p style="font-size:12px;color:#b8aa96;margin-top:8px;">\${ch.nextScene}</p>
        </div>
        <div class="ak-mk-row" style="margin-bottom:0;">
          <div style="display:flex;gap:8px;">
            <button id="akPrevChBtn" class="ak-mk-btn">PREV SCENE</button>
            <button id="akNextChBtn" class="ak-mk-btn">NEXT SCENE</button>
          </div>
          <button id="akStartStoryFightBtn" class="ak-mk-btn" style="background:#fcd116;color:#1a1206;">ENTER STORY FIGHT</button>
        </div>
      \`;
      document.getElementById("akPrevChBtn").onclick = () => {
        chapterIdx = (chapterIdx - 1 + chapters.length) % chapters.length;
        openModal("story");
      };
      document.getElementById("akNextChBtn").onclick = () => {
        chapterIdx = (chapterIdx + 1) % chapters.length;
        openModal("story");
      };
      document.getElementById("akStartStoryFightBtn").onclick = () => {
        localStorage.setItem("akofena_story_chapter", JSON.stringify(ch));
        modal.classList.remove("open");
        const fightBtn = document.querySelector("#fightBtn, [data-action='fight'], .mode-btn");
        if (fightBtn) fightBtn.click();
      };
    } else {
      titleEl.textContent = "Assist Fighter & Updated Move List Controls";
      bodyEl.innerHTML = \`
        <div class="ak-mk-box">
          <div style="font-size:12px;font-weight:800;color:#fcd116;margin-bottom:8px;">CHOOSE YOUR ASSIST ALLY (MK11-STYLE CALL)</div>
          <select id="akAssistSelect" class="ak-mk-sel">
            \${legends.map((id) => \`<option value="\${id}" \${id === assistId ? "selected" : ""}>\${id.toUpperCase()}</option>\`).join("")}
          </select>
          <span style="margin-left:10px;font-size:12px;color:#93c5fd;">Status: \${assistReady ? "READY [Press F]" : "Recharging (" + assistCd + "s)"}</span>
        </div>
        <div class="ak-mk-box" style="font-size:13px;line-height:1.65;">
          <div style="font-weight:800;color:#fcd116;margin-bottom:6px;">UPDATED CONTROLS & MOVE LIST</div>
          <div><strong>[F]</strong> — Call chosen Assist Ally into the arena on demand</div>
          <div><strong>[B]</strong> — Ancestral Breaker (combo escape while hit)</div>
          <div><strong>[O]</strong> — Super / Fatal Strike</div>
          <div><strong>[J / K / L]</strong> — Light / Medium / Heavy Attack · <strong>[U / I]</strong> — Specials · <strong>[E]</strong> — Throw</div>
        </div>
      \`;
      document.getElementById("akAssistSelect").onchange = (e) => {
        assistId = e.target.value;
        localStorage.setItem("akofena_assist_char", assistId);
        openModal("assist");
      };
    }
  }

  document.getElementById("akOpenStoryBtn").onclick = () => openModal("story");
  document.getElementById("akOpenAssistKeysBtn").onclick = () => openModal("assist");
  document.getElementById("akCloseModalBtn").onclick = () => modal.classList.remove("open");
  modal.onclick = (e) => { if (e.target === modal) modal.classList.remove("open"); };

  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyF" && assistReady) {
      assistReady = false;
      assistCd = 5;
      const timer = setInterval(() => {
        assistCd--;
        if (assistCd <= 0) {
          clearInterval(timer);
          assistReady = true;
        }
      }, 1000);
    }
  });
})();
</script>
<!-- AKOFENA_MK11_OVERLAY -->
`;
}

function serveFileWithRanges(req, res, filePath) {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === ".html" && path.basename(filePath).toLowerCase() === "index.html") {
        let html = fs.readFileSync(filePath, "utf8");
        const overlay = buildMkOverlayScript();
        if (html.includes("</body>")) {
            html = html.replace("</body>", `${overlay}\n</body>`);
        } else {
            html = html + "\n" + overlay;
        }
        const buf = Buffer.from(html, "utf8");
        res.writeHead(200, {
            "Content-Type": "text/html; charset=utf-8",
            "Content-Length": buf.length,
            "Cache-Control": "no-cache"
        });
        res.end(buf);
        return;
    }

    const contentType = MIME[ext] || "application/octet-stream";
    const stat = fs.statSync(filePath);
    const totalSize = stat.size;
    const rangeHeader = req.headers.range;

    if (rangeHeader && totalSize > 0) {
        const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
        if (match) {
            const start = match[1] ? parseInt(match[1], 10) : 0;
            const end = match[2] ? Math.min(parseInt(match[2], 10), totalSize - 1) : totalSize - 1;
            if (start <= end && start < totalSize) {
                res.writeHead(206, {
                    "Content-Type": contentType,
                    "Content-Range": `bytes ${start}-${end}/${totalSize}`,
                    "Accept-Ranges": "bytes",
                    "Content-Length": end - start + 1,
                    "Cache-Control": "no-cache"
                });
                fs.createReadStream(filePath, { start, end }).pipe(res);
                return;
            }
        }
    }

    res.writeHead(200, {
        "Content-Type": contentType,
        "Accept-Ranges": "bytes",
        "Content-Length": totalSize,
        "Cache-Control": "no-cache"
    });
    fs.createReadStream(filePath).pipe(res);
}

const waitingClients = new Set();

function encodeWsText(str) {
    const payload = Buffer.from(str, "utf8");
    const len = payload.length;
    if (len < 126) {
        return Buffer.concat([Buffer.from([0x81, len]), payload]);
    }
    const header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
    return Buffer.concat([header, payload]);
}

function safeWsSend(socket, text) {
    if (!socket || socket.destroyed || socket.writableEnded) return;
    try {
        socket.write(encodeWsText(text));
    } catch {}
}

function decodeWsFrames(buffer) {
    const messages = [];
    let offset = 0;
    while (offset + 2 <= buffer.length) {
        const opcode = buffer[offset] & 0x0f;
        const masked = (buffer[offset + 1] & 0x80) !== 0;
        let payloadLen = buffer[offset + 1] & 0x7f;
        let cursor = offset + 2;

        if (payloadLen === 126) {
            if (cursor + 2 > buffer.length) break;
            payloadLen = buffer.readUInt16BE(cursor);
            cursor += 2;
        } else if (payloadLen === 127) {
            if (cursor + 8 > buffer.length) break;
            payloadLen = Number(buffer.readBigUInt64BE(cursor));
            cursor += 8;
        }

        const maskKey = masked ? buffer.subarray(cursor, cursor + 4) : null;
        if (masked) cursor += 4;
        if (cursor + payloadLen > buffer.length) break;

        const data = Buffer.from(buffer.subarray(cursor, cursor + payloadLen));
        if (masked && maskKey) {
            for (let i = 0; i < data.length; i++) data[i] ^= maskKey[i % 4];
        }
        if (opcode === 0x1) messages.push(data.toString("utf8"));
        if (opcode === 0x8) messages.push("__CLOSE__");
        offset = cursor + payloadLen;
    }
    return { messages, remaining: buffer.subarray(offset) };
}

const server = http.createServer((req, res) => {
    const urlObj = new URL(req.url || "/", `http://localhost:${PORT}`);
    const pathname = decodeURIComponent(urlObj.pathname);

    if (pathname === "/sw.js") {
        res.writeHead(200, {
            "Content-Type": "application/javascript; charset=utf-8",
            "Cache-Control": "no-store"
        });
        res.end(
            "self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', () => self.clients.claim());"
        );
        return;
    }

    if (pathname.startsWith("/api/")) {
        return handleApi(req, res, pathname);
    }

    let filePath = path.join(MIRROR_DIR, pathname === "/" ? "index.html" : pathname);
    if (!filePath.startsWith(MIRROR_DIR)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        const fallback = resolveFallbackPortrait(filePath);
        if (fallback) {
            return serveFileWithRanges(req, res, fallback);
        }
        if (!path.extname(filePath)) {
            filePath = path.join(MIRROR_DIR, "index.html");
        } else {
            res.writeHead(404);
            res.end("Not Found");
            return;
        }
    }

    serveFileWithRanges(req, res, filePath);
});

server.on("upgrade", (req, socket) => {
    const key = req.headers["sec-websocket-key"];
    if (!key) {
        socket.destroy();
        return;
    }
    const accept = crypto
        .createHash("sha1")
        .update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")
        .digest("base64");

    const protocols = req.headers["sec-websocket-protocol"];
    const selectedProto = protocols ? protocols.split(",")[0].trim() : null;

    const headers = [
        "HTTP/1.1 101 Switching Protocols",
        "Upgrade: websocket",
        "Connection: Upgrade",
        `Sec-WebSocket-Accept: ${accept}`,
        ...(selectedProto ? [`Sec-WebSocket-Protocol: ${selectedProto}`] : []),
        "\r\n"
    ];
    socket.write(headers.join("\r\n"));

    const client = {
        socket,
        url: req.url || "",
        rx: Buffer.alloc(0),
        peer: null,
        ghostTimer: null
    };
    waitingClients.add(client);

    const peers = [...waitingClients].filter((c) => c !== client && !c.peer);
    if (peers.length > 0) {
        const other = peers[0];
        clearTimeout(client.ghostTimer);
        clearTimeout(other.ghostTimer);
        client.peer = other;
        other.peer = client;
        waitingClients.delete(client);
        waitingClients.delete(other);

        const roomCode = `LOCAL-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
        const stage = STAGES[Math.floor(Math.random() * STAGES.length)];
        const seed = Math.floor(Math.random() * 100000) + 1;
        const pHandle = db.signedIn ? db.user.handle : "Guest";

        safeWsSend(
            other.socket,
            JSON.stringify({
                t: "match",
                roomCode,
                ticketId: `tkt-${seed}-0`,
                stage,
                seed,
                opponent: { handle: "Player2", avatarChar: "ananse", country: "GH" }
            })
        );
        safeWsSend(
            client.socket,
            JSON.stringify({
                t: "match",
                roomCode,
                ticketId: `tkt-${seed}-1`,
                stage,
                seed,
                opponent: { handle: pHandle, avatarChar: "yaa", country: "GH" }
            })
        );
    } else {
        client.ghostTimer = setTimeout(() => {
            if (!waitingClients.has(client) || socket.destroyed) return;
            waitingClients.delete(client);
            const ghost = GHOST_HANDLES[Math.floor(Math.random() * GHOST_HANDLES.length)];
            safeWsSend(
                socket,
                JSON.stringify({
                    t: "ghost",
                    name: ghost.name,
                    country: ghost.country,
                    pingMs: ghost.pingMs
                })
            );
        }, 2500);
    }

    socket.on("data", (chunk) => {
        client.rx = Buffer.concat([client.rx, chunk]);
        const { messages, remaining } = decodeWsFrames(client.rx);
        client.rx = remaining;
        for (const msg of messages) {
            if (msg === "__CLOSE__") {
                socket.end();
                return;
            }
            if (client.peer) {
                safeWsSend(client.peer.socket, msg);
            }
        }
    });

    socket.on("close", () => {
        clearTimeout(client.ghostTimer);
        waitingClients.delete(client);
        if (client.peer) {
            safeWsSend(client.peer.socket, JSON.stringify({ t: "opponent_left" }));
        }
    });
});

server.listen(PORT, () => {
    console.log(`[Akofena Exact Mirror] Running on http://localhost:${PORT} (DB: ${DB_PATH})`);
});