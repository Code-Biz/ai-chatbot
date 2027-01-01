import fs, { read } from "node:fs";

const AUTO_BLOCK_HOURS = 0.02;

// Private helper: creates the file with a starting value if it doesn't exist yet.
// Called at the start of readChats(), readBlocked() and readUsage().
function ensureFile(path, startingText) {
    if (!fs.existsSync(path)) {
        fs.writeFileSync(path, startingText);
        console.log("Created missing file:", path);
    }
}

function readChats() {
    
    ensureFile("./data/chats.json", "[]");
    let text = fs.readFileSync("./data/chats.json", "utf8");

    if (!text.trim()) {
        text = "[]";
    }

    return JSON.parse(text);
}

function readBlockedNumbers() {
    ensureFile("./data/blocked.json", "[]");
    let text = fs.readFileSync("./data/blocked.json", "utf8");
    if (!text.trim()) {
        text = "[]";
    }
    return JSON.parse(text);
}

function readAiUsage(){
    ensureFile("./ai-usage.json", JSON.stringify({ date: "", count: 0 }));
    let text = fs.readFileSync("./ai-usage.json", "utf8");

    if(text.trim()===""){
        text = JSON.stringify({date:"", count:0});
    }

    return JSON.parse(text);
}


function addBlockedNumbers(freshBlockedList) {
    fs.writeFileSync("./data/blocked.json", JSON.stringify(freshBlockedList, null, 2));
}

// Private helper: gets the phone number from either entry formats of JSON i.e manually entered string or from auto created object .
function getPhoneBasedOnType(entry) {
    return typeof entry === "string" ? entry : entry.phone;
}

// Private helper: true if this entry is an auto-block older than AUTO_BLOCK_HOURS.
function isExpired(entry) {
    if (typeof entry === "string") return false;   // manual block: never expires
    if (entry.reason !== "auto") return false;     // only auto-blocks expire

    // 3600000 ms = 1 hour
    const blockedTime = new Date(entry.blockedAt).getTime();   // when it was blocked
    const ageInMs = Date.now() - blockedTime;                    // how long ago (milliseconds)
    const ageInHours = ageInMs / 3600000;                        // 3,600,000 ms = 1 hour

    return ageInHours >= AUTO_BLOCK_HOURS;
}

// Returns true if the number is blocked.
// It also deletes auto-blocks that are 24+ hours old — that is how numbers get unblocked.
export function isBlocked(phone) {
    const currentBlockedNumbers = readBlockedNumbers();

    // Keep only the entries that have NOT expired
    const filteredUnexpiredBlocks = currentBlockedNumbers.filter(number => isExpired(number) === false);

    // If some entries expired, save the shorter list to the file
    if (filteredUnexpiredBlocks.length !== currentBlockedNumbers.length) {
        addBlockedNumbers(filteredUnexpiredBlocks);
    }

    // Is this phone number in the active list?
    for (const entry of filteredUnexpiredBlocks) {
        if (getPhoneBasedOnType(entry) === phone) {
            return true;
        }
    }
    return false;
}

// Adds a number to the list as an auto-block, with the current time.
// Called from server.js when a number sends 100 messages in 10 minutes.
export function blockNumber(phone) {
    const currentBlockedNumbers = readBlockedNumbers();

    // If the number is already in the list, do nothing
    for (const entry of currentBlockedNumbers) {
        if (getPhone(entry) === phone) {
            return;
        }
    }

    // Add the new auto-block entry and save
    currentBlockedNumbers.push({
        phone: phone,
        reason: "auto",
        blockedAt: new Date().toISOString()   // the current time
    });
    addBlockedNumbers(currentBlockedNumbers);
}

export function findPreviousAnswer(phone, text) {
    const smallCaseNormalized = text.trim().toLowerCase();
    const foundChats = readChats().filter(chat => chat.phone === phone);

    const match = foundChats.findLast(
        chat => chat.message?.trim().toLowerCase() === smallCaseNormalized
    );

    return match ?? null;
}


// ─── Part D: daily AI cap ─────────────────────────────────────────

// Today's date in Pakistan time, as text like "2026-12-28".
function todayInPakistan() {
    return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
}

// Returns how many AI calls were made today.
// If the saved date isn't today, a new day has started, so the count is 0.


export function getAIUsageToday() {
    const usage = readAiUsage();

    if (usage.date !== todayInPakistan()) {
        return 0;
    }
    return usage.count;
}

// Adds 1 to today's AI call count (starting from 0 on a new day).
// Called by askAI() in ai.js, every time it sends a request to Google.
export function addAIUsage() {
    const today = todayInPakistan();
    const usage = readAiUsage();

    let count = 0;
    if (usage.date === today) {
        count = usage.count;     // same day: continue counting
    }

    fs.writeFileSync("./ai-usage.json", JSON.stringify({ date: today, count: count + 1 }, null, 2));
}



export function countRecentChats(phone, minutes){

    const timeSinceOneHourBeforeFromNow = Date.now() - minutes * 60000;
    const foundChats = readChats().filter(chat => chat.phone === phone && new Date(chat.time).getTime() > timeSinceOneHourBeforeFromNow);
    return foundChats.length;
}


export default function saveChat(chat){

    const chats=readChats();
    const currentTime= new Date().toISOString();
    const record = {...chat, time:currentTime}
    
    chats.push(record)
    fs.writeFileSync("./data/chats.json", JSON.stringify(chats,null,2))    
}

export function getRecentChats(phone,limit="5")
    {

    const chats = readChats();
    const foundChats= chats.filter(chat=> chat.phone === phone);
    return foundChats.slice(-limit);

}

