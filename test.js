import { askAI } from "./ai.js";

const fakeHistory = [
    { message: "meeting room price?", reply: "Meeting rooms cost Rs 2,500 per hour and seat up to 8 people." }
];

console.log("Without history:", await askAI("and for 12 people?"));
console.log("With history:   ", await askAI("and for 12 people?", fakeHistory));