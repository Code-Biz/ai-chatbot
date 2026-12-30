import faqs from "./faqs.js"
import { addAIUsage, getAIUsageToday } from "./storage.js";
const knowledge = faqs.map(faq=> "-"+faq.answer).join("\n\n");

const instructions = `You are the Wozo a friendly WhatsApp assistant for WorkZone, a coworking space in Islamabad.
Answer ONLY using the information below or a limited modification and formatting of that. Keep answers short (3-5 sentences).
Use a very nice interactive, neat, emphasizing and clean easy to read formatting for your responses.
You may see the previous conversation. Use it only to understand the new message, and answer only the new message.
Respond only in the language the query is asked english, urdu, roman or any other. follow it strictly.
If there is not any answer, then only reply with exactly: UNKNOWN
Never invent prices, addresses or facts. 

WorkZone information:
${knowledge}`;



export async function askAI(question,history=[]) {
  
  let query = question;

  if(history.length>0){
    const transcript = history.map( chat=>`Client: ${chat.message}\nWozo: ${chat.reply}`).join("\n");
    query = `Previous Conversation: \n${transcript}\n\nNew message by same client: ${question}`;  }


  try{
    
    // Part D: daily cap reached? → skip the AI. The webhook then tries keywords, then the fallback.
    // Part D: the most AI calls allowed per day
    const MAX_AI_CALLS_PER_DAY = 40;
    if (getAIUsageToday() >= MAX_AI_CALLS_PER_DAY) {
        console.log("Daily AI cap reached, AI skipped");
        return null;
    }

    // Count this call (it uses quota even if the AI answers UNKNOWN)
    addAIUsage();

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
   
    method:"POST",
    headers:{
    "x-goog-api-key":process.env.GEMINI_API_KEY,
    "Content-Type":"application/json"},
    body: JSON.stringify({
    "model":process.env.GEMINI_MODEL,
    "system_instruction": instructions,
    "input": query,
    store:false
  })
  });

  const data= await response.json();

  if(!response || data.error){
    console.error("**AI Error** : ", data.error?.message ?? response.status);
    return null; 
  }

  const output = data.steps?.find(step => step.type === "model_output");
  const answer = output?.content?.find(part=> part.type === "text")?.text?.trim();

  if(!answer || answer === "UNKNOWN")
  {
    // return null; //Use null until not needed to update or the changing it has no effect
    return `> By Wozo (Beta Version):\n I am "WOZO" an Ai bot for workzone and this query stays unknown to me at this moment. Therefore I have forwarded the query to a real person in charge. He'll be reaching you soon, meanwhile you can ask something else related to WorkZone.`;
  }

  return "> By Wozo (Beta Version):\n" + answer;
  // console.log("RAW RESPONSE \n\n" + response);
  // console.log("RESPONSE.JSON() \n\n" + data);
  console.log("** Your Query : **\n --> " + question);
  console.log("\n** WOZO Reply : **\n --> " + data.steps[1].content[0].text);
  console.log("DATA.STRINGIFY \n\n" + JSON.stringify(data,null,2));
}
catch (error){
console.error("AI request failed:", error.message);
return null;
}
}
// console.log(instructions);
// console.log(knowledge);


