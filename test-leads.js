// Tests leads.js alone: creating, merging, not erasing, confirming, completing
import { getLead, updateLead, completeLead } from "./leads.js";

const phone = "920000000001";   // a fake test number

console.log(updateLead(phone, { branch: "G-11", teamSize: 6 }));          // 1. new lead, status: collecting
console.log(updateLead(phone, { name: "Ali", branch: null }));            // 2. adds name; branch stays G-11
console.log(updateLead(phone, {
    businessNature: "Software house",
    companyRegistered: "Yes",
    workingHours: "9am to 6pm",
    requirement: "Private office for 6 people from February"
}));                                                                       // 3. all 7 filled → status: confirming
console.log(completeLead(phone, "Software house owner Ali wants a private office for 6 in G-11 from February."));
                                  // 5. unknown number → null