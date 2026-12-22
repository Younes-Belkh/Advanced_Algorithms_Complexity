function greedy(prices, n) {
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

module.exports = greedy