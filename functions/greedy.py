def greedy(prices, n, log=None):
    left = n
    best = 0
    cuts = []

    while left > 0:
        # find the piece with the best price per unit that still fits
        piece = 1
        for i in range(2, left + 1):
            if prices[i - 1] / i >= prices[piece - 1] / piece:
                piece = i

        cuts.append(piece)
        best = best + prices[piece - 1]
        left = left - piece

        if log is not None:
            log.append((f"cut {piece}, revenue {best}, left {left}", list(cuts)))

    return best, cuts