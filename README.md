# Trace AR

Project an image onto any surface in Meta Quest passthrough and trace it.

Open on the headset: **https://sghosh37.github.io/trace-ar/** (Meta Quest Browser), then install it from the browser so it appears in your App Library.

- **Choose an image** → it opens floating in front of you. Hold the trigger to carry it, *Lay flat* to put it on a table, *Lock* to trace.
- **Start tracing** → select a surface first (Lasso, Sweep, Detect, Quick flat), then the image is projected onto it.
- **Debug share**: press it on the panel and a helper anywhere can watch live in the [Debug viewer](https://sghosh37.github.io/trace-ar/debug.html): the headset camera with the overlay drawn on top, the app's state, a timeline and the log, with a two-way voice call (view-only; code + PIN; the headset mic starts muted). Works across networks through a TURN relay (Metered; settings in `debug-config.js` or under Connection settings).
- **Calibrate desk**: rest a controller on the paper (or against a wall) and pull its trigger — its tracked position measures the surface far more precisely than depth sensing, so the image sits right on the paper. Hold and twist your wrist to turn the image while moving it.
- **Lock** freezes the image in place; Raise / Lower and the move buttons still fine-tune it in 1 mm steps. Hold the button to unlock.
- **Resume tracing**: every lock is saved automatically — the image, its size, position, height and opacity, plus a persistent anchor the headset remembers in your room. If the headset ends the session (e.g. after a long sleep), the start page shows *Resume tracing*: one press puts the image back on the same place on your paper, locked. If the anchor can't be found within 8 s, the image appears in front of you, unlocked, to carry back and lock again. *Forget this tracing* clears it.
- Picked images are saved inside the app and appear in the in-headset **Image** gallery.

Single-file WebXR app (three.js). Works offline after the first visit. The website also has [About](about.html), [How to use it](guide.html), [Software design](docs/design.html) and [Software code](code.html) pages.

## Design

The full feature-by-feature design, including how a locked image is kept in place through headset sleep, is in [docs/design.html](docs/design.html) — online at **https://sghosh37.github.io/trace-ar/docs/design.html**.

## License

Copyright (C) 2026 Suman Ghosh

Trace AR is free software: you can redistribute it and/or modify it under the terms of the **GNU General Public License v3.0** (or, at your option, any later version), as published by the Free Software Foundation. It is distributed WITHOUT ANY WARRANTY. See [LICENSE](LICENSE) for the full text.

Third-party code: [three.js](https://threejs.org/) and [PeerJS](https://peerjs.com/) (both MIT License) are loaded from the jsDelivr CDN at run time and are not part of this repository.
