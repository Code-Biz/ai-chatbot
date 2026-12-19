import fs from "node:fs";

export default function saveChat(chat){

    let fetchedJson=fs.readFileSync("./chats.json", "utf8");
    if(!fetchedJson.trim()){
        fs.writeFileSync("./chats.json", JSON.stringify([],null,2))
        fetchedJson=fs.readFileSync("./chats.json", "utf8");
    }
    const chats=JSON.parse(fetchedJson);
    const currentTime= new Date().toISOString();
    const record = [{...chat, time:currentTime}]
    
    chats.push(record)
    fs.writeFileSync("./chats.json", JSON.stringify(chats,null,2))
    console.log(chats);
    
}

