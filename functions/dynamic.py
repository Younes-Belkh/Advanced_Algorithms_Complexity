def get_cuts(first, length):
    cuts = []
    while length > 0:
        cuts.append(first[length])
        length = length - first[length]
    return cuts


def dynamic(prices, n, log=None):
    best = [0] * (n + 1)
    first = [0] * (n + 1)

    for length in range(1, n + 1):
        best[length] = -1
        for i in range(1, length + 1):
            total = prices[i - 1] + best[length - i]
            if total > best[length]:
                best[length] = total
                first[length] = i

        if log is not None:
            log.append((f"length {length}: best {best[length]}, first piece {first[length]}",
                        get_cuts(first, length)))

    return best[n], get_cuts(first, n)