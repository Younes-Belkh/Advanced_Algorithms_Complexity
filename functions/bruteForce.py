def brute_force(prices, n, log=None, done=None):
    if done is None:
        done = []

    if n == 0:
        if log is not None:
            revenue = 0
            for piece in done:
                revenue = revenue + prices[piece - 1]
            log.append((f"tried {done} revenue {revenue}", done))
        return 0, []

    best = -1
    cuts = []
    for first in range(1, n + 1):
        rest_best, rest_cuts = brute_force(prices, n - first, log, done + [first])
        total = prices[first - 1] + rest_best
        if total > best:
            best = total
            cuts = [first] + rest_cuts
    return best, cuts