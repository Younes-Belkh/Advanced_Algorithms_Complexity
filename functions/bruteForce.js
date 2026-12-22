function bruteForce(prices, n) { // prices array + bar length (asked or remaining)
  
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




module.exports = bruteForce