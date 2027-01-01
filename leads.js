import fs, { read } from "node:fs"
import { LEAD_FIELDS } from "./data/schemas.js";

//Private Function
function readLeads() {
    if (!fs.existsSync("./data/leads.json")) {
        fs.writeFileSync("./data/leads.json", "[]");
    }

    let text = fs.readFileSync("./data/leads.json", "utf8");
    if (text.trim() === "") {
        text = "[]";
    }
    return JSON.parse(text);
}

//Private Function
function writeLeads(leads) {
    fs.writeFileSync("./data/leads.json", JSON.stringify(leads, null, 2));
}

//Private Function
function saveLead(lead) {
    const leads = readLeads(); //if no leads alrady exit then this leads variable will be an empty array returned by readLeads() to us.

    const foundLeadIndex = leads.findIndex(item => item.phone === lead.phone);
    if (foundLeadIndex === -1) {
        leads.push(lead);
    }
    else {
        leads[foundLeadIndex] = lead;
    }

    writeLeads(leads);
}

//Public Funciton
export function getLead(phone) {
    // readLeads() = array of all leads; .find() returns the ONE lead with this phone (or undefined)
    const lead = readLeads().find(item => item.phone === phone);
    return lead ?? null;
}

// No lead yet → start a new one, with every detail unknown (null)
export function updateLead(phone, newDetails) {
    const now = new Date().toISOString();

    let lead = getLead(phone);

    if (lead === null) {
        lead = { phone: phone, status: "collecting", summary: null, createdAt: now };

        for (const field of LEAD_FIELDS) {
            lead[field.key] = null;
        }
    }

    // add to field only details that are valid
    for (const field of LEAD_FIELDS) {
        const value = newDetails?.[field.key];
        if (value !== null && value !== undefined && String(value).trim() !== "") {
            lead[field.key] = String(value).trim();
        }
    }

    const allFieldsFilled = LEAD_FIELDS.every(field => lead[field.key] !== null); // returns True or false
    if (lead.status !== "complete") {
        lead.status = allFieldsFilled ? "confirming" : "collecting";
    }

    lead.updatedAt = now;
    saveLead(lead)
    return lead;

}


export function completeLead(phone, summary) {
    const lead = getLead(phone);
    if (lead === null) return null;

    lead.status = "complete";
    lead.summary = summary;
    lead.updatedAt = new Date().toISOString();
    saveLead(lead);
    return lead;
}


// ─── Checks used by cleanDetails ───
const BRANCHES = ["E-11", "G-11", "Blue Area", "Gulberg Greens"];

// Words the AI sometimes writes instead of a real null (compared in lowercase)
const EMPTY_WORDS = ["", "null", "none", "unknown", "n/a", "na", "not mentioned", "-"];

// Longest allowed value per field (characters). Longer = probably a broken answer → null.
const MAX_LENGTH = {
    name: 60, branch: 20, businessNature: 100, teamSize: 20,
    companyRegistered: 5, workingHours: 60, requirement: 300
};

// Checks the AI's details before saving (safeguard 2).
export function cleanDetails(details) {
    if (details === null) return null;    // the AI wasn't available
    const cleaned = {};                    // a new object: only fields we know get copied in

    // 1. General checks, for every field in LEAD_FIELDS
    for (const field of LEAD_FIELDS) {
        let value = details[field.key];

        // typeof: anything that isn't text (null, undefined, a number) → null.
        // "continue" skips the rest of this loop round and moves to the next field.
        if (typeof value !== "string") {
            cleaned[field.key] = null;
            continue;
        }

        value = value.trim();

        // Placeholder words ("unknown", "N/A"...) → a real null
        if (EMPTY_WORDS.includes(value.toLowerCase())) {
            value = null;
        }

        // Too long → probably broken → null
        if (value !== null && value.length > MAX_LENGTH[field.key]) {
            value = null;
        }

        cleaned[field.key] = value;
    }

    // 2. Field-specific checks
    if (cleaned.branch !== null && !BRANCHES.includes(cleaned.branch)) {
        cleaned.branch = null;
    }

    if (cleaned.companyRegistered !== null && !["Yes", "No"].includes(cleaned.companyRegistered)) {
        cleaned.companyRegistered = null;
    }

    // teamSize must contain at least one digit. /\d/ is a "regular expression" = a text
    // pattern; \d means "any digit 0-9". .test(text) → true if the pattern appears in the text.
    if (cleaned.teamSize !== null && !/\d/.test(cleaned.teamSize)) {
        cleaned.teamSize = null;
    }

    return cleaned;
}

// Returns the FIRST field (in LEAD_FIELDS order) that is still null in this lead,
// Used by the webhook to tell askAI which ONE detail to ask about next.
export function nextMissingField(lead) {
    const missing = LEAD_FIELDS.find(field => lead[field.key] === null);
    return missing ?? null;   // .find gives undefined when nothing is missing → null
}
//USE ABOVE FOR ONE FIELD ENQUIRY AT A TIME BY BOT OR BELOW FOR ALL FIELDS AT ONCE BY BOT
// export function missingFields(lead) {
//     return LEAD_FIELDS.filter(field => lead[field.key] === null);
// }

export function buildLeadConfirmationMsg(lead){

    const lines = LEAD_FIELDS.map(field=> `• ${field.key}: ${lead[field.key]}`);
    return `Please confirm your details:\n${lines.join("\n")}\n\nReply "YES" if everything is correct, or tell me what to change.`;
    
}



// Single words that, ALONE or COMBINED, mean "yes, it's correct" (English + Roman Urdu)
const YES_WORDS = ["yes", "y", "yeah", "yep", "correct", "right", "ok", "okay", "done",
                   "confirm", "confirmed", "haan", "han", "ha", "ji", "jee",
                   "theek", "thik", "sahi", "hai", "bilkul"];


// True only if EVERY word in the message is a yes-word ("haan ji", "Yes, correct!").
// A message with any other word ("yes but branch is E-11") is NOT a yes, so it's treated as a correction.
// Used by the webhook while the lead is "confirming".
export function isYes(text) {
    const cleaned = text.toLowerCase().replace(/[.!?,]/g, " ");
    const words = cleaned.split(/\s+/).filter(word => word !== "");
    if (words.length === 0) {
        return false;
    }

    return words.every(word => YES_WORDS.includes(word));
}