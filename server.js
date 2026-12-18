import express from "express";
import { getReply } from "./brain.js";

const app = express();
const port = 3000;
app.use(express.json());

app.get("/", (req,res)=>{
    res.send("WorkZone bot is running");
})

app.post("/chat",(req,res)=>{
    const msg=req.body.message;

    const reply=getReply(msg);

    if(reply !== null){
        res.json({reply:reply})
    }
    else{
        res.json({reply:"Let me connect you with our team."})
    }
    //in above line we are converting an objext to json. After conversion the only difference would be double quotes on message keyword. 
    //when the key and the variable have the same name, { reply: reply } can be written as just { reply }.
    })

app.listen(port, ()=>{
    console.log(`Server running on http://localhost:${port}`);
})