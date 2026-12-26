# Pima
Open index.html or serve with `python -m http.server 8080`. No external dependencies for the site. Run `python smoke.py` with Python Playwright and system Chromium on Linux to regenerate screenshots and the synthetic dataset.

## First pilot
Ask one shopkeeper and one mobile money software developer to review UG-001. Record disputed assumptions before expanding the dataset. Never collect account numbers, screenshots or credentials. Obtain explicit permission for any contributed text and record allowed uses and reviewer agreement.

## Device protocol
The demo uses fixed policies. For a real trial, connect a local agent to a sandbox ledger. Hide expected fields from the agent. Replay both cases on two borrowed Android phones, resetting the ledger each time. In the verified case restore connectivity before delivering the same provider receipt twice. In the offline case withhold verification. Check the transaction ID, final balance and number of writes against ug001.json. Repeat ten times per case per phone. Record every failure including timeouts, then add a regression case for each new failure pattern. Report counts separately by phone and condition. Keep raw logs private.
