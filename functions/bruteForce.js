function bruteForceNoLog(prices, n) { // prices array + bar length (asked or remaining)
  
  if (n === 0) return { best: 0, cuts: [] }; // recursive function, this flag stops it 
  
  let best = 0
  let cuts = [] 

  for (let first = 1; first <= n; first++) {
    const rest = bruteForce(prices, n - first) 
    const total = prices[first - 1] + rest.best
    if (total > best) {
      best = total
      cuts = [first, ...rest.cuts]
    }
  }
  return { best, cuts }
}

// module.exports = bruteForce


//new function with logs for step by step show in the UI
function bruteForce(prices, n, log, done) {
  if (done === undefined) {
    done = []
  }

  if (n === 0) {
    if (log !== null) {
      let revenue = 0
      for (let i = 0; i < done.length; i++) {
        revenue = revenue + prices[done[i] - 1]
      }
      log.push({ text: "tried [" + done + "] revenue " + revenue, cuts: done })
    }
    return { best: 0, cuts: [] }
  }

  let best = -1
  let cuts = []
  for (let first = 1; first <= n; first++) {
    let rest = bruteForce(prices, n - first, log, done.concat(first))
    let total = prices[first - 1] + rest.best
    if (total > best) {
      best = total
      cuts = [first].concat(rest.cuts)
    }
  }
  return { best: best, cuts: cuts }
}