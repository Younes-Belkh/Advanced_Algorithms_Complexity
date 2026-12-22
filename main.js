// nodeJS code

// const bruteForce = require("./functions/bruteForce.js")
// const greedy= require("./functions/greedy.js")
// const dynamic = require ("./functions/dynamic.js")

// const prices = [1, 5, 8, 9, 10, 17, 17, 20, 24, 30]

// for (const algo of [bruteForce, greedy, dynamic]) {
//   console.log(algo.name, algo(prices, 4));
// }


// change to html frontend code for the UI


// big input froze my PC, cap can be increased if needed to be tested
let BRUTE_LIMIT = 18 // bigger than this freezes the tab
let colors = ["#2563eb", "#ea580c", "#16a34a", "#dc2626", "#9333ea", "#0891b2"]

let steps = []
let currentStep = -1

document.getElementById("run").addEventListener("click", runAll)
document.getElementById("next").addEventListener("click", nextStep)
document.getElementById("prev").addEventListener("click", previousStep)
document.getElementById("preset").addEventListener("change", loadPreset)
document.getElementById("algo").addEventListener("change", resetSteps)
document.getElementById("prices").addEventListener("input", resetSteps)
document.getElementById("length").addEventListener("input", resetSteps)
document.getElementById("save").addEventListener("click", saveResults)
document.getElementById("compare").addEventListener("click", compareTimes)
document.getElementById("openChat").addEventListener("click", openChat)
document.getElementById("closeChat").addEventListener("click", closeChat)
document.getElementById("chatForm").addEventListener("submit", sendMessage)
document.getElementById("apiKey").addEventListener("input", saveKey)
document.getElementById("resizer").addEventListener("pointerdown", startResize)

function readPrices() {
  let parts = document.getElementById("prices").value.split(",")
  let prices = []
  for (let i = 0; i < parts.length; i++) {
    prices.push(Number(parts[i]))
  }
  return prices
}

function readLength() {
  return Number(document.getElementById("length").value)
}

function isInputValid(prices, n) {
  for (let i = 0; i < prices.length; i++) {
    if (isNaN(prices[i]) || prices[i] < 0) {
      alert("Prices must be positive numbers separated by commas")
      return false
    }
  }
  if (!Number.isInteger(n) || n < 1 || n > prices.length) {
    alert("N must be a whole number from 1 to " + prices.length)
    return false
  }
  return true
}

function showResult(cardId, name, algo, prices, n) {
  let result = algo(prices, n, null)
  let time = measureTime(algo, prices, n)

  document.getElementById(cardId).textContent = name + ": " + result.best + " [" + result.cuts + "] in " + time + " ms"
  document.getElementById(cardId + "Money").textContent = result.best
  drawRod(cardId + "Rod", result.cuts)

  return { cardId: cardId, revenue: result.best, time: Number(time) }
}

function compareResults(a, b) {
  if (a.revenue !== b.revenue) {
    return b.revenue - a.revenue
  }
  return a.time - b.time
}

function rankResults(results) {
  let places = ["1st", "2nd", "3rd"]
  results.sort(compareResults)

  for (let i = 0; i < results.length; i++) {
    let cardId = results[i].cardId
    document.getElementById(cardId + "Rank").textContent = places[i]
    document.getElementById(cardId + "Box").className = "card place" + (i + 1)
    document.getElementById(cardId + "Box").style.order = i + 1
  }
}

function skipBrute() {
  document.getElementById("bruteCard").textContent = "Brute force: skipped, N too big"
  document.getElementById("bruteCardMoney").textContent = "-"
  document.getElementById("bruteCardRank").textContent = "-"
  document.getElementById("bruteCardRod").innerHTML = ""
  document.getElementById("bruteCardBox").className = "card"
  document.getElementById("bruteCardBox").style.order = 4
}

function runAll() {
  let prices = readPrices()
  let n = readLength()
  if (!isInputValid(prices, n)) {
    return
  }

  let results = []
  if (n <= BRUTE_LIMIT) {
    results.push(showResult("bruteCard", "Brute force", bruteForce, prices, n))
  } else {
    skipBrute()
  }
  results.push(showResult("greedyCard", "Greedy", greedy, prices, n))
  results.push(showResult("dpCard", "DP", dynamic, prices, n))
  rankResults(results)
}

function buildSteps() {
  let prices = readPrices()
  let n = readLength()
  if (!isInputValid(prices, n)) {
    return
  }

  let algo = document.getElementById("algo").value
  if (algo === "brute") {
    if (n > BRUTE_LIMIT) {
      alert("N is too big for brute force")
      return
    }
    bruteForce(prices, n, steps)
  } else if (algo === "greedy") {
    greedy(prices, n, steps)
  } else {
    dynamic(prices, n, steps)
  }
}

function drawRod(rodId, cuts) {
  let rod = document.getElementById(rodId)
  rod.innerHTML = ""
  let used = 0

  for (let i = 0; i < cuts.length; i++) {
    let piece = document.createElement("div")
    piece.style.flex = cuts[i]
    piece.style.background = colors[(cuts[i] - 1) % colors.length]
    piece.textContent = cuts[i]
    rod.appendChild(piece)
    used = used + cuts[i]
  }

  // the part of the rod that is not cut yet
  let left = readLength() - used
  if (left > 0) {
    let empty = document.createElement("span")
    empty.style.flex = left
    rod.appendChild(empty)
  }
}

function showStep() {
  let text = ""
  for (let i = 0; i <= currentStep; i++) {
    text = text + (i + 1) + ". " + steps[i].text + "\n"
  }

  let log = document.getElementById("log")
  log.textContent = text
  log.scrollTop = log.scrollHeight

  if (currentStep >= 0) {
    drawRod("rod", steps[currentStep].cuts)
  } else {
    document.getElementById("rod").innerHTML = ""
  }
}

function nextStep() {
  if (steps.length === 0) {
    buildSteps()
  }
  if (currentStep < steps.length - 1) {
    currentStep = currentStep + 1
    showStep()
  }
}

function previousStep() {
  if (currentStep > 0) {
    currentStep = currentStep - 1
    showStep()
  }
}

function resetSteps() {
  steps = []
  currentStep = -1
  showStep()
}

function loadPreset() {
  document.getElementById("prices").value = document.getElementById("preset").value
  resetSteps()
}
function openChat() {
  document.body.classList.add("chat-open")
}

function closeChat() {
  document.body.classList.remove("chat-open")
}

function sendMessage(event) {
  event.preventDefault() // stops the page from reloading
  askQuestion()
}

function saveKey() {
  localStorage.setItem("groqKey", document.getElementById("apiKey").value)
}

function loadKey() {
  document.getElementById("apiKey").value = localStorage.getItem("groqKey") || ""
}

function resizeChat(event) {
  let width = window.innerWidth - event.clientX
  if (width < 300) {
    width = 300
  }
  if (width > window.innerWidth * 0.7) {
    width = window.innerWidth * 0.7
  }
  document.documentElement.style.setProperty("--chat-width", width + "px")
}

function stopResize() {
  document.body.style.transition = ""
  document.body.style.userSelect = ""
  window.removeEventListener("pointermove", resizeChat)
  window.removeEventListener("pointerup", stopResize)
}

function startResize() {
  document.body.style.transition = "none"
  document.body.style.userSelect = "none"
  window.addEventListener("pointermove", resizeChat)
  window.addEventListener("pointerup", stopResize)
}

loadKey()