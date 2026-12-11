"use strict";

// ---------- Built-in mini-wiki (offline fallback) ----------
const MINI = {
    "Coffee": { text: "<p><b>Coffee</b> is a drink made from roasted seeds of the <a href='Coffee plant'>coffee plant</a>. It is one of the most consumed beverages in the world, alongside <a href='Tea'>tea</a>. Espresso machines, invented in <a href='Italy'>Italy</a>, popularized it across <a href='Europe'>Europe</a>.</p>" },
    "Tea": { text: "<p><b>Tea</b> is an infusion of leaves from the plant <i>Camellia sinensis</i>, originating in <a href='China'>China</a>. It spread along trade routes to <a href='India'>India</a> and <a href='Europe'>Europe</a>. Unlike <a href='Coffee'>coffee</a>, it is often steeped rather than brewed under pressure.</p>" },
    "China": { text: "<p><b>China</b> is a country in East Asia and one of the world's oldest civilizations. It is the birthplace of <a href='Tea'>tea</a> and papermaking. Its capital, <a href='Beijing'>Beijing</a>, is a major cultural center.</p>" },
    "Beijing": { text: "<p><b>Beijing</b> is the capital of <a href='China'>China</a>. The city is famous for the Forbidden City and hosted the 2008 Olympic Games.</p>" },
    "India": { text: "<p><b>India</b> is a country in South Asia. It is the world's largest producer of <a href='Tea'>tea</a> and a major exporter of spices. The <a href='Himalayas'>Himalayas</a> form its northern border.</p>" },
    "Himalayas": { text: "<p>The <b>Himalayas</b> are a mountain range in Asia, home to <a href='Mount Everest'>Mount Everest</a>, the highest peak on <a href='Earth'>Earth</a>.</p>" },
    "Mount Everest": { text: "<p><b>Mount Everest</b> is the highest mountain on <a href='Earth'>Earth</a>, located in the <a href='Himalayas'>Himalayas</a> on the border of Nepal and <a href='China'>China</a>.</p>" },
    "Earth": { text: "<p><b>Earth</b> is the third planet from the <a href='Sun'>Sun</a> and the only known planet with life. Its oceans cover most of the surface, and its atmosphere enables weather.</p>" },
    "Sun": { text: "<p>The <b>Sun</b> is the star at the center of the Solar System. Light from the Sun takes about 8 minutes to reach <a href='Earth'>Earth</a>.</p>" },
    "Italy": { text: "<p><b>Italy</b> is a country in Southern <a href='Europe'>Europe</a>, known for the Roman Empire, the Renaissance, and inventions such as the espresso machine that shaped modern <a href='Coffee'>coffee</a> culture.</p>" },
    "Europe": { text: "<p><b>Europe</b> is a continent bordered by the Atlantic Ocean and Asia. Countries such as <a href='Italy'>Italy</a> and <a href='France'>France</a> shaped much of its history.</p>" },
    "France": { text: "<p><b>France</b> is a country in Western <a href='Europe'>Europe</a>. Paris is its capital, and French cuisine, from croissants to caf\u00e9 culture, is world-famous. Caf\u00e9 culture helped spread <a href='Coffee'>coffee</a> across the continent.</p>" },
    "Coffee plant": { text: "<p>The <b>coffee plant</b> is a shrub native to Ethiopia whose seeds are roasted to make <a href='Coffee'>coffee</a>. It grows best in highlands, similar to tea-growing regions of <a href='India'>India</a>.</p>" }
};
const MINI_PAGES = Object.keys(MINI);

// ---------- State ----------
let state = null; // { start, target, path, clicks, startTime, timerId, mode }

const $ = (id) => document.getElementById(id);

// ---------- Setup screen ----------
function fillSelect(sel, pages, def) {
    sel.innerHTML = pages.map(p => '<option' + (p === def ? ' selected' : '') + '>' + p + '</option>').join('');
}
function randomPair() {
    const s = MINI_PAGES[Math.floor(Math.random() * MINI_PAGES.length)];
    let t; do { t = MINI_PAGES[Math.floor(Math.random() * MINI_PAGES.length)]; } while (t === s);
    return [s, t];
}

// ---------- Game ----------
function fmtTime(ms) {
    const s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function showBanner(kind, html) {
    const b = $("banner");
    b.className = "banner " + kind;
    b.innerHTML = html;
    b.style.display = "block";
}

function startRace(start, target) {
    state = { start, target, path: [start], clicks: 0, startTime: null, timerId: null, mode: null, cache: {} };
    $("setup-screen").style.display = "none";
    $("win-screen").style.display = "none";
    $("game-screen").style.display = "block";
    $("stat-goal").textContent = target;
    $("stat-clicks").textContent = "0";
    $("stat-time").textContent = "0:00";
    $("banner").style.display = "none";
    renderPath();
    loadArticle(start);
}

function renderPath() {
    $("path-bar").innerHTML = state.path
        .map(p => '<span class="hop">' + p + '</span>')
        .join('<span class="arrow">\u2192</span>');
}

function beginTimer() {
    if (state.startTime) return;
    state.startTime = Date.now();
    state.timerId = setInterval(() => {
        $("stat-time").textContent = fmtTime(Date.now() - state.startTime);
    }, 500);
}

function stopTimer() {
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
}

async function loadArticle(title) {
    beginTimer();
    if (title === state.target) return win();
    $("article").innerHTML = '<p><span class="spinner"></span>Loading "' + title + '"\u2026</p>';
    try {
        if (!state.cache[title]) state.cache[title] = await fetchArticle(title);
        const data = state.cache[title];
        if (data.mode === "live") {
            showBanner("", "\ud83c\udf10 Live Wikipedia mode");
        } else {
            showBanner("offline", "\ud83d\udce6 Offline mini-wiki mode (Wikipedia is not reachable here)");
        }
        renderArticle(title, data.html, state.target);
    } catch (e) {
        $("article").innerHTML = '<p>Could not load this page: ' + (e && e.message ? e.message : "unknown error") + '</p>';
    }
}

async function fetchArticle(title) {
    // Try live Wikipedia first
    try {
        const url = "https://en.wikipedia.org/w/api.php?action=parse&origin=*&format=json&prop=text&redirects=1&page=" +
            encodeURIComponent(title);
        const res = await fetch(url);
        if (!res.ok) throw new Error("HTTP " + res.status);
        const json = await res.json();
        if (json.error) throw new Error(json.error.info);
        const div = document.createElement("div");
        div.innerHTML = json.parse.text["*"];
        div.querySelectorAll("style, script, .reference, sup.reference, .mw-editsection, .navbox, .metadata, .hatnote, #toc, .mw-empty-elt, .mw-jump-link, .magnify")
            .forEach(el => el.remove());
        // Fix image URLs: protocol-relative srcs (//upload.wikimedia.org/...) fail
        // when the file is opened locally (file://). Rewrite to absolute https://.
        div.querySelectorAll("img").forEach(img => {
            const src = img.getAttribute("src") || "";
            if (src.startsWith("//")) img.src = "https:" + src;
            else if (src.startsWith("/")) img.src = "https://en.wikipedia.org" + src;
            img.setAttribute("referrerpolicy", "no-referrer");
            img.loading = "lazy";
        });
        return { mode: "live", html: div.innerHTML };
    } catch (e) {
        // Fall back to the offline mini-wiki
        const page = MINI[title];
        if (!page) throw new Error('"' + title + '" is not in the offline mini-wiki');
        return { mode: "offline", html: page.text };
    }
}

function renderArticle(title, html, target) {
    const div = document.createElement("div");
    div.innerHTML = html;
    div.querySelectorAll("a").forEach(a => {
        const href = a.getAttribute("href") || "";
        let t = null;
        if (href.startsWith("/wiki/")) {
            t = decodeURIComponent(href.slice(6).split("#")[0]).replace(/_/g, " ");
        } else if (MINI[href]) {
            t = href;
        }
        if (t) {
            if (t.includes(":")) {
                // Namespaced pages (File:, Help:, ...) are not playable
                a.removeAttribute("href");
                a.style.color = "#94a3b8";
            } else {
                a.setAttribute("data-target", t);
                a.setAttribute("href", "#");
            }
        } else {
            a.removeAttribute("href");
            a.style.color = "#64748b";
        }
    });
    const out = document.createElement("div");
    const h1 = document.createElement("h1");
    h1.textContent = title;
    out.appendChild(h1);
    out.appendChild(div);
    $("article").innerHTML = out.innerHTML;
    $("article").querySelectorAll("a[data-target]").forEach(a => {
        if (a.getAttribute("data-target") === target) a.classList.add("target-link");
        a.addEventListener("click", (ev) => {
            ev.preventDefault();
            state.clicks++;
            $("stat-clicks").textContent = state.clicks;
            state.path.push(a.getAttribute("data-target"));
            renderPath();
            loadArticle(a.getAttribute("data-target"));
        });
    });
    window.scrollTo(0, 0);
}

function win() {
    stopTimer();
    const elapsed = Date.now() - state.startTime;
    $("game-screen").style.display = "none";
    $("win-screen").style.display = "block";
    $("win-clicks").textContent = state.clicks;
    $("win-time").textContent = fmtTime(elapsed);
    $("win-path").textContent = state.path.length;
    $("win-sub").textContent = 'You reached "' + state.target + '" from "' + state.start + '"!';
    $("win-pathlist").textContent = state.path.join("  \u2192  ");
}

// ---------- Wire up ----------
(function init() {
    const [rs, rt] = randomPair();
    fillSelect($("start-select"), MINI_PAGES, rs);
    fillSelect($("target-select"), MINI_PAGES.filter(p => p !== rs), rt);
    $("start-select").addEventListener("change", () => {
        const others = MINI_PAGES.filter(p => p !== $("start-select").value);
        fillSelect($("target-select"), others, others[0]);
    });
    $("target-select").addEventListener("change", () => {
        if ($("start-select").value === $("target-select").value) {
            $("target-select").selectedIndex = ($("target-select").selectedIndex + 1) % $("target-select").options.length;
        }
    });
    $("start-btn").addEventListener("click", () => startRace($("start-select").value, $("target-select").value));
    $("back-btn").addEventListener("click", () => {
        if (state && state.path.length > 1) {
            state.path.pop();
            renderPath();
            loadArticle(state.path[state.path.length - 1]);
        }
    });
    $("giveup-btn").addEventListener("click", () => {
        stopTimer();
        state = null;
        $("game-screen").style.display = "none";
        $("setup-screen").style.display = "block";
    });
    $("play-again-btn").addEventListener("click", () => {
        const [s, t] = randomPair();
        fillSelect($("start-select"), MINI_PAGES, s);
        fillSelect($("target-select"), MINI_PAGES.filter(p => p !== s), t);
        $("win-screen").style.display = "none";
        $("setup-screen").style.display = "block";
    });
})();