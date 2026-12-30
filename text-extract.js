// Tests extractLeadDetails alone, with made-up client messages
import { extractLeadDetailsUsingAI } from "./ai.js";

console.log("3:", await  extractLeadDetailsUsingAI([
    " Hi, this is Jeff. I live in Rahul Bindi and a software engineer who is going to onboard Her team and therefore looking for an office. So I expect that I would be having a team of four to 10 persons and and my shift would be mostly from from morning and like around 9:00 AM to 9:00 PM And my company would be like take that.com and I'm the CEO of telethat .com and and My budget is around 50,000 per month And We expect a meeting room to be used on daily basis for like one hour Apart from that office. I hope you understand what I want"
]));
