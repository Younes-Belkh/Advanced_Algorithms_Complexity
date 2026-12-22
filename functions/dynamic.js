function dynamicNoLog(prices, n) {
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

// module.exports = dynamic

function dynamic(prices, n, log) {
  let best = [0]
  let first = [0]

  for (let length = 1; length <= n; length++) {
    best[length] = -1
    for (let i = 1; i <= length; i++) {
      let total = prices[i - 1] + best[length - i]
      if (total > best[length]) {
        best[length] = total
        first[length] = i
      }
    }

    if (log !== null) {
      log.push({ text: "length " + length + ": best " + best[length] + ", first piece " + first[length], cuts: getCuts(first, length) })
    }
  }
  return { best: best[n], cuts: getCuts(first, n) }
}

function getCuts(first, length) {
  let cuts = []
  while (length > 0) {
    cuts.push(first[length])
    length = length - first[length]
  }
  return cuts
}