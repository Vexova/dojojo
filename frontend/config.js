// On your Mac, pages ask the Python API. On GitHub Pages, engine.js answers instead.
const ON_THIS_MAC = ["127.0.0.1", "localhost"].includes(location.hostname);
const API_URL = ON_THIS_MAC ? "http://127.0.0.1:8000" : null;
