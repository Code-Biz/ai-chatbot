const groups = [
  { team: "A", members: ["Ali", "Sara"] },
  { team: "B", members: ["Umar", "Hina"] }
];

for (const g of groups) {
  for (const m of g.members) {
    console.log(g.team + ": " + m);
  }
}