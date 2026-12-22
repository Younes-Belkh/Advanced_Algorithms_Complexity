function saveResults() {
  let prices = readPrices()
  let n = readLength()
  if (!isInputValid(prices, n)) {
    return
  }
  runAll()

  let text = "N = " + n + "\n"
  text = text + "prices = " + prices.join(",") + "\n"
  text = text + document.getElementById("bruteCard").textContent + "\n"
  text = text + document.getElementById("greedyCard").textContent + "\n"
  text = text + document.getElementById("dpCard").textContent + "\n"

  let link = document.createElement("a")
  link.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }))
  link.download = "results.txt"
  link.click()
}

// one run is too fast to measure, so run it many times and take the average
function measureTime(algo, prices, n) {
  let runs = 0
  let start = performance.now()
  let elapsed = 0
  while (elapsed < 20) {
    algo(prices, n, null)
    runs = runs + 1
    elapsed = performance.now() - start
  }
  return (elapsed / runs).toFixed(5)
}

function addRow(table, values, cellType) {
  let row = document.createElement("tr")
  for (let i = 0; i < values.length; i++) {
    let cell = document.createElement(cellType)
    cell.textContent = values[i]
    row.appendChild(cell)
  }
  table.appendChild(row)
}

function compareTimes() {
  let prices = readPrices()
  let n = readLength()
  if (!isInputValid(prices, n)) {
    return ""
  }

  let table = document.getElementById("times")
  table.innerHTML = ""
  let headers = ["N", "Brute force (ms)", "Greedy (ms)", "DP (ms)"]
  addRow(table, headers, "th")
  let text = headers.join(" | ") + "\n"

  for (let size = 1; size <= n; size++) {
    let brute = "skipped"
    if (size <= BRUTE_LIMIT) {
      brute = measureTime(bruteForce, prices, size)
    }
    let values = [size, brute, measureTime(greedy, prices, size), measureTime(dynamic, prices, size)]
    addRow(table, values, "td")
    text = text + values.join(" | ") + "\n"
  }
  return text // the assistant reads this
}