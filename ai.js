import { response } from "express";
import faqs from "./faqs.js"
import { addAIUsage, getAIUsageToday } from "./storage.js";
const knowledge = faqs.map(faq => "-" + faq.answer).join("\n\n");


const MAX_AI_CALLS_PER_DAY = 40;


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
  required: ["name", "branch", "businessNature", "teamSize", "companyRegistered", "workingHours", "requirement"]
}

// Rules for picking out lead details (used by extractLeadDetails below).
// The schema controls the SHAPE of the answer; these rules control the MEANING.
const leadRules = `You extract lead details for WorkZone, a coworking space in Islamabad.
Read ONLY the client's messages below.
Fill a field ONLY if the client clearly said it. Never guess. If a detail is not clearly stated, use null.
Messages may be in English or Roman Urdu. Write every value in English.

Fields:
- name: only the client's own name, only if they said it. Not a company name, not someone else's name.
- branch: the WorkZone branch the client wants. Use exactly one of: "E-11", "G-11", "Blue Area", "Gulberg Greens".
  Map spelling variations (e.g. "g11", "G 11" → "G-11"; "gulberg" → "Gulberg Greens"). Any other place → null.
- businessNature: the kind of business or work the client does, in a few words (e.g. "Software house", "Freelance designer").
- teamSize: the number of people who will work, as digits (e.g. "6"). If they give a range, keep it (e.g. "6-8").
- companyRegistered: "Yes" if the client says their company is registered, "No" if they say it is not. Otherwise null.
- workingHours: the client's usual working hours as they said them (e.g. "9am to 6pm", "night shift").
- requirement: everything that the client needs from WorkZone, combined into ONE precise line (max 1.5 lines).`;


const instructions = `You are the Wozo a friendly WhatsApp assistant for WorkZone, a coworking space in Islamabad.
Answer ONLY using the information below or a limited modification and formatting of that. Keep answers short (3-5 sentences).
Use a very nice interactive, neat, emphasizing and clean easy to read formatting for your responses.
You may see the previous conversation. Use it only to understand the new message, and answer only the new message.
Respond only in the language the query is asked english, urdu, roman or any other. follow it strictly.
If there is not any answer, then only reply with exactly: UNKNOWN
Never invent prices, addresses or facts. 

WorkZone information:
${knowledge}`;


export async function extractLeadDetailsUsingAI(clientMessages) {

  const messagesText = clientMessages.map(text => `- ${text}`).join("\n");

  if (getAIUsageToday() >= MAX_AI_CALLS_PER_DAY) {
      console.log("Daily AI cap reached, AI skipped");
      return null;
    }
  

  addAIUsage();

  try {

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions",{
      method:"POST",
      headers:{
        "x-goog-api-key":process.env.GEMINI_API_KEY,
        "Content-Type":"application/json"
      },
      body: JSON.stringify({
        model:process.env.GEMINI_MODEL,
        system_instruction: leadRules,
        input: `Client's messages: \n${messagesText}`,
        "response_format":{
          type:"text",
          "mime_type": "application/json",
           "schema": leadSchema
        },
        store:false,
      })
      });

      
      const data = await response.json();

      if(!response.ok || data.error){
        console.log("Lead extraction error:", data.error?.message ?? response.status);
        return null;
      }

      const jsonText = data.steps?.at(-1)?.content?.[0]?.text;
           
      return JSON.parse(jsonText);


  } catch (error) {
    console.log(error.message);
  
  }
}



export async function askAI(question, history = []) {

  let query = question;

  if (history.length > 0) {
    const transcript = history.map(chat => `Client: ${chat.message}\nWozo: ${chat.reply}`).join("\n");
    query = `Previous Conversation: \n${transcript}\n\nNew message by same client: ${question}`;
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


