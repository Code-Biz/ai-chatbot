import fs, { read } from "node:fs"

export const LEAD_FIELDS =
    [
        { key: "name", label: "Name", question: "May I have your name?" },
        { key: "branch", label: "Branch", question: "Which branch suits you? (E-11, G-11, Blue Area or Gulberg Greens)" },
        { key: "businessNature", label: "Business", question: "What kind of business or work do you do?" },
        { key: "teamSize", label: "Team size", question: "How many people will be working?" },
        { key: "companyName", label: "Company Name (If Any)", question: "What is the name of your company or are you a freelancer)" },
        { key: "companyRegistered", label: "Company registered", question: "Is your company registered? (Yes / No)" },
        { key: "workingHours", label: "Working hours", question: "What are your usual working hours?" },
        { key: "requirement", label: "Requirement", question: "What exactly do you need from WorkZone?" }
    ]

//Private Function
function readLeads() {
    if (!fs.existsSync("./leads.json")) {
        fs.writeFileSync("./leads.json", "[]");
    }

    let text = fs.readFileSync("./leads.json", "utf8");
    if (text.trim() === "") {
        text = "[]";
    }
    return JSON.parse(text);
}

//Private Function
function writeLeads(leads) {
    fs.writeFileSync("./leads.json", JSON.stringify(leads, null, 2));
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





