import express from "express";
import { getReply } from "./brain.js";
import saveChat, { blockNumber, countRecentChats, findPreviousAnswer, getRecentChats, isBlocked } from "./storage.js";
import { sendReply } from "./whatsapp.js";
import { getLead, updateLead, cleanDetails,nextMissingField, buildLeadConfirmationMsg, isYes, completeLead } from "./leads.js";
import { askAI, extractLeadDetailsUsingAI, checkConfirmationUsingAi, summarizeLead } from "./ai.js";

const FALLBACK = `> FALLBACK:\n I am *"WOZO"* an AI Bot and this stays unknown to me at this moment. Therefore I have forwarded the query to a real person in charge. He'll be reaching you soon. Have a nice day.`;
const MAX_REPLIES_PER_HOUR = 30; //30
const LIMIT_NOTICE = "You've sent a lot of messages that need to be answered by a real person in charge. Please be patient, our team will get back to you shortly.";
const SPAM_LIMIT = 10;          // messages...
const SPAM_WINDOW_MINUTES = 10;  // ...within this many minutes = auto-block
const HISTORY_OF_MESSAGES_COUNT = 10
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

// Arrival times per number, kept in memory between messages
const incomingTimes = new Map();
// Records this message; true if the number hit SPAM_LIMIT within the window
function isSpamming(phone) {
    const since = Date.now() - SPAM_WINDOW_MINUTES * 60000;
    const times = (incomingTimes.get(phone) ?? []).filter(t => t > since);
    times.push(Date.now());
    incomingTimes.set(phone, times);
    return times.length >= SPAM_LIMIT;
}



app.post("/webhook", async (req, res) => {
    res.sendStatus(200);   // always tell Meta "received", first

    try {
        const data = req.body.entry?.[0]?.changes?.[0]?.value;
        const msg = data?.messages?.[0];
        if (!msg) return;   // guard clause: not a customer message (e.g. a status update)

        // ─── Step 18 A: duplicate message ids ───
        if (processedIds.has(msg.id)) {
            console.log("Duplicate message ignored:", msg.id);
            return;
        }
        processedIds.add(msg.id);
        if (processedIds.size > 1000) processedIds.clear();   // FIX 1: .size

        // ─── Step 18 C: blocked / spamming numbers ───
        if (isBlocked(msg.from)) return;

        if (isSpamming(msg.from)) {
            blockNumber(msg.from);
            incomingTimes.delete(msg.from);
            const unblockAt = new Date(Date.now() + 24 * 3600000).toLocaleString("en-PK", {
                timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short"
            });
            await sendReply(msg.from, `Your messages are being treated as spam, so automatic replies are paused until ${unblockAt}. Our team may still contact you.`);
            console.log("Auto-blocked:", msg.from);   // FIX 8: logged once
            return;
        }

        const name = data.contacts?.[0]?.profile?.name;
        const from = msg.from;
        const text = msg.text?.body;
        if (!text) return;   // FIX 2: guard clause, everything below can rely on text

        // ─── Step 18 B: per-number hourly limit ───
        const recentCount = countRecentChats(from, 60);
        if (recentCount >= MAX_REPLIES_PER_HOUR) {
            if (recentCount === MAX_REPLIES_PER_HOUR) {
                await sendReply(from, LIMIT_NOTICE);
                saveChat({ source: "whatsapp", phone: from, name: name, message: text,
                           reply: LIMIT_NOTICE, answered: false, answeredBy: "limit reached" });
            }
            console.log("Rate limit reached for", from);
            return;
        }

        // ─── Step 18 A2: repeat filter ───
        let answer = null;
        let answeredBy = "none";

        const lastSimilarFound = findPreviousAnswer(from, text);
        if (lastSimilarFound) {
            const ageInMinutes = (Date.now() - new Date(lastSimilarFound.time).getTime()) / 60000;
            if (ageInMinutes < 2) {
                console.log("Message repeated within 2 minutes, ignored:", text);
                return;
            }
            if (ageInMinutes < 24 * 60 && lastSimilarFound.answered) {   // FIX 3: .answered
                answer = lastSimilarFound.reply;
                answeredBy = "repeat";
            }
        }

        // ─── Step 20: lead capture ───
        let askFor = [] || null;            // FIX 4: one detail at a time → starts as null
        let confirmationText = null;  // set when all 7 details were just filled
        let lead = getLead(from);

        // Signed clients: only the Sales Manager replies
        if (lead?.status === "client") {
            console.log("Existing client, bot stays silent for:", from);
            return;
        }

        // Part D3: waiting for confirmation → handle the reply, then STOP
        if (lead?.status === "confirming") {
            let reply;   // FIX 6: ONE variable for all 3 branches, used in send + save
            let result = null;

            let decision = "confirmed";
            if (!isYes(text)) {
                result = await checkConfirmationUsingAi(text, lead);
                decision = result?.decision ?? "other";   // AI unavailable → "other"
            }

            if (decision === "confirmed") {
                const summary = await summarizeLead(getRecentChats(from, 30));
                completeLead(from, summary ?? "Summary not available.");
                reply = `Thank you, ${lead.name}! Your details are confirmed. Our team will contact you shortly.`;

            } else if (decision === "correction") {
                // ONLY the corrected details change (nulls are skipped by updateLead)
                const updatedLead = updateLead(from, cleanDetails(result));
                reply = buildLeadConfirmationMsg(updatedLead);

            } else {
                // A question → answer it + remind them to confirm
                const aiAnswer = await askAI(text, getRecentChats(from, HISTORY_OF_MESSAGES_COUNT));
                reply = `${aiAnswer ?? FALLBACK}\n\nPlease reply YES to confirm your details above, or tell me what to change.`;
            }

            await sendReply(from, reply);
            saveChat({ source: "whatsapp", phone: from, name: name, message: text,
                       reply: reply, answered: true, answeredBy: "lead-confirmation" });
            return;
        }

        // Part C: still collecting → pick up details, choose ONE to ask about
        if (lead === null || lead.status === "collecting") {
            const recentMessages = getRecentChats(from, HISTORY_OF_MESSAGES_COUNT).map(chat => chat.message);
            const details = cleanDetails(await extractLeadDetailsUsingAI([...recentMessages, text]));
            const gaveSomething = details !== null && Object.values(details).some(value => value !== null);

            if (lead !== null || gaveSomething) {
                lead = updateLead(from, details);
                if (lead.status === "collecting") {
                    askFor = nextMissingField(lead);                    // FIX 5: ONE detail
                } else if (lead.status === "confirming") {
                    confirmationText = buildLeadConfirmationMsg(lead);  // all 7 just filled
                }
            }
        }

        // ─── FIX 7: the normal answer (AI → keywords → fallback) ───
        if (answer === null) {
            answer = await askAI(text, getRecentChats(from, HISTORY_OF_MESSAGES_COUNT), askFor);
            if (answer !== null) answeredBy = "ai";
        }
        if (answer === null) {
            answer = getReply(text);
            if (answer !== null) answeredBy = "faq";
        }

        let finalText = answer ?? FALLBACK;
        if (confirmationText !== null) {
            finalText += `\n\n${confirmationText}`;   // show the 7 details to confirm
        }

        await sendReply(from, finalText);
        saveChat({ source: "whatsapp", phone: from, name: name, message: text,
                   reply: finalText, answered: answer !== null, answeredBy: answeredBy });

    } catch (error) {
        console.error("Webhook error:", error.message);   // log it, don't crash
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