from functions.bruteForce import brute_force
from functions.greedy import greedy
from functions.dynamic import dynamic

prices = [1, 5, 8, 9, 10, 17, 17, 20, 24, 30]  # prices[0] = length 1

for algo in (brute_force, greedy, dynamic):
    print(algo.__name__, algo(prices, 4))