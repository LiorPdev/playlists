const PLAYLISTS = [
  {
    slug: "drive",
    name: "Drive",
    url: "https://open.spotify.com/playlist/6VOJdiNq1lGprqQLfOm7pl",
    image: "Media/playlists/drive.webp",
    description: "לנסיעה, לעבודה, לכל מצב רוח",
  },
  {
    slug: "quiet",
    name: "Quiet",
    url: "https://open.spotify.com/playlist/2pItlRIEcNpVrdrNPvTJiU",
    image: "Media/playlists/quiet.webp",
    description: "תנו לי קצת שקט 🎧",
  },
  {
    slug: "folk",
    name: "Folk",
    url: "https://open.spotify.com/playlist/0qYgjCnqOmG1WyJ3nZf841",
    image: "Media/playlists/Indie.webp",
    description: "פולק/אקוסטי ישראלי לדרך",
    isNew: true,
  },
  {
    slug: "rock",
    name: "Rock",
    url: "https://open.spotify.com/playlist/36YoT388ljvJSssrC0LUMK",
    image: "Media/playlists/rock.webp",
    description: "לאוהבי רוק ישראלי קצבי",
  },
  {
    slug: "blues",
    name: "Blues",
    url: "https://open.spotify.com/playlist/65wTGctt19zF9RWcopD5uq",
    image: "Media/playlists/blues.webp",
    description: "בלוז ישראלי לנשמה",
  },
  {
    slug: "radio-il",
    name: "Radio-IL",
    url: "https://open.spotify.com/playlist/5T7r6CHJZd5ifrkjbhKHJR",
    image: "Media/playlists/Radio IL Playlist.webp",
    description: "מה שמושמע עכשיו ברדיו | רק ישראלי",
    isNew: true,
  },
  {
    slug: "radio",
    name: "Radio",
    url: "https://open.spotify.com/playlist/7EMf0tuEIQHBPj3ol56LyV",
    image: "Media/playlists/Radio All Playlist.webp",
    description: "ברדיו | ישראלי ולועזי",
    isNew: true,
  },
  {
    slug: "groove",
    name: "Groove",
    url: "https://open.spotify.com/playlist/79qphBQwrMcGO0j91QioBb",
    image: "Media/playlists/groove.webp",
    description: "פאנקי/גרוב שמח ומקפיץ",
  },
  // {
  //   slug: "words",
  //   name: "Words",
  //   url: "https://open.spotify.com/playlist/4tf2K4dTwv7fHRttgGhjgq",
  //   image: "Media/playlists/Words.webp",
  //   description: "המילים עושות את השיר",
  // },
];

const toId = (url) =>
  (url.match(/playlist\/([a-zA-Z0-9]+)/) || [, ""])[1];

function openInApp(playlistUrl, e) {
  if (typeof fbq === 'function') {  // פייסבוק פיקסל
    fbq('track', 'Contact', { content_name: playlistUrl });
  }

  const id = toId(playlistUrl);
  const web = playlistUrl;
  const iosScheme = `spotify://playlist/${id}`;
  const desktopUri = `spotify:playlist:${id}`;
  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isInApp = /FBAN|FBAV|Instagram|Line|TikTok|BytedanceWebview|Musical_ly/i.test(ua);

  if (isIOS) {
    if (!isInApp) {
      // iOS Safari / דפדפן רגיל: נותנים ל-Universal Link (<a href="https://open.spotify.com/...">)
      // לעבוד בצורה טבעית בלי preventDefault — פותח ישירות את אפליקציית ספוטיפיי ללא פופאפ
      return;
    }

    // iOS בתוך דפדפן פנימי (פייסבוק/אינסטגרם):
    // פתיחה ישירה ב-spotify:// בלי fallback אוטומטי על טיימר,
    // כדי שהעמוד מאחור לא יעבור ל-open.spotify.com בזמן שפופאפ "Leave Facebook?" פתוח
    if (e) e.preventDefault();
    location.href = iosScheme;
    return;
  }

  if (e) e.preventDefault();

  if (isAndroid) {
    // אנדרואיד: שימוש ב-Android Intent של כרום לפתיחת אפליקציית ספוטיפיי ישירות,
    // עם fallback מובנה לאתר אם האפליקציה לא מותקנת
    const intentUrl = `intent://open.spotify.com/playlist/${id}#Intent;scheme=https;package=com.spotify.music;S.browser_fallback_url=${encodeURIComponent(web)};end`;
    location.href = intentUrl;
    return;
  }

  // מחשב: נסה לפתוח באפליקציית הדסקטופ, ואם היא לא נפתחת/אין מענה – fallback לאתר
  let hasBlurred = false;
  const onBlur = () => {
    hasBlurred = true;
  };

  window.addEventListener("blur", onBlur, { once: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) hasBlurred = true;
  }, { once: true });

  const t = Date.now();
  location.href = desktopUri;

  setTimeout(() => {
    window.removeEventListener("blur", onBlur);
    // אם הדפדפן לא איבד פוקוס ולא הושעה (כלומר האפליקציה לא נפתחה), עוברים לאתר
    if (!hasBlurred && Date.now() - t < 2000) {
      location.href = web;
    }
  }, 1500);
}

function cardTemplate({ name, url, thumbnail, description, badge }) {
  const id = toId(url);
  const img = thumbnail || "";
  return `
    <a class="card" href="${url}" data-id="${id}" data-open-app="${url}">
      ${description ? `<div class="description">${description}</div>` : ""}
      <div class="thumb">
        ${img
      ? `<img class="img" alt="${name}" src="${img}" loading="lazy" width="512" height="512">`
      : `<div class="skeleton" aria-hidden="true"></div>`
    }
        ${badge ? `<span class="badge"><svg class="badge-heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>${badge}</span>` : ""}
        <span class="btn">האזנה בספוטיפיי</span>
      </div>
    </a>
  `;
}

async function fetchThumb(url) {
  try {
    const res = await fetch(
      `https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`
    );
    if (!res.ok) throw new Error("oEmbed failed");
    const data = await res.json();
    return data.thumbnail_url || "";
  } catch {
    return "";
  }
}

function getOrderedPlaylists() {
  const plParam = (new URLSearchParams(window.location.search).get("pl") || "")
    .trim()
    .toLowerCase();

  if (!plParam) return PLAYLISTS;

  const idx = PLAYLISTS.findIndex((p) => {
    const slug = (p.slug || "").toLowerCase();
    const name = (p.name || "").toLowerCase();
    const spotifyId = toId(p.url).toLowerCase();
    return slug === plParam || name === plParam || spotifyId === plParam;
  });

  if (idx <= 0) return PLAYLISTS;

  return [PLAYLISTS[idx], ...PLAYLISTS.slice(0, idx), ...PLAYLISTS.slice(idx + 1)];
}

async function fetchFollowers() {
  try {
    const res = await fetch("followers.json", { cache: "no-cache" });
    if (!res.ok) throw new Error("Failed to load followers.json");
    const data = await res.json();
    return data && typeof data.followers === "object" ? data.followers : data || {};
  } catch {
    return {};
  }
}

function formatBadge(playlist, followersMap) {
  const id = toId(playlist.url);
  const count = followersMap[id] ?? followersMap[playlist.slug];
  if (typeof count === "number" && Number.isFinite(count)) {
    return `${count} עוקבים${playlist.isNew ? " - חדש" : ""}`;
  }
  return playlist.badge || "";
}

(async function render() {
  const orderedPlaylists = getOrderedPlaylists();
  const [followersMap, thumbs] = await Promise.all([
    fetchFollowers(),
    Promise.all(
      orderedPlaylists.map(async (p) =>
        p.image ? p.image : await fetchThumb(p.url)
      )
    ),
  ]);
  const html = orderedPlaylists.map((p, i) =>
    cardTemplate({ ...p, thumbnail: thumbs[i], badge: formatBadge(p, followersMap) })
  ).join("");
  document.getElementById("list").innerHTML = html;

  const pageLoader = document.getElementById("pageLoader");
  const spinnerWrap = document.getElementById("spinnerWrap");
  let loadingTimer = null;

  function showLoading(card) {
    clearLoading();
    const thumb = card.querySelector(".thumb") || card;
    const rect = thumb.getBoundingClientRect();
    if (spinnerWrap) {
      spinnerWrap.style.left = `${rect.left + rect.width / 2}px`;
      spinnerWrap.style.top = `${rect.top + rect.height / 2}px`;
    }
    if (pageLoader) {
      pageLoader.classList.add("is-visible");
    }
    loadingTimer = setTimeout(clearLoading, 3500);
  }

  function clearLoading() {
    if (loadingTimer) {
      clearTimeout(loadingTimer);
      loadingTimer = null;
    }
    if (pageLoader) {
      pageLoader.classList.remove("is-visible");
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) clearLoading();
  });

  window.addEventListener("pageshow", clearLoading);

  document.querySelectorAll("[data-open-app]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      showLoading(btn);
      openInApp(btn.getAttribute("data-open-app"), e);
    });
  });
})();
