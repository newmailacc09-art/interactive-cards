/* ============================================================================
   Interactive Cards — shared Supabase config (Vercel / static version)
   ----------------------------------------------------------------------------
   HOW TO FINISH SETUP (one line):
   1. Open Supabase dashboard -> Project "interactive-cards"
      -> Settings -> API Keys -> copy the "anon public" key.
   2. Paste it below in place of PASTE_YOUR_ANON_KEY_HERE (keep the quotes).
   3. Upload / push this folder to GitHub and deploy on Vercel. Done.
   Until the real key is pasted, tracking calls are skipped silently and
   every card still works fully offline. The anon key is a PUBLIC key:
   it is safe to ship in client-side code because the card_events table
   has Row Level Security with anon INSERT/SELECT policies only.
   NEVER paste the service_role (secret) key here.
   ========================================================================== */

var SUPABASE_URL = "https://vcwmgnxlkjbhjhzlsxpb.supabase.co";
var SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjd21nbnhsa2piaGpoemxzeHBiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzNjYzNDYsImV4cCI6MjExMTk0MjM0Nn0.0CrXvar1PyEaSRt44csnCVJcpvP2JWPzmloKUwcjaUE";

function supabaseReady() {
  return !!(window.SUPABASE_ANON_KEY &&
    window.SUPABASE_ANON_KEY.indexOf("PASTE_") !== 0);
}

/* Log one event row into public.card_events. Fails silently on purpose:
   the card must never break because tracking is offline. */
function trackCardEvent(cardSlug, recipientName, eventType, action, noCount) {
  if (!supabaseReady()) return;
  try {
    var payload = JSON.stringify({
      card_slug: cardSlug,
      recipient_name: recipientName || null,
      event_type: eventType || null,
      action: action,
      no_count: noCount || 0
    });
    // sendBeacon survives the page being closed right after a click,
    // which is what happens when someone taps Yes and closes the card.
    // Fall back to fetch with keepalive for the same reason.
    if (navigator.sendBeacon) {
      var blob = new Blob([payload], { type: "application/json" });
      // sendBeacon cannot set custom headers, so pass the key in the URL
      // as a query param — Supabase accepts apikey as a query parameter.
      var ok = navigator.sendBeacon(
        SUPABASE_URL + "/rest/v1/card_events?apikey=" + encodeURIComponent(SUPABASE_ANON_KEY),
        blob
      );
      if (ok) return;
    }
    fetch(SUPABASE_URL + "/rest/v1/card_events", {
      method: "POST",
      keepalive: true,
      headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": "Bearer " + SUPABASE_ANON_KEY,
        "Prefer": "return=minimal"
      },
      body: payload
    }).catch(function () { /* tracking is best-effort only */ });
  } catch (e) { /* never break the card */ }
}

/* Read rows from public.card_events (used by stats.html). Returns a
   Promise of an array (empty array on any error). */
function supabaseFetchEvents(limit) {
  if (!supabaseReady()) return Promise.resolve(null);
  var url = SUPABASE_URL + "/rest/v1/card_events?select=*&order=created_at.desc&limit=" + (limit || 500);
  return fetch(url, {
    headers: {
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": "Bearer " + SUPABASE_ANON_KEY
    }
  }).then(function (r) {
    if (!r.ok) throw new Error("Supabase read failed: " + r.status);
    return r.json();
  }).catch(function () { return []; });
}
