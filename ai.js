import faqs from "./faqs.js"
const knowledge = faqs.map(faq=> "-"+faq.answer).join("\n\n");

const instructions = `You are the friendly WhatsApp assistant for WorkZone, a coworking space in Islamabad.
Answer ONLY using the information below or a limited modification and formatting of that. Keep answers short (1-3 sentences) and must properly format the answer.
If the customer writes in Roman Urdu, reply in Roman Urdu.
If there is not any answer or any relevant info at all  in the WorkZone information try give a better response from what you get and if its not possible also, then only reply with exactly: UNKNOWN
Never invent prices, addresses or facts. 

WorkZone information:
${knowledge}`;

export async function askAI(question) {

  try{

  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
   
    method:"POST",
    headers:{
    "x-goog-api-key":process.env.GEMINI_API_KEY,
    "Content-Type":"application/json"},
    body: JSON.stringify({
    "model":process.env.GEMINI_MODEL,
    "system_instruction": instructions,
    "input": question,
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


