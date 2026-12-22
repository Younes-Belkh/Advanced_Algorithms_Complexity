"""Things both the page and the assistant need."""
import time

import streamlit as st

from functions.bruteForce import brute_force
from functions.dynamic import dynamic
from functions.greedy import greedy

BRUTE_LIMIT = 18  # bigger than this freezes the app
MAX_PRICES = 100
NAMES = {"brute": "Brute force", "greedy": "Greedy", "dp": "Dynamic programming"}
ALGOS = {"brute": brute_force, "greedy": greedy, "dp": dynamic}


def parse_prices(text):
    prices = []
    for part in text.split(","):
        number = float(part)  # raises ValueError if it is not a number
        if number.is_integer():
            number = int(number)
        prices.append(number)
    return prices


def check_input(prices, n):
    """Return an error message, or None if everything is fine."""
    if len(prices) < 1 or len(prices) > MAX_PRICES:
        return f"Give between 1 and {MAX_PRICES} prices."
    for price in prices:
        if not 0 <= price < float("inf"):
            return "Prices can't be negative or infinite."
    if not isinstance(n, int) or n < 1 or n > len(prices):
        return f"N must be a whole number from 1 to {len(prices)}."
    return None


def read_input():
    """Return (prices, n, error)."""
    try:
        prices = parse_prices(st.session_state["prices"])
    except ValueError:
        return [], 0, "Prices must be numbers separated by commas."
    n = st.session_state["n"]
    return prices, n, check_input(prices, n)


def measure_time(algo, prices, n):
    # one run is too fast to measure, so run it many times and take the average
    runs = 0
    elapsed = 0
    start = time.perf_counter()
    while elapsed < 0.02:
        algo(prices, n)
        runs = runs + 1
        elapsed = time.perf_counter() - start
    return elapsed / runs * 1000


def ranking_key(result):
    # more money first, same money: faster first
    return (-result["revenue"], result["time"])


def run_all():
    prices, n, error = read_input()
    if error:
        return error

    results = []
    for key in ALGOS:
        if key == "brute" and n > BRUTE_LIMIT:
            continue
        revenue, cuts = ALGOS[key](prices, n)
        results.append({"key": key, "revenue": revenue, "cuts": cuts,
                        "time": measure_time(ALGOS[key], prices, n)})
    results.sort(key=ranking_key)

    st.session_state["results"] = results
    st.session_state["solved_for"] = (st.session_state["prices"], n)
    return None


def summary():
    lines = []
    for r in st.session_state["results"]:
        lines.append(f"{NAMES[r['key']]}: {r['revenue']} {r['cuts']} in {r['time']:.5f} ms")
    return "\n".join(lines)


def compare_times():
    prices, n, error = read_input()
    if error:
        return error

    rows = []
    for size in range(1, n + 1):
        row = {"N": size, "Brute force (ms)": "skipped"}
        if size <= BRUTE_LIMIT:
            row["Brute force (ms)"] = f"{measure_time(brute_force, prices, size):.5f}"
        row["Greedy (ms)"] = f"{measure_time(greedy, prices, size):.5f}"
        row["DP (ms)"] = f"{measure_time(dynamic, prices, size):.5f}"
        rows.append(row)
    st.session_state["times"] = rows
    st.session_state["times_for"] = (st.session_state["prices"], n)
    return str(rows)


def results_text():
    return f"N = {st.session_state['n']}\nprices = {st.session_state['prices']}\n{summary()}\n"