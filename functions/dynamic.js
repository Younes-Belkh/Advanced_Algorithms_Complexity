function dynamic(prices, n) {
  const best = Array(n + 1).fill(0);
  const first = Array(n + 1).fill(0);
  for (let length = 1; length <= n; length++) {
    for (let i = 1; i <= length; i++) {
      const total = prices[i - 1] + best[length - i];
      if (total > best[length]) {
        best[length] = total;
        first[length] = i;
      }
    }
  }
  const cuts = [];
  for (let left = n; left > 0; left -= first[left]) cuts.push(first[left]);
  return { best: best[n], cuts };
}

module.exports = dynamic