def greedy(prices, n):
    order = sorted(range(1, len(prices) + 1),
                   key=lambda i: prices[i - 1] / i, reverse=True)
    total, cuts = 0, []
    for i in order:
        while i <= n:
            n -= i
            total += prices[i - 1]
            cuts.append(i)
    return total, cuts