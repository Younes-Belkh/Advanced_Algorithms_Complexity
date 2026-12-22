def dynamic(prices, n):
    best = [0] * (n + 1)
    first = [0] * (n + 1)
    for length in range(1, n + 1):
        for i in range(1, length + 1):
            total = prices[i - 1] + best[length - i]
            if total > best[length]:
                best[length], first[length] = total, i
    cuts, left = [], n
    while left > 0:
        cuts.append(first[left])
        left -= first[left]
    return best[n], cuts