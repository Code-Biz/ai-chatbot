import fs, { read } from "node:fs";



function readChats() {
    let text = fs.readFileSync("./chats.json", "utf8");

    if (!text.trim()) {
        text = "[]";
    }

    return JSON.parse(text);
}

export function findPreviousAnswer(phone, text) {
    const smallCaseNormalized = text.trim().toLowerCase();
    const foundChats = readChats().filter(chat => chat.phone === phone);

    const match = foundChats.findLast(
        chat => chat.message?.trim().toLowerCase() === smallCaseNormalized
    );

    return match ?? null;
}

export function countRecentChats(phone, minutes){

    const timeSinceOneHourBeforeFromNow = Date.now() - minutes * 60000;
    
    const foundChats = readChats().filter(chat => chat.phone === phone && new Date(chat.time).getTime() > timeSinceOneHourBeforeFromNow);

    return foundChats.length();
}


export default function saveChat(chat){

    const chats=readChats();
    const currentTime= new Date().toISOString();
    const record = {...chat, time:currentTime}
    
    chats.push(record)
    fs.writeFileSync("./chats.json", JSON.stringify(chats,null,2))    
}

export function getRecentChats(phone,limit="3")
    {

    const chats = readChats();
    const foundChats= chats.filter(chat=> chat.phone === phone);
    
    return foundChats.slice(-limit);

}

