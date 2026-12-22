const bruteForce = require("./functions/bruteForce.js")
const greedy= require("./functions/greedy.js")
const dynamic = require ("./functions/dynamic.js")

const prices = [1, 5, 8, 9, 10, 17, 17, 20, 24, 30]

for (const algo of [bruteForce, greedy, dynamic]) {
  console.log(algo.name, algo(prices, 4));
}