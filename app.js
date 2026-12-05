(function () {
  const PASSCODE = "049";
  const STORAGE_KEY = "padlet_clone_unlocked_049";

  // DOM Elements
  const gateOverlay = document.getElementById("gateOverlay");
  const gateCard = document.getElementById("gateCard");
  const gateForm = document.getElementById("gateForm");
  const gateInput = document.getElementById("gateInput");
  const gateError = document.getElementById("gateError");
  const togglePwBtn = document.getElementById("togglePwBtn");
  const lockBtn = document.getElementById("lockBtn");

  const boardTitleEl = document.getElementById("boardTitle");
  const boardSubEl = document.getElementById("boardSubtitle");
  const boardMetaEl = document.getElementById("boardMeta");
  const sectionNavEl = document.getElementById("sectionNav");
  const shelfBoardEl = document.getElementById("shelfBoard");

  const searchInput = document.getElementById("searchInput");
  const searchClear = document.getElementById("searchClear");
  const slideshowBtn = document.getElementById("slideshowBtn");
  const shareBtn = document.getElementById("shareBtn");

  // Modals
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const mdModal = document.getElementById("mdModal");
  const mdTitle = document.getElementById("mdTitle");
  const mdContent = document.getElementById("mdContent");
  const mdDownloadLink = document.getElementById("mdDownloadLink");
  const slideshowModal = document.getElementById("slideshowModal");
  const slideshowBody = document.getElementById("slideshowBody");
  const slideCounter = document.getElementById("slideCounter");
  const prevSlideBtn = document.getElementById("prevSlideBtn");
  const nextSlideBtn = document.getElementById("nextSlideBtn");
  const shareModal = document.getElementById("shareModal");
  const shareUrlInput = document.getElementById("shareUrlInput");
  const copyShareUrlBtn = document.getElementById("copyShareUrlBtn");

  const data = window.PADLET_DATA;
  let allSlides = [];
  let currentSlideIdx = 0;

  // ==================== Password Gate ====================
  function checkUnlock() {
    if (sessionStorage.getItem(STORAGE_KEY) === "1") {
      gateOverlay.classList.add("hidden");
    } else {
      gateOverlay.classList.remove("hidden");
      setTimeout(() => gateInput.focus(), 100);
    }
  }

  gateForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = gateInput.value.trim();
    if (val === PASSCODE) {
      sessionStorage.setItem(STORAGE_KEY, "1");
      gateError.textContent = "";
      gateOverlay.classList.add("hidden");
      gateInput.value = "";
    } else {
      gateError.textContent = "密碼錯誤，請重新輸入";
      gateCard.classList.remove("shake");
      void gateCard.offsetWidth;
      gateCard.classList.add("shake");
      gateInput.select();
    }
  });

  togglePwBtn.addEventListener("click", () => {
    const isPw = gateInput.type === "password";
    gateInput.type = isPw ? "text" : "password";
    togglePwBtn.textContent = isPw ? "🙈" : "👁️";
  });

  lockBtn.addEventListener("click", () => {
    sessionStorage.removeItem(STORAGE_KEY);
    checkUnlock();
  });

  // ==================== Helpers ====================
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function linkifySubtitle(text) {
    return escapeHtml(text).replace(
      /(https?:\/\/[^\s（)]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    );
  }

  function getAvatarColor(name) {
    const colors = ["#5b6370", "#2f6f4e", "#8b4513", "#3b5998", "#6f42c1", "#b45309", "#0f766e"];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  }

  function renderAttachment(att) {
    if (!att) return "";

    if (att.type === "image") {
      return `
        <div class="att-image-wrap" data-zoom="${escapeHtml(att.src)}">
          <img src="${escapeHtml(att.src)}" alt="${escapeHtml(att.alt || "圖片")}" loading="lazy" />
        </div>
      `;
    }

    if (att.type === "link") {
      const hasThumb = att.thumb && att.thumb !== "assets/thumbs/thumb_10_1.webp";
      return `
        <a class="att-link-card" href="${escapeHtml(att.url)}" target="_blank" rel="noopener noreferrer">
          ${
            hasThumb
              ? `<div class="att-link-thumb">
                   <img src="${escapeHtml(att.thumb)}" alt="${escapeHtml(att.title)}" loading="lazy" />
                   <span class="att-domain-pill">${escapeHtml(att.domain)}</span>
                 </div>`
              : `<div style="padding:10px 10px 0;"><span class="att-domain-pill" style="position:static;display:inline-block;">🔗 ${escapeHtml(att.domain)}</span></div>`
          }
          <div class="att-link-footer">${escapeHtml(att.title)}</div>
        </a>
      `;
    }

    if (att.type === "pdf") {
      return `
        <a class="att-link-card" href="${escapeHtml(att.url)}" target="_blank" rel="noopener noreferrer">
          <div class="att-link-thumb">
            <img src="${escapeHtml(att.thumb)}" alt="${escapeHtml(att.name)}" loading="lazy" />
            <span class="att-badge-top">PDF</span>
          </div>
          <div class="att-link-footer">📄 ${escapeHtml(att.name)}</div>
        </a>
      `;
    }

    if (att.type === "zip") {
      return `
        <a class="att-file-box" href="${escapeHtml(att.url)}" download>
          <div class="att-file-icon zip">ZIP</div>
          <div class="att-file-meta">
            <div class="att-file-name">${escapeHtml(att.name)}</div>
            <div class="att-file-sub">${escapeHtml(att.meta || "ZIP 壓縮檔 • 點擊下載")}</div>
          </div>
          <span>⬇️</span>
        </a>
      `;
    }

    if (att.type === "md") {
      return `
        <div class="att-link-card" style="cursor:pointer;" data-md-url="${escapeHtml(att.url)}" data-md-name="${escapeHtml(att.name)}">
          <div class="att-link-thumb">
            <img src="${escapeHtml(att.thumb)}" alt="${escapeHtml(att.name)}" loading="lazy" />
            <span class="att-badge-top">MD</span>
          </div>
          <div class="att-link-footer">📝 ${escapeHtml(att.name)}（點擊檢視 / 下載）</div>
        </div>
      `;
    }

    return "";
  }

  function renderPostCard(post) {
    const colorClass = post.color === "red" ? "color-red" : "";
    const initial = (post.author || "?").slice(0, 1);
    const avatarBg = getAvatarColor(post.author || "");
    const authorTag = post.authorUrl
      ? `<a class="author-name" href="${escapeHtml(post.authorUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(post.author)}</a>`
      : `<span class="author-name">${escapeHtml(post.author)}</span>`;

    const bodyHtml = post.bodyHtml
      ? `<div class="post-body">${post.bodyHtml}</div>`
      : post.body
      ? `<div class="post-body">${escapeHtml(post.body)}</div>`
      : "";

    const copyBtnHtml = post.copyable
      ? `<button class="copy-prompt-btn" type="button" data-copy-id="${escapeHtml(post.id)}">📋 複製指令文字</button>`
      : "";

    const reactionHtml = post.reactions
      ? `<button class="reaction-btn" type="button" data-react="1">${post.reactions.emoji} <span>${post.reactions.count}</span></button>`
      : `<span></span>`;

    return `
      <article class="post-card ${colorClass}" data-post-id="${escapeHtml(post.id)}">
        <div class="post-meta">
          <div class="author-avatar" style="background:${avatarBg};">${escapeHtml(initial)}</div>
          <div class="author-info">
            ${authorTag}
            <div class="post-time">${escapeHtml(post.time)}</div>
          </div>
        </div>
        ${post.title ? `<h3 class="post-title">${escapeHtml(post.title)}</h3>` : ""}
        ${renderAttachment(post.attachment)}
        ${bodyHtml}
        ${copyBtnHtml}
        <div class="post-footer">
          ${reactionHtml}
          <span>💬 0</span>
        </div>
      </article>
    `;
  }

  // ==================== Render Board ====================
  function renderBoard(filterText = "") {
    const q = filterText.trim().toLowerCase();
    shelfBoardEl.innerHTML = "";
    sectionNavEl.innerHTML = "";

    let matchedSections = 0;

    data.sections.forEach((sec, idx) => {
      const secMatches = sec.title.toLowerCase().includes(q);
      const filteredPosts = q
        ? sec.posts.filter((p) => {
            if (secMatches) return true;
            const hay = `${p.title || ""} ${p.body || ""} ${p.author || ""} ${p.attachment?.title || ""} ${p.attachment?.name || ""}`.toLowerCase();
            return hay.includes(q);
          })
        : sec.posts;

      if (q && !secMatches && filteredPosts.length === 0) return;
      matchedSections++;

      // Quick nav pill
      const pill = document.createElement("button");
      pill.className = "nav-pill";
      pill.type = "button";
      pill.textContent = `${idx + 1}. ${sec.title}`;
      pill.addEventListener("click", () => {
        const target = document.getElementById(sec.id);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
        document.querySelectorAll(".nav-pill").forEach((el) => el.classList.remove("active"));
        pill.classList.add("active");
      });
      sectionNavEl.appendChild(pill);

      // Column
      const col = document.createElement("section");
      col.className = "shelf-column";
      col.id = sec.id;

      const postsHtml =
        filteredPosts.length > 0
          ? filteredPosts.map(renderPostCard).join("")
          : `<div class="empty-column">此分欄尚無貼文</div>`;

      col.innerHTML = `
        <div class="column-header">
          <div class="column-title">${escapeHtml(sec.title)}</div>
          <span class="column-count">${filteredPosts.length}</span>
        </div>
        <div class="column-posts">
          ${postsHtml}
        </div>
      `;

      shelfBoardEl.appendChild(col);
    });

    if (matchedSections === 0) {
      shelfBoardEl.innerHTML = `<div class="empty-column" style="margin:40px auto;min-width:280px;">找不到符合「${escapeHtml(filterText)}」的內容</div>`;
    }
  }

  // ==================== Init Header & Slides ====================
  boardTitleEl.textContent = data.title;
  boardSubEl.innerHTML = linkifySubtitle(data.subtitle);
  boardMetaEl.textContent = `${data.author} ${data.collaborators} • ${data.updatedAt}`;

  data.sections.forEach((sec) => {
    sec.posts.forEach((p) => {
      allSlides.push({ sectionTitle: sec.title, post: p });
    });
  });

  // ==================== Events ====================
  searchInput.addEventListener("input", () => {
    const val = searchInput.value;
    searchClear.classList.toggle("visible", val.length > 0);
    renderBoard(val);
  });

  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    searchClear.classList.remove("visible");
    renderBoard("");
    searchInput.focus();
  });

  // Delegated clicks inside shelfBoard
  shelfBoardEl.addEventListener("click", async (e) => {
    // Zoom image
    const zoomWrap = e.target.closest("[data-zoom]");
    if (zoomWrap) {
      lightboxImg.src = zoomWrap.dataset.zoom;
      lightboxModal.classList.add("open");
      return;
    }

    // Open Markdown modal
    const mdTrigger = e.target.closest("[data-md-url]");
    if (mdTrigger) {
      const url = mdTrigger.dataset.mdUrl;
      const name = mdTrigger.dataset.mdName;
      mdTitle.textContent = `📝 ${name}`;
      mdDownloadLink.href = url;
      mdContent.textContent = "載入中...";
      mdModal.classList.add("open");
      try {
        const resp = await fetch(url);
        mdContent.textContent = await resp.text();
      } catch {
        mdContent.textContent = "無法預覽檔案內容，請點擊上方下載按鈕檢視。";
      }
      return;
    }

    // Copy prompt
    const copyBtn = e.target.closest("[data-copy-id]");
    if (copyBtn) {
      const pid = copyBtn.dataset.copyId;
      for (const sec of data.sections) {
        const found = sec.posts.find((p) => p.id === pid);
        if (found && found.body) {
          await navigator.clipboard.writeText(found.body);
          const orig = copyBtn.textContent;
          copyBtn.textContent = "✅ 已複製";
          setTimeout(() => (copyBtn.textContent = orig), 1600);
          break;
        }
      }
      return;
    }

    // Reaction toggle
    const reactBtn = e.target.closest("[data-react]");
    if (reactBtn) {
      const span = reactBtn.querySelector("span");
      const active = reactBtn.classList.toggle("active");
      const base = parseInt(span.textContent, 10) || 1;
      span.textContent = active ? base + 1 : Math.max(1, base - 1);
    }
  });

  // ==================== Modals ====================
  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop").forEach((m) => m.classList.remove("open"));
  }

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop || e.target.classList.contains("modal-close")) {
        backdrop.classList.remove("open");
      }
    });
  });

  // Slideshow
  function renderSlide(idx) {
    if (!allSlides.length) return;
    currentSlideIdx = Math.max(0, Math.min(idx, allSlides.length - 1));
    const item = allSlides[currentSlideIdx];
    slideshowBody.innerHTML = `
      <div style="font-size:0.82rem;font-weight:700;color:#7e7838;text-transform:uppercase;">
        分欄：${escapeHtml(item.sectionTitle)}
      </div>
      ${renderPostCard(item.post)}
    `;
    slideCounter.textContent = `${currentSlideIdx + 1} / ${allSlides.length}`;
    prevSlideBtn.disabled = currentSlideIdx === 0;
    nextSlideBtn.disabled = currentSlideIdx === allSlides.length - 1;
  }

  slideshowBtn.addEventListener("click", () => {
    renderSlide(0);
    slideshowModal.classList.add("open");
  });

  prevSlideBtn.addEventListener("click", () => renderSlide(currentSlideIdx - 1));
  nextSlideBtn.addEventListener("click", () => renderSlide(currentSlideIdx + 1));

  // Share
  shareBtn.addEventListener("click", () => {
    shareUrlInput.value = window.location.href;
    shareModal.classList.add("open");
  });

  copyShareUrlBtn.addEventListener("click", async () => {
    await navigator.clipboard.writeText(shareUrlInput.value);
    copyShareUrlBtn.textContent = "✅ 已複製網址";
    setTimeout(() => (copyShareUrlBtn.textContent = "📋 複製連結"), 1600);
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
    if (slideshowModal.classList.contains("open")) {
      if (e.key === "ArrowLeft") renderSlide(currentSlideIdx - 1);
      if (e.key === "ArrowRight") renderSlide(currentSlideIdx + 1);
    }
  });

  // Init
  checkUnlock();
  renderBoard();
})();
