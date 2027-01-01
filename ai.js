import { LEAD_FIELDS } from "./data/schemas.js";
import { addAIUsage, getAIUsageToday } from "./storage.js";
import { leadRules, instructions } from "./data/instructions.js";

const MAX_AI_CALLS_PER_DAY = 100;


const leadSchema = {
  type: "object",
  properties: {
    name: { type: ["string", "null"] },
    branch: { type: ["string", "null"], enum: ["E-11", "G-11", "Blue Area", "Gulberg Greens", null] },
    businessNature: { type: ["string", "null"] },
    teamSize: { type: ["string", "null"] },
    companyName: { type: ["string", "null"] },
    companyRegistered: { type: ["string", "null"], enum: ["Yes", "No", null] },
    workingHours: { type: ["string", "null"] },
    requirement: { type: ["string", "null"] }
  },
  required: ["name", "branch", "businessNature", "teamSize", "companyName", "companyRegistered", "workingHours", "requirement"]
}


export async function extractLeadDetailsUsingAI(clientMessages) {

  const messagesText = clientMessages.map(text => `- ${text}`).join("\n");

  if (getAIUsageToday() >= MAX_AI_CALLS_PER_DAY) {
    console.log("Daily AI cap reached, AI skipped");
    return null;
  }


  addAIUsage();

  try {

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: {
        "x-goog-api-key": process.env.GEMINI_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.GEMINI_MODEL,
        system_instruction: leadRules,
        input: `Client's messages: \n${messagesText}`,
        "response_format": {
          type: "text",
          "mime_type": "application/json",
          "schema": leadSchema
        },
        store: false,
      })
    });


    const data = await response.json();

    if (!response.ok || data.error) {
      console.log("Lead extraction error:", data.error?.message ?? response.status);
      return null;
    }

    const jsonText = data.steps?.at(-1)?.content?.[0]?.text;

    return JSON.parse(jsonText);


  } catch (error) {
    console.log(error.message);

  }
}



export async function askAI(question, history = [], askFor = []||null) {

  let query = question;

  if (history.length > 0) {
    const transcript = history.map(chat => `Client: ${chat.message}\nWozo: ${chat.reply}`).join("\n");
    query = `Previous Conversation: \n${transcript}\n\nNew message by same client: ${question}`;

    //   if (askFor !== null) {
    //     query += `\n\nAfter answering, naturally ask the client for their ${askFor.label.toLowerCase()} ` +
    //              `(for example: "${askFor.question}"). Ask only for this one detail.`;
    // }

    //USE ABOVE FOR ONE FIELD ENQUIRY AT A TIME BY BOT OR BELOW FOR ALL FIELDS AT ONCE BY BOT

    if (askFor.length > 0) {
      const missingList = askFor.map(field => field.label.toLowerCase()).join(", ");
      query += `\n\nStill missing about this client: ${missingList}.` +
        `\nIf it fits naturally in this conversation (for example, they ask about prices, a branch or a visit,` +
        ` or the chat is winding down), ask for ALL of these together in one short, friendly message, after your answer.` +
        `\nDo NOT ask if you already asked in your last 2 replies, or if the message is only a greeting.`;
    }
  }



  try {

    // Part D: daily cap reached? → skip the AI. The webhook then tries keywords, then the fallback.
    // Part D: the most AI calls allowed per day
    if (getAIUsageToday() >= MAX_AI_CALLS_PER_DAY) {
      console.log("Daily AI cap reached, AI skipped");
      return null;
    }

    // Count this call (it uses quota even if the AI answers UNKNOWN)
    addAIUsage();

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {

      method: "POST",
      headers: {
        "x-goog-api-key": process.env.GEMINI_API_KEY,
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        "model": process.env.GEMINI_MODEL,
        "system_instruction": instructions,
        "input": query,
        store: false
      })
    });

    const data = await response.json();

    if (!response || data.error) {
      console.error("**AI Error** : ", data.error?.message ?? response.status);
      return null;
    }

    const output = data.steps?.find(step => step.type === "model_output");
    const answer = output?.content?.find(part => part.type === "text")?.text?.trim();

    if (!answer || answer === "UNKNOWN") {
      // return null; //Use null until not needed to update or the changing it has no effect
      return `> By Wozo (Beta Version):\n I am "WOZO" an Ai bot for workzone and this query stays unknown to me at this moment. Therefore I have forwarded the query to a real person in charge. He'll be reaching you soon, meanwhile you can ask something else related to WorkZone.`;
    }

    return "> By Wozo (Beta Version):\n" + answer;
    // console.log("RAW RESPONSE \n\n" + response);
    // console.log("RESPONSE.JSON() \n\n" + data);
    console.log("** Your Query : **\n --> " + question);
    console.log("\n** WOZO Reply : **\n --> " + data.steps[1].content[0].text);
    console.log("DATA.STRINGIFY \n\n" + JSON.stringify(data, null, 2));
  }
  catch (error) {
    console.error("AI request failed:", error.message);
    return null;
  }
}
// console.log(instructions);
// console.log(knowledge);






///// CONFIRMATION OF CLIENT DETAILS, CHECKING CLIENT REPLY

// ─── Part D1b: understand the client's reply to the confirmation ───

// Answer shape: decision (one of 3) + corrections (the same 7 fields as leadSchema).
// In corrections, ONLY changed fields have values; unchanged fields are null.
const confirmationSchema = {
    type: "object",
    properties: {
        decision: { type: "string", enum: ["confirmed", "correction", "other"] },
        corrections: {
            type: "object",
            properties: leadSchema.properties,   // reuse the 7 fields from Part B (a schema inside a schema)
            required: leadSchema.required
        }
    },
    required: ["decision", "corrections"]
};

// Input: reply = the client's message (text); lead = their saved lead (so the AI sees what was shown).
// Output: { decision, corrections } or null if the AI can't be used. Used by the webhook (D3).
export async function checkConfirmationUsingAi(reply, lead) {
    if (getAIUsageToday() >= MAX_AI_CALLS_PER_DAY) {
        console.log("Daily AI cap reached, confirmation check skipped");
        return null;
    }
    addAIUsage();

    // The 7 details as text lines ("Branch: G-11"): no phone number is sent
    const shownDetails = LEAD_FIELDS.map(field => `${field.label}: ${lead[field.key]}`).join("\n");

    try {
        const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
            method: "POST",
            headers: {
                "x-goog-api-key": process.env.GEMINI_API_KEY,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: process.env.GEMINI_MODEL,
                system_instruction: confirmationRules,
                input: `Details shown to the client:\n${shownDetails}\n\nClient's reply:\n${reply}`,
                response_format: { type: "text", mime_type: "application/json", schema: confirmationSchema },
                store: false
            })
        });

        const data = await response.json();
        if (!response.ok || data.error) {
if (!response.ok || data.error) {
    // Print Google's whole error reply, so we see the exact reason
    console.error("Confirmation check error:", response.status, JSON.stringify(data, null, 2));
    return null;
}            return null;
        }

        // Same as extractLeadDetails: the JSON text is in the last step → parse it into an object
        return JSON.parse(data.steps?.at(-1)?.content?.[0]?.text);

    } catch (error) {
        console.error("Confirmation check failed:", error.message);
        return null;
    }
}





/////SUMMARY WRITING USING AI

const summaryRules = `You write a short internal note for WorkZone's Sales Manager about a new lead.
Use ONLY what is in the conversation. Never invent anything.
Write 2-3 lines in English: what the client needs, what they asked about, and anything notable
(e.g. budget concerns, preferred start date, urgency).`;

// Input: chats = an array of saved chat objects ({ message, reply, ... }) from chats.json.
// Output: the summary text, or null if the AI can't be used. Used by the webhook after YES.
export async function summarizeLead(chats) {
    if (getAIUsageToday() >= MAX_AI_CALLS_PER_DAY) {
        console.log("Daily AI cap reached, summary skipped");
        return null;
    }
    addAIUsage();

    // Both sides of the chat, as text only ("Client: ..." / "Wozo: ..."): the full story
    const transcript = chats.map(chat => `Client: ${chat.message}\nWozo: ${chat.reply}`).join("\n");

    try {
        const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
            method: "POST",
            headers: {
                "x-goog-api-key": process.env.GEMINI_API_KEY,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: process.env.GEMINI_MODEL,
                system_instruction: summaryRules,
                input: `Conversation:\n${transcript}`,
                store: false
            })
        });

        const data = await response.json();
        if (!response.ok || data.error) {
            console.error("Summary error:", response.status, JSON.stringify(data, null, 2));
            return null;
        }

        // Plain text (no schema) → read it like askAI: the "model_output" step's text part
        const output = data.steps?.find(step => step.type === "model_output");
        return output?.content?.find(part => part.type === "text")?.text?.trim() ?? null;

    } catch (error) {
        console.error("Summary request failed:", error.message);
        return null;
    }
}

