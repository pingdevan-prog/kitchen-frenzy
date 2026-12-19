# Online-mode test suite

Plays a host and a joiner against each other in a headless browser over simulated networks and checks after every action that both copies of the game match exactly.

```
pip install playwright && playwright install chromium
python3 -m http.server 8765 &        # from the repo root
python3 tests/suite.py p2p all       # direct connection, 80-180 ms per message
python3 tests/suite.py relay all     # relay only, 250-400 ms per message, 10% of messages lost
python3 tests/multi.py               # 4 players at once: two direct, one relay-only with losses, one leaving and a new one joining
```

Covers every recipe in all nine kitchens, fires on every kind of station (they must stay out for 15 s after spraying) and a fire left to spread (every crate, chopping board, grill, fryer, oven, pot, pan and steamer), plates, serving, trash, returning items, throwing and catching, floor items, fire and the extinguisher, dirty plates and the sink, dashing into walls, a 3-second outage, and a dropped connection that has to reconnect.
