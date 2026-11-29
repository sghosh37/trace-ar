/*
  Trace AR - Debug share relay (TURN) settings, shared by the headset app (index.html) and the Debug viewer (debug.html).
  Copyright (C) 2026 Suman Ghosh. Free software under the GNU GPL v3 or later; see LICENSE.

  Debug share tries a direct WebRTC connection first. When the two networks block that (carrier-grade NAT on mobile
  data and many ISPs), video, voice and data go through a TURN relay instead. The relay's short-lived credentials are
  fetched from Metered with a TURN *credential* API key, which Metered documents as safe for front-end use: it can
  only fetch relay credentials, not manage the account. It is public in this repository, so anyone could use the
  free monthly allowance; if that happens, delete the credential in the Metered dashboard, create a new one and
  enter it under "Connection settings" (start page and Debug viewer), or change DEFAULT below.
*/
(() => {
  const DEFAULT = { app: 'acasualproduction.metered.live', key: '7f3f278283a92f8684df29b44682b9b1203f' };
  const LS = 'traceAR.relay';
  const STUN = { urls: 'stun:stun.l.google.com:19302' };

  function get() {
    try {
      const v = JSON.parse(localStorage.getItem(LS) || 'null');
      if (v && v.app && v.key) return { app: v.app, key: v.key, custom: true };
    } catch {}
    return { ...DEFAULT, custom: false };
  }
  function set(v) {
    try {
      if (v && v.app && v.key) localStorage.setItem(LS, JSON.stringify({ app: String(v.app).trim(), key: String(v.key).trim() }));
      else localStorage.removeItem(LS);
    } catch {}
  }
  const host = (app) => String(app).trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '');

  // ICE servers for RTCPeerConnection: Google STUN (direct connections) + the relay. Rejects if the relay can't be reached.
  async function iceServers(timeoutMs = 6000) {
    const r = get();
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      const res = await fetch(`https://${host(r.app)}/api/v1/turn/credentials?apiKey=${encodeURIComponent(r.key)}`, { signal: ctl.signal, cache: 'no-store' });
      if (!res.ok) throw new Error('relay answered ' + res.status);
      const list = await res.json();
      if (!Array.isArray(list) || !list.length) throw new Error('relay sent no servers');
      return [STUN, ...list];
    } finally { clearTimeout(timer); }
  }

  // Which route a live connection uses: 'direct' or 'relay' (null if not known yet)
  async function routeOf(pc) {
    if (!pc || !pc.getStats) return null;
    const st = await pc.getStats();
    let pair = null;
    st.forEach((r) => { if (r.type === 'transport' && r.selectedCandidatePairId) pair = st.get(r.selectedCandidatePairId); });
    if (!pair) st.forEach((r) => { if (r.type === 'candidate-pair' && r.nominated && r.state === 'succeeded') pair = r; });
    if (!pair) return null;
    const l = st.get(pair.localCandidateId), rm = st.get(pair.remoteCandidateId);
    return (l && l.candidateType === 'relay') || (rm && rm.candidateType === 'relay') ? 'relay' : 'direct';
  }

  // Plain-language text for PeerJS error types
  function explain(type) {
    return {
      'negotiation-failed': 'Couldn’t connect: the two networks blocked the link, even through the relay. Check Connection settings, or try another network.',
      'peer-unavailable': 'No headset with that code is sharing right now',
      'network': 'Can’t reach the connection service (PeerJS). Check the internet connection.',
      'server-error': 'The connection service (PeerJS) had a problem. Try again in a minute.',
      'browser-incompatible': 'This browser can’t do WebRTC',
      'connection-closed': 'The connection closed',
    }[type] || 'Connection error: ' + type;
  }

  window.TraceRelay = { DEFAULT, get, set, iceServers, routeOf, explain };
})();
