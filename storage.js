import fs from "node:fs";

function readChats() {
    let text = fs.readFileSync("./chats.json", "utf8");

    if (!text.trim()) {
        text = "[]";
    }

    return JSON.parse(text);
}

export default function saveChat(chat){

    const chats=readChats();
    const currentTime= new Date().toISOString();
    const record = {...chat, time:currentTime}
    
    chats.push(record)
    fs.writeFileSync("./chats.json", JSON.stringify(chats,null,2))
    console.log(chats);
    
}

export function getRecentChats(phone,limit="3")
    {

    const chats = readChats();
    const foundChats= chats.filter(chat=> chat.phone === phone);
    
    return foundChats.slice(-limit);

}

