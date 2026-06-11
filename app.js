/* ============================================================
   Mizu profile — scroll-expand hero + AMV-synced star/profile
   + live Discord (Lanyard) integration
   ============================================================ */
const DISCORD_ID = "1236945663418437776";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = (s) => document.querySelector(s);
const video   = $("#amv");
const frame   = $("#mediaFrame");
const heroBg  = $("#heroBg");
const htLeft  = $("#htLeft");
const htRight = $("#htRight");
const cue     = $("#scrollCue");
const pill    = $("#playPill");
const shade   = $("#mediaShade");
const card    = $("#profileCard");
const starLayer = $("#starLayer");
const star    = $("#star");
const sparks  = [...document.querySelectorAll(".spark")];

document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- boot ---------- */
window.addEventListener("load", () => {
  setTimeout(() => $("#boot").classList.add("gone"), 650);
});

/* ===========================================================
   1. SCROLL-EXPAND CONTROLLER
   =========================================================== */
let progress = 0;
let expanded = false;     // media filled screen
let revealed = false;     // profile card shown -> page unlocked
let touchStartY = 0;
const isMobile = () => window.innerWidth < 768;

function render() {
  // frame grows from 300x400 to near-fullscreen
  const w = 300 + progress * (isMobile() ? 640 : 1320);
  const h = 400 + progress * (isMobile() ? 560 : 760);
  frame.style.width = w + "px";
  frame.style.height = h + "px";
  // title halves slide apart + fade
  const tx = progress * (isMobile() ? 42 : 60);
  htLeft.style.transform  = `translateX(-${tx}vw)`;
  htRight.style.transform = `translateX(${tx}vw)`;
  $("#heroTitle").style.opacity = String(1 - progress * 1.15);
  heroBg.style.opacity = String(1 - progress * 0.85);
  shade.style.opacity = String(0.5 - progress * 0.42);
  cue.style.opacity = String(1 - progress * 2);
  if (progress > 0.02) frame.style.borderRadius = (22 - progress * 14) + "px";
}

function complete() {
  if (expanded) return;
  expanded = true;
  cue.style.opacity = "0";
  pill.style.opacity = "0";
  // play the AMV from the very start so timing is exact
  try { video.currentTime = 0; } catch (e) {}
  const p = video.play();
  if (p && p.catch) p.catch(() => {});
  // wall-clock guarantee (in sync with the 0.3s / 1.0s video beats) so the
  // choreography always fires even if timeupdate lags or autoplay is throttled
  setTimeout(() => { if (!starFired) fireStar(); }, 300);
  setTimeout(() => { if (!profileShown) revealProfile(); }, 1000);
}

function setProgress(v) {
  progress = Math.min(Math.max(v, 0), 1);
  render();
  if (progress >= 1) complete();
}

if (reduceMotion) {
  // accessibility: skip the lock, show everything
  setProgress(1);
  document.body.style.overflow = "auto";
  fireStar(); revealProfile();
} else {
  document.body.style.overflow = "hidden";
  window.scrollTo(0, 0);

  window.addEventListener("wheel", (e) => {
    if (revealed) return;                 // page unlocked after profile reveal
    if (expanded && e.deltaY < 0 && window.scrollY <= 2) return;
    e.preventDefault();
    if (!expanded) setProgress(progress + e.deltaY * 0.0011);
  }, { passive: false });

  window.addEventListener("touchstart", (e) => { touchStartY = e.touches[0].clientY; }, { passive: false });
  window.addEventListener("touchmove", (e) => {
    if (revealed || expanded) return;
    const dy = touchStartY - e.touches[0].clientY;
    e.preventDefault();
    setProgress(progress + dy * 0.0016);
    touchStartY = e.touches[0].clientY;
  }, { passive: false });

  window.addEventListener("scroll", () => { if (!revealed) window.scrollTo(0, 0); });
}
render();

/* ===========================================================
   2. AMV-SYNCED CHOREOGRAPHY
   star @ 0.3s  ·  profile expand+shake @ 1.0s
   =========================================================== */
let starFired = false, profileShown = false;

video.addEventListener("timeupdate", () => {
  if (!expanded) return;
  if (!starFired && video.currentTime >= 0.3) fireStar();
  if (!profileShown && video.currentTime >= 1.0) revealProfile();
});

/* ---- the thrown, slowly-spinning gold star ---- */
function fireStar() {
  if (starFired) return; starFired = true;
  if (reduceMotion) { starLayer.style.opacity = "0"; return; }

  starLayer.style.opacity = "1";
  const tl = gsap.timeline();
  // anticipation: tiny crouch before the throw
  tl.set(star, { left: "50%", top: "66%", xPercent: -50, yPercent: -50, scale: 0.15, rotation: -25, opacity: 0 })
    .to(star, { scale: 0.55, opacity: 1, duration: 0.14, ease: "back.out(3)" })
    // the launch: thrown upward, decelerating, spinning slowly with a soft overshoot
    .to(star, { top: "16%", duration: 1.5, ease: "power3.out" }, "<")
    .to(star, { rotation: 340, duration: 1.7, ease: "power2.out" }, "<")
    .to(star, { scale: 1, duration: 0.5, ease: "back.out(2)" }, "<")
    // settle: gentle float + breathing
    .to(star, { top: "13%", duration: 1.2, ease: "sine.inOut", yoyo: true, repeat: -1 })
    .to(star, { rotation: "+=360", duration: 14, ease: "none", repeat: -1 }, "<");

  // sparks burst outward as it launches
  sparks.forEach((sp, i) => {
    const ang = (-90 + (i - 2) * 26) * Math.PI / 180;
    gsap.fromTo(sp,
      { left: "50%", top: "66%", x: 0, y: 0, opacity: 1, scale: 1 },
      { x: Math.cos(ang) * 120, y: Math.sin(ang) * 120 - 40, opacity: 0, scale: 0.2,
        duration: 0.9, delay: 0.05 + i * 0.03, ease: "power2.out" });
  });
}

/* ---- profile card expands with a little shake ---- */
function revealProfile() {
  if (profileShown) return; profileShown = true;

  // unlock the page and glide down to the profile
  document.body.style.overflow = "auto";
  revealed = true;
  if (!reduceMotion) $("#profile").scrollIntoView({ behavior: "smooth", block: "center" });

  if (reduceMotion) { gsap.set(card, { scale: 1, opacity: 1 }); return; }

  gsap.timeline({ delay: 0.25 })
    .fromTo(card,
      { scale: 0.82, opacity: 0, y: 28 },
      { scale: 1, opacity: 1, y: 0, duration: 0.6, ease: "back.out(1.8)" })
    // the "shake dikit": quick jitter on x + rotation, settling out
    .to(card, { keyframes: {
        x: [0, -9, 8, -6, 5, -3, 0],
        rotation: [0, -1.4, 1.2, -0.8, 0.5, -0.2, 0]
      }, duration: 0.5, ease: "power2.out" }, ">-0.05");

  // reveal bio & social stagger on first sight
  revealOnScroll();
}

/* ---- scroll reveals for bio + socials ---- */
function revealOnScroll() {
  const items = [...document.querySelectorAll("#bio .eyebrow, #bio .bio-head, #bio .bio-copy, #bio .chip, #socials .eyebrow, .slink, .footer")];
  if (reduceMotion) return;
  gsap.set(items, { opacity: 0, y: 24 });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        gsap.to(en.target, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" });
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.2 });
  items.forEach((el) => io.observe(el));
}

/* ===========================================================
   3. LIVE DISCORD via Lanyard
   =========================================================== */
function defaultAvatarFallback() {
  // keep the uploaded poster look until real data arrives — handled in HTML
}

function applyPresence(d) {
  if (!d || !d.discord_user) return;
  const u = d.discord_user;

  // avatar (animated if hash starts with a_)
  if (u.avatar) {
    const ext = u.avatar.startsWith("a_") ? "gif" : "png";
    const url = `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${ext}?size=256`;
    $("#avatar").src = url;
    $("#discordLink").querySelector(".sl-sub"); // noop guard
  }

  // username / handle
  const uname = u.global_name || u.username || "mizu";
  $("#handle").textContent = "@" + (u.username || "mizu_id");
  const dsub = $("#discordSub"); if (dsub) dsub.textContent = u.username || "mizu_id";

  // status dot
  const dot = $("#presenceDot");
  dot.className = "presence " + (d.discord_status || "offline");
  dot.title = d.discord_status || "offline";

  // spotify "listening to"
  const np = $("#nowPlaying"), eq = $("#npEq");
  if (d.listening_to_spotify && d.spotify) {
    $("#npArt").src = d.spotify.album_art_url || $("#npArt").src;
    $("#npLabel").textContent = "listening to";
    $("#npTitle").textContent = d.spotify.song || "—";
    $("#npArtist").textContent = "by " + (d.spotify.artist || "").replace(/;/g, ",");
    np.href = d.spotify.track_id ? `https://open.spotify.com/track/${d.spotify.track_id}` : np.href;
    eq.classList.add("live");
  } else {
    // not currently listening — show a custom status / activity if any
    const custom = (d.activities || []).find(a => a.type === 4 && a.state);
    $("#npLabel").textContent = custom ? "status" : "now playing";
    $("#npTitle").textContent = custom ? custom.state : "nothing on the aux rn";
    $("#npArtist").textContent = "on Discord · " + (d.discord_status || "offline");
    eq.classList.remove("live");
  }
}

(function connectLanyard() {
  let ws, hb;
  function rest() {
    fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`)
      .then(r => r.json()).then(j => { if (j && j.success) applyPresence(j.data); })
      .catch(() => {});
  }
  try {
    ws = new WebSocket("wss://api.lanyard.rest/socket");
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.op === 1) {                       // hello -> subscribe + heartbeat
        ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: DISCORD_ID } }));
        hb = setInterval(() => ws.readyState === 1 && ws.send(JSON.stringify({ op: 3 })), m.d.heartbeat_interval);
      } else if (m.op === 0) {                // INIT_STATE / PRESENCE_UPDATE
        applyPresence(m.d);
      }
    };
    ws.onerror = () => { rest(); };
    ws.onclose  = () => { clearInterval(hb); };
  } catch (e) { rest(); }
  // safety net
  setTimeout(rest, 2500);
})();
