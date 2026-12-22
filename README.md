# Rod Cutting Visualizer

Cut a rod into pieces to earn as much money as possible, solved three ways:
brute force, greedy and dynamic programming. You can see the cuts, follow each
algorithm step by step, compare their speed and ask an assistant about them.

Made for the Advanced Algorithmics and Complexity home work
(Belkharroubi Younes and Bensalem Noufel, NDS G1).

## Python (the submitted version)

You need Python 3. From the project's root folder:

    pip install streamlit requests
    streamlit run main.py

Your browser opens on the app. Press Ctrl+C in the terminal to stop it.

## JavaScript (first sketch)

Nothing to install. Open `UI/index.html` in your browser.

## The assistant

It needs a free Groq API key from https://console.groq.com.
Paste it in the assistant panel. The rest of the app works without it.

In Python, ticking "Remember key" stores it in a `.groq_key` file, which git ignores.
The JavaScript version it saves it in local storage of the browser.

## What is where

    main.py       the Python interface
    main.js       the JavaScript interface logic (front end code like any webstie)
    functions/    the three algorithms (both js and python)
    helpers/      assistant and shared functions
    UI/           js UI, html and css

## Good to know

- Brute force is skipped above N = 18 because it gets far too slow (PC hanged on testing).
- Greedy is not always optimal. Try the "Counterexample" preset option with N = 4.