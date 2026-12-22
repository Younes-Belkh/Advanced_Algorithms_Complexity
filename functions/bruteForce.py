def brute_force(prices, n):
    if n == 0:
        return 0, []
    best, cuts = 0, []
    for first in range(1, n + 1):
        rest, rest_cuts = brute_force(prices, n - first)
        total = prices[first - 1] + rest
        if total > best:
            best, cuts = total, [first] + rest_cuts
    return best, cuts