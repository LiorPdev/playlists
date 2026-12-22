const PLAYLISTS = [
  {
    name: "Drive",
    url: "https://open.spotify.com/playlist/6VOJdiNq1lGprqQLfOm7pl",
    image: "Media/playlists/drive.webp",
    description: "לנסיעה, לעבודה, לכל מצב רוח",
    badge: "2561 עוקבים",
  },
  {
    name: "Quiet",
    url: "https://open.spotify.com/playlist/2pItlRIEcNpVrdrNPvTJiU",
    image: "Media/playlists/quiet.webp",
    description: "תנו לי קצת שקט 🎧",
    badge: "3207 עוקבים",
  },
  {
    name: "Indie",
    url: "https://open.spotify.com/playlist/0qYgjCnqOmG1WyJ3nZf841",
    image: "Media/playlists/Indie.webp",
    description: "פולק/אקוסטי ישראלי לדרך",
    badge: "114 עוקבים - חדש",
  },
  {
    name: "Rock",
    url: "https://open.spotify.com/playlist/36YoT388ljvJSssrC0LUMK",
    image: "Media/playlists/rock.webp",
    description: "לאוהבי רוק ישראלי קצבי",
    badge: "1170 עוקבים",
  },
  {
    name: "Blues",
    url: "https://open.spotify.com/playlist/65wTGctt19zF9RWcopD5uq",
    image: "Media/playlists/blues.webp",
    description: "בלוז ישראלי לנשמה",
    badge: "1048 עוקבים",
  },
  {
    name: "Radio - Heb",
    url: "https://open.spotify.com/playlist/5T7r6CHJZd5ifrkjbhKHJR",
    image: "Media/playlists/Radio IL Playlist.webp",
    description: "מה שמושמע עכשיו ברדיו | ישראלי",
    badge: "מתעדכן יומית",
  },
  {
    name: "Radio - Heb/Eng",
    url: "https://open.spotify.com/playlist/7EMf0tuEIQHBPj3ol56LyV",
    image: "Media/playlists/Radio All Playlist.webp",
    description: "מה שמושמע עכשיו ברדיו | ישראלי/לועזי",
    badge: "מתעדכן יומית",
  },
  {
    name: "Funky",
    url: "https://open.spotify.com/playlist/79qphBQwrMcGO0j91QioBb",
    image: "Media/playlists/groove.webp",
    description: "פאנקי/גרוב שמח ומקפיץ",
    badge: "543 עוקבים",
  },
  // {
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

    // iOS בתוך דפדפן פנימי (פייסבוק/אינסטגרם): Universal Links נלכדים בדפדפן הפנימי,
    // לכן משתמשים ב-URL Scheme התקני spotify://playlist/... עם fallback רק אם לא עברנו לאפליקציה
    if (e) e.preventDefault();

    let didLeave = false;
    const markLeft = () => {
      didLeave = true;
      clearTimeout(fallbackTimer);
    };

    const onVisibility = () => {
      if (document.hidden) markLeft();
    };

    window.addEventListener("pagehide", markLeft, { once: true });
    window.addEventListener("blur", markLeft, { once: true });
    document.addEventListener("visibilitychange", onVisibility);

    const fallbackTimer = setTimeout(() => {
      window.removeEventListener("pagehide", markLeft);
      window.removeEventListener("blur", markLeft);
      document.removeEventListener("visibilitychange", onVisibility);
      if (!didLeave && !document.hidden) {
        location.href = web;
      }
    }, 2500);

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
        ${badge ? `<span class="badge">${badge}</span>` : ""}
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

(async function render() {
  const thumbs = await Promise.all(
    PLAYLISTS.map(async (p) =>
      p.image ? p.image : await fetchThumb(p.url)
    )
  );
  const html = PLAYLISTS.map((p, i) =>
    cardTemplate({ ...p, thumbnail: thumbs[i] })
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
