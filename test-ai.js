import { askAI } from "./ai.js";
import fs from "node:fs"

// const read= fs.

console.log("1:", await askAI("how much to book a room for my team's call?"));
console.log("2:", await askAI("mitng rum kitny ka hai"));
console.log("3:", await askAI("do you have a gym?"));