function greedyNoLog(prices, n) {
  const order = prices
    .map((p, idx) => ({ len: idx + 1, ratio: p / (idx + 1) }))
    .sort((a, b) => b.ratio - a.ratio);
  let best = 0;
  const cuts = [];
  for (const { len } of order) {
    while (len <= n) {
      n -= len;
      best += prices[len - 1];
      cuts.push(len);
    }
  }
  return { best, cuts };
}

// module.exports = greedy


function greedy(prices, n, log) {
  let left = n
  let best = 0
  let cuts = []

  while (left > 0) {
    // find the piece with the best price per unit that still fits
    let piece = 1
    for (let i = 2; i <= left; i++) {
      if (prices[i - 1] / i >= prices[piece - 1] / piece) {
        piece = i
      }
    }

    cuts.push(piece)
    best = best + prices[piece - 1]
    left = left - piece

    if (log !== null) {
      log.push({ text: "cut " + piece + ", revenue " + best + ", left " + left, cuts: cuts.slice() })
    }
  }
  return { best: best, cuts: cuts }
}