import fs from "node:fs";


function test(message,reply){

    let fetchedJson=fs.readFileSync("./chats.json", "utf8");
    if(!fetchedJson.trim()){
        fs.writeFileSync("./chats.json", JSON.stringify([],null,2))
        fetchedJson=fs.readFileSync("./chats.json", "utf8");
    }
    const chats=JSON.parse(fetchedJson);
    const currentTime= new Date().toISOString();
    
    chats.push({
        message,reply, time:currentTime,
    })
    fs.writeFileSync("./chats.json", JSON.stringify(chats,null,2))
    console.log(chats);
    
}

test("Do you have parking", "No we dont");