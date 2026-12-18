import express from "express";
import { getReply } from "./brain.js";
import saveChat from "./storage.js";
const

    app = express();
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

app.post("/chat", (req, res) => {
    const msg = req.body.message;

    const reply = getReply(msg);

    if (reply !== null) {
        res.json({ reply: reply })
        saveChat(msg, reply);
    }
    else {
        res.json({ reply: "Let me connect you with our team." })
        saveChat(msg, reply);
    }
    //in above line we are converting an objext to json. After conversion the only difference would be double quotes on message keyword. 
    //when the key and the variable have the same name, { reply: reply } can be written as just { reply }.
})

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
})