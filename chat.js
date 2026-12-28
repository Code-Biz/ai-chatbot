// import { getReply } from "./brain.js";
// import readline from "node:readline";

// const rl = readline.createInterface({
//     input: process.stdin,
//     output: process.stdout
// });

// function ask(){
//     rl.question("You:", (answer)=>{

//         if(answer.toLowerCase()==="bye")
//         {
//             console.log("Bot: Goodbye!");
//             rl.close();
//             return
//         }
        
//         const reply=getReply(answer)
//         if(reply !==null){
//             console.log("Bot: "+reply);
//         }
//         else {
//             console.log("Bot: Let me connect you with our team. Hang tight!");
//         }

//         ask();
//         ;})
//     }
    
// ask();