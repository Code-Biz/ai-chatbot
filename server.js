import express from "express";
import { getReply } from "./brain.js";
import saveChat, { countRecentChats, findPreviousAnswer, getRecentChats } from "./storage.js";
import { sendReply } from "./whatsapp.js";
import { askAI } from "./ai.js";

const FALLBACK = `> FALLBACK:` + `I am *"WOZO"* an AI Bot and this stays unknown to me at this moment. Therefore I have forwarded the query to a real person in charge. He'll be reaching you soon. Have a nice day (*_*)`;
const MAX_REPLIES_PER_HOUR = 30;
const LIMIT_NOTICE = "You've sent a lot of messages that need to be answered by a real person in charge. Please be patient, our team will get back to you shortly.";

const app = express();
const port = 3000;
app.use(express.json());

app.get("/webhook", (req, res) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];
    console.log(mode === "subscribe", token === process.env.VERIFICATION_TOKEN);

    if (mode === "subscribe" && token === process.env.VERIFICATION_TOKEN) {
        console.log("Webhook verified ✅");
        res.status(200).send(challenge);
    } else {
        res.sendStatus(403);
        console.log("Webhook Not Verified");
    }
});

const processedIds = new Set();

app.post("/webhook", async (req, res) => {
    res.sendStatus(200);   // 1. always tell Meta "received", first


    try {
        const data = req.body.entry?.[0]?.changes?.[0]?.value;
        const msg = data?.messages?.[0];

        if (msg) {   // 2. only real customer messages
            if (processedIds.has(msg.id)) {
                console.log("Duplicate message ignore: ", msg.id);
                return;
            }
            processedIds.add(msg.id);
            console.log(processedIds);

            if (processedIds > 1000) {
                processedIds.clear();
            }
            const name = data.contacts?.[0]?.profile?.name;
            const from = msg.from;
            const text = msg.text?.body;

            // console.log(JSON.stringify({ From: name, Phone: from, Message: text }, null, 2));

            if (text) {
                // let answer = getReply(text);
                // let answeredBy = "faq";

                // ** IF MESSAGES RECIEVED OR MORE THAN 30 WITHIN AN HOUR, LIMIT NEEDS TO BE APPLIED. THIS KEEPS A CHECK ON A SPAM ATTACK. SO NOBODY WILL BE ABLE TO SPAM THE CHAT WITH MORE THAN 30 MESSAGES PER HOUR
                const recentMsgsReceivedToServerTotalCount =countRecentChats(from,60); 
                if(recentMsgsReceivedToServerTotalCount>=MAX_REPLIES_PER_HOUR){
                    if(recentMsgsReceivedToServerTotalCount === MAX_REPLIES_PER_HOUR){
                        
                        await sendReply(from, LIMIT_NOTICE);
                        saveChat({
                            source: "whatsapp",
                            phone: from,
                            name: name,
                            message: text,
                            reply: LIMIT_NOTICE,
                            answered: false,
                            answeredBy: "limit"
                        });
                         }

                          console.log("Rate limit reached for", from);
                          return;
                    }
            }

                let answer = null;
                let answeredBy = "none";

                const lastSimilarFound = findPreviousAnswer(from, text)
                if (lastSimilarFound) {
                    //  
                    const ageInMinutes = (Date.now() - new Date(lastSimilarFound.time).getTime()) / 60000;

                    if (ageInMinutes < 2) {
                        console.log("Messaged repeated within 2 Minutes, therefore ignored: ", text);
                        return;
                    }

                    if (ageInMinutes < 24 * 60 && lastSimilarFound) {
                        answer = lastSimilarFound.reply;
                        answeredBy = "repeat";
                    }
                }

                if (answer === null) {
                    const history = getRecentChats(from, 5);
                    answer = await askAI(text, history);
                    if (answer !== null) answeredBy = "ai";
                }

                const finalText = answer ?? FALLBACK;
                await sendReply(from, finalText);
                saveChat({
                    source: "whatsapp",
                    phone: from,
                    name: name,
                    message: text,
                    reply: finalText,
                    answered: answer !== null,
                    answeredBy: answeredBy
                })
        }
    } catch (error) {
        console.error("Webhook error:", error.message);   // 3. log it, don't crash
    }
});

app.post("/chat", (req, res) => {
    const msg = req.body.message;

    const reply = getReply(msg);

    if (reply !== null) {
        res.json({ reply: reply })
        saveChat({
            source: "web widget",
            message: message,
            reply: reply,
            answered: reply !== null
        });
    }
    else {
        res.json({ reply: "Let me connect you with our team." })
        saveChat({
            source: "web widget",
            message: message,
            reply: reply,
            answered: reply !== null
        });
    }
    //in above line we are converting an objext to json. After conversion the only difference would be double quotes on message keyword. 
    //when the key and the variable have the same name, { reply: reply } can be written as just { reply }.
})

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
})