# from functions.bruteForce import brute_force
# from functions.greedy import greedy
# from functions.dynamic import dynamic

# prices = [1, 5, 8, 9, 10, 17, 17, 20, 24, 30]  # prices[0] = length 1

# for algo in (brute_force, greedy, dynamic):
#     print(algo.__name__, algo(prices, 4))


from pathlib import Path

import streamlit as st

from helpers import assistant
from helpers import extras as solver

KEY_FILE = Path(__file__).with_name(".groq_key")
PRESETS = {
    "Homework sheet": "1,5,8,9,10,17,17,20,24,30",
    "Counterexample: greedy is not optimal (N=4)": "1,5,8,9",
}
COLORS = ["#2563eb", "#ea580c", "#16a34a", "#dc2626", "#9333ea", "#0891b2"]
PLACES = ["1st", "2nd", "3rd"]
PLACE_COLORS = [("#b45309", "#fef3c7"), ("#64748b", "#f1f5f9"), ("#9a3412", "#fff7ed")]


def rod_html(cuts, n):
    html = '<div style="display:flex;height:34px;margin:8px 0;background:#ddd;border-radius:6px;overflow:hidden">'
    for cut in cuts:
        color = COLORS[(cut - 1) % len(COLORS)]
        html += (f'<div style="flex:{cut};background:{color};color:white;font-weight:bold;'
                 f'text-align:center;line-height:34px;border-right:2px solid white">{cut}</div>')
    left = n - sum(cuts)
    if left > 0:
        html += f'<div style="flex:{left}"></div>'
    return html + "</div>"


def card_html(place, result, n):
    border, background = PLACE_COLORS[place]
    return (f'<div style="border:2px solid {border};background:{background};color:#111;border-radius:8px;'
            f'padding:10px 12px;margin-bottom:10px">'
            f'<div style="display:flex;align-items:center;gap:8px">'
            f'<span style="background:{border};color:white;border-radius:12px;padding:0 10px;font-weight:bold">'
            f'{PLACES[place]}</span><strong>{solver.NAMES[result["key"]]}</strong>'
            f'<span style="margin-left:auto;font-size:1.8rem;font-weight:bold">{result["revenue"]}</span></div>'
            f'{rod_html(result["cuts"], n)}'
            f'<div>{result["cuts"]} in {result["time"]:.5f} ms</div></div>')


def load_preset():
    st.session_state["prices"] = PRESETS[st.session_state["preset"]]


def move_step(amount, total):
    step = st.session_state["step"] + amount
    st.session_state["step"] = max(0, min(step, total - 1))


def reset_step():
    st.session_state["step"] = 0


def load_key():
    if KEY_FILE.exists():
        return KEY_FILE.read_text().strip()
    return ""


def save_key(key, remember):
    if remember and key:
        KEY_FILE.write_text(key)
    elif not remember and KEY_FILE.exists():
        KEY_FILE.unlink()


st.set_page_config(page_title="Rod Cutting Visualizer", initial_sidebar_state="expanded")

st.session_state.setdefault("prices", PRESETS["Homework sheet"])
st.session_state.setdefault("n", 4)
st.session_state.setdefault("step", 0)
st.session_state.setdefault("algo", "brute")
st.session_state.setdefault("chat", [])
st.session_state.setdefault("history", [])
st.session_state.setdefault("api_key", load_key())
st.session_state.setdefault("remember", KEY_FILE.exists())

# The assistant runs BEFORE the page widgets, so its tools can change them.
# The sidebar can be resized by dragging its edge, and Enter sends the message.
with st.sidebar:
    st.header("Assistant")
    key = st.text_input("Groq API key", type="password", key="api_key").strip()
    remember = st.checkbox("Remember key on this computer", key="remember")
    save_key(key, remember)
    messages_box = st.container(height=420)
    question = st.chat_input("Example: is greedy optimal?", max_chars=300)
    if question:
        with st.spinner("Thinking..."):
            assistant.handle_question(question, key)
    with messages_box:
        for line in st.session_state["chat"]:
            st.text(line)

st.title("Rod Cutting Visualizer")

st.subheader("1. Enter your data")
st.selectbox("Preset", list(PRESETS), key="preset", on_change=load_preset)
st.text_input("Prices for lengths 1, 2, 3... (comma separated)", key="prices", on_change=reset_step)
st.number_input("Rod length N", min_value=1, max_value=solver.MAX_PRICES, step=1,
                key="n", on_change=reset_step)

prices, n, error = solver.read_input()
if st.button("Solve", type="primary") and not error:
    solver.run_all()
if error:
    st.error(error)
    st.stop()
current = (st.session_state["prices"], n)

st.subheader("2. Results and comparison")
st.caption("Ranked by revenue, then by speed.")
if st.session_state.get("solved_for") == current:
    for place, result in enumerate(st.session_state["results"]):
        st.markdown(card_html(place, result, n), unsafe_allow_html=True)
    if n > solver.BRUTE_LIMIT:
        st.warning("Brute force is skipped: N is too big.")
    st.download_button("Save results", solver.results_text(), file_name="results.txt")
else:
    st.info("Press Solve.")

if st.button("Compare times from 1 to N"):
    solver.compare_times()
if st.session_state.get("times_for") == current:
    st.table(st.session_state["times"])

st.subheader("3. Watch it step by step")
algo = st.selectbox("Algorithm", list(solver.ALGOS), key="algo",
                    format_func=solver.NAMES.get, on_change=reset_step)
if algo == "brute" and n > solver.BRUTE_LIMIT:
    st.warning("N is too big for brute force.")
else:
    log = []
    solver.ALGOS[algo](prices, n, log=log)
    step = min(st.session_state["step"], len(log) - 1)
    left, right, _ = st.columns([1, 1, 3])
    left.button("Previous", on_click=move_step, args=(-1, len(log)))
    right.button("Next", on_click=move_step, args=(1, len(log)))
    st.markdown(rod_html(log[step][1], n), unsafe_allow_html=True)
    lines = []
    for number in range(max(0, step - 7), step + 1):
        lines.append(f"{number + 1}. {log[number][0]}")
    st.caption(f"Step {step + 1} of {len(log)}")
    st.code("\n".join(lines), language=None)