(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function safe(label, fn) {
    try {
      fn();
    } catch (e) {
      console.error("[portfolio] \"" + label + "\" failed to set up:", e);
    }
  }

  /* ---------- Live "Time for me" Qatar Clock (12-hour AM/PM) ---------- */

  safe("qatar time bar", function () {
    var timeEl = document.getElementById("qatarTimeValue");
    if (!timeEl) return;

    var formatter = null;
    try {
      formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Qatar",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      });
    } catch (e) {
      formatter = null;
    }

    function formatQatarFallback(now) {
      var qatarMs = now.getTime() + 3 * 60 * 60 * 1000;
      var qDate = new Date(qatarMs);
      var hours24 = qDate.getUTCHours();
      var mins = String(qDate.getUTCMinutes()).padStart(2, "0");
      var secs = String(qDate.getUTCSeconds()).padStart(2, "0");
      var period = hours24 >= 12 ? "PM" : "AM";
      var hours12 = hours24 % 12;
      if (hours12 === 0) hours12 = 12;
      return hours12 + ":" + mins + ":" + secs + " " + period;
    }

    function updateQatarClock() {
      var now = new Date();
      var formatted = "";
      if (formatter) {
        try {
          formatted = formatter.format(now).replace(/\u202f/g, " ");
        } catch (e) {
          formatted = formatQatarFallback(now);
        }
      } else {
        formatted = formatQatarFallback(now);
      }
      timeEl.textContent = formatted;
      timeEl.setAttribute("datetime", now.toISOString());
    }

    updateQatarClock();
    setInterval(updateQatarClock, 1000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) updateQatarClock();
    });
  });

  /* ---------- Top Telemetry Scroll Progress & Hero Glow Parallax ---------- */

  safe("scroll progress & parallax", function () {
    var progressBar = document.getElementById("scrollProgress");
    var heroGlow = document.getElementById("heroGlow");
    var heroSection = document.getElementById("top");
    var supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (progressBar) {
      var updateProgress = function () {
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
        progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      };
      window.addEventListener("scroll", updateProgress, { passive: true });
      window.addEventListener("resize", updateProgress, { passive: true });
      updateProgress();
    }

    if (heroGlow && heroSection && supportsHover && !reducedMotion) {
      heroSection.addEventListener("mousemove", function (e) {
        var rect = heroSection.getBoundingClientRect();
        var nx = (e.clientX - rect.left) / rect.width - 0.5;
        var ny = (e.clientY - rect.top) / rect.height - 0.5;
        heroGlow.style.transform = "translate(" + (nx * -28).toFixed(1) + "px, " + (ny * -18).toFixed(1) + "px)";
      });
    }
  });

  /* ---------- Mobile menu ---------- */

  safe("mobile menu", function () {
    var menuToggle = document.getElementById("menuToggle");
    var sidebar = document.getElementById("sidebar");
    var overlay = document.getElementById("sidebarOverlay");

    if (!menuToggle || !sidebar || !overlay) return;

    function closeMenu() {
      sidebar.classList.remove("open");
      overlay.classList.remove("show");
      menuToggle.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }

    function openMenu() {
      sidebar.classList.add("open");
      overlay.classList.add("show");
      menuToggle.classList.add("open");
      menuToggle.setAttribute("aria-expanded", "true");
    }

    menuToggle.addEventListener("click", function () {
      if (sidebar.classList.contains("open")) closeMenu();
      else openMenu();
    });

    overlay.addEventListener("click", closeMenu);

    document.querySelectorAll(".nav-link").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  });

  /* ---------- Theme toggle ---------- */

  safe("theme toggle", function () {
    var themeToggles = document.querySelectorAll(".theme-toggle");
    if (!themeToggles.length) return;

    function syncToggleState() {
      var current = document.documentElement.getAttribute("data-theme") || "dark";
      themeToggles.forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(current === "light"));
        btn.setAttribute("aria-label", current === "light" ? "Switch to dark mode" : "Switch to light mode");
      });
    }

    syncToggleState();
    themeToggles.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var current = document.documentElement.getAttribute("data-theme") || "dark";
        var next = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        try { localStorage.setItem("theme", next); } catch (e) {}
        syncToggleState();
      });
    });

    window.setTimeout(function () {
      document.documentElement.classList.add("theme-ready");
    }, 80);
  });

  /* ---------- Automatic On-Load Typewriter (Continuous Comment + Headings) ---------- */

  safe("heading typewriter", function () {
    var heroCommentTextEl = document.getElementById("heroCommentText");
    var heroTitleEl = document.getElementById("heroTitle");
    var sectionHeadings = Array.prototype.slice.call(document.querySelectorAll(".section-title"));

    var commentPhrases = [
      "Luau · Gameplay systems · Roblox",
      "Server-authoritative architecture",
      "Client-server replication · DataStores",
      "Modular systems built to scale"
    ];

    if (heroCommentTextEl && !reducedMotion) {
      var phraseIndex = 0;
      var charIndex = 0;
      var isDeleting = false;
      heroCommentTextEl.textContent = "";

      var tickComment = function () {
        var currentPhrase = commentPhrases[phraseIndex];

        if (!isDeleting) {
          charIndex++;
          heroCommentTextEl.textContent = currentPhrase.slice(0, charIndex);

          if (charIndex >= currentPhrase.length) {
            isDeleting = true;
            setTimeout(tickComment, 1850);
            return;
          }
          setTimeout(tickComment, 36);
        } else {
          charIndex--;
          heroCommentTextEl.textContent = currentPhrase.slice(0, charIndex);

          if (charIndex <= 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % commentPhrases.length;
            setTimeout(tickComment, 380);
            return;
          }
          setTimeout(tickComment, 20);
        }
      };

      setTimeout(tickComment, 200);
    }

    if (heroTitleEl) {
      heroTitleEl.dataset.fullText = heroTitleEl.textContent;
      if (!reducedMotion) {
        heroTitleEl.textContent = "";
      }
    }

    sectionHeadings.forEach(function (el) {
      el.dataset.fullText = el.textContent;
      if (!reducedMotion) {
        el.textContent = "";
      }
    });

    function typeHeading(el, speed) {
      var text = el.dataset.fullText || el.textContent;
      el.dataset.fullText = text;
      if (reducedMotion) {
        el.textContent = text;
        return;
      }
      el.textContent = "";

      var cursor = document.createElement("span");
      cursor.className = "type-cursor";
      el.appendChild(cursor);

      var i = 0;
      function step() {
        if (i < text.length) {
          cursor.insertAdjacentText("beforebegin", text.charAt(i));
          i++;
          setTimeout(step, speed);
        } else {
          setTimeout(function () {
            if (cursor.parentNode) cursor.parentNode.removeChild(cursor);
          }, 420);
        }
      }
      step();
    }

    if (heroTitleEl && !reducedMotion) {
      setTimeout(function () {
        typeHeading(heroTitleEl, 36);
      }, 160);
    }

    /* Automatically type out all section titles right after page load (no scroll needed) */
    if (sectionHeadings.length && !reducedMotion) {
      sectionHeadings.forEach(function (el, idx) {
        setTimeout(function () {
          typeHeading(el, 32);
        }, 420 + idx * 180);
      });
    }
  });

  /* ---------- Hero Fact Number Counter ---------- */

  safe("hero stat counter", function () {
    if (reducedMotion) return;
    document.querySelectorAll("[data-count-target]").forEach(function (el) {
      var target = parseInt(el.getAttribute("data-count-target"), 10);
      var suffix = el.getAttribute("data-count-suffix") || "";
      if (isNaN(target)) return;
      var current = 0;
      el.textContent = "0" + suffix;
      setTimeout(function () {
        var timer = setInterval(function () {
          current++;
          el.textContent = current + suffix;
          if (current >= target) clearInterval(timer);
        }, 160);
      }, 500);
    });
  });

  /* ---------- Swipeable / Shuffling 3-Slot Hero Facts Deck ---------- */

  safe("hero facts swipe shuffle", function () {
    var deckRoot = document.getElementById("heroFactsDeck");
    var listEl = document.getElementById("heroFacts");
    var dots = Array.prototype.slice.call(document.querySelectorAll("#factsDots .facts-dot"));
    var prevBtn = document.getElementById("factsPrev");
    var nextBtn = document.getElementById("factsNext");

    if (!deckRoot || !listEl) return;

    var slots = Array.prototype.slice.call(listEl.querySelectorAll(".fact-slot"));
    if (slots.length < 3) return;

    var decks = [
      [
        { title: "3+", label: "years scripting in Luau", href: "#work" },
        { title: "Client / server", label: "secure architecture by default", href: "#why" },
        { title: "Modular", label: "code built to be extended, not rewritten", href: "#services" }
      ],
      [
        { title: "Clean code", label: "organized & built to expand safely", href: "#why" },
        { title: "Root-cause fixes", label: "proper debugging instead of quick patches", href: "#why" },
        { title: "60 FPS focus", label: "performance-tuned with clear updates", href: "#why" }
      ],
      [
        { title: "DataStores", label: "safe player saving, inventories & currencies", href: "#services" },
        { title: "Combat & guns", label: "server-validated parries, hitboxes & weapons", href: "#services" },
        { title: "UI & vehicles", label: "custom shops, progression & garages", href: "#services" }
      ],
      [
        { title: "R6 Combat", label: "server-authoritative parry & posture HUD", href: "#work" },
        { title: "4+ Systems", label: "combat, farming, lockpicking & quests", href: "#work" },
        { title: "50 / 50 Splits", label: "milestone options & full source ownership", href: "#policies" }
      ]
    ];

    var currentDeck = 0;
    var isAnimating = false;
    var isHovering = false;
    var isDragging = false;
    var didDragMove = false;
    var autoTimer = null;

    function updateIndicators(idx) {
      dots.forEach(function (dot, i) {
        var active = i === idx;
        dot.classList.toggle("active", active);
        dot.setAttribute("aria-selected", String(active));
      });
    }

    function applyDeckInstant(idx) {
      var items = decks[idx];
      slots.forEach(function (slot, i) {
        var item = items[i];
        var numEl = slot.querySelector(".fact-num");
        var lblEl = slot.querySelector(".fact-label");
        if (numEl) numEl.textContent = item.title;
        if (lblEl) lblEl.textContent = item.label;
        slot.setAttribute("data-href", item.href);
      });
      currentDeck = idx;
      updateIndicators(idx);
    }

    function goToDeck(nextIdx, direction) {
      if (isAnimating) return;
      var total = decks.length;
      var targetIdx = ((nextIdx % total) + total) % total;
      if (targetIdx === currentDeck) return;

      var dir = direction || (targetIdx > currentDeck ? 1 : -1);

      if (reducedMotion) {
        applyDeckInstant(targetIdx);
        return;
      }

      isAnimating = true;
      currentDeck = targetIdx;
      updateIndicators(targetIdx);

      var order = dir > 0 ? [0, 1, 2] : [2, 1, 0];
      var outClass = dir > 0 ? "is-out-left" : "is-out-right";
      var prepClass = dir > 0 ? "is-prep-right" : "is-prep-left";
      var items = decks[targetIdx];

      order.forEach(function (slotIndex, stepPos) {
        var slot = slots[slotIndex];
        var inner = slot.querySelector(".fact-slot-inner");
        var item = items[slotIndex];
        var staggerMs = stepPos * 70;

        setTimeout(function () {
          if (!inner) return;
          inner.style.transform = "";
          inner.classList.add(outClass);
          slot.classList.add("is-flashing");

          setTimeout(function () {
            var numEl = slot.querySelector(".fact-num");
            var lblEl = slot.querySelector(".fact-label");
            if (numEl) numEl.textContent = item.title;
            if (lblEl) lblEl.textContent = item.label;
            slot.setAttribute("data-href", item.href);

            inner.classList.remove(outClass);
            inner.classList.add(prepClass);

            void inner.offsetWidth;

            inner.classList.remove(prepClass);

            setTimeout(function () {
              slot.classList.remove("is-flashing");
              if (stepPos === order.length - 1) {
                isAnimating = false;
              }
            }, 340);
          }, 190);
        }, staggerMs);
      });
    }

    function resetAutoTimer() {
      if (autoTimer) clearInterval(autoTimer);
      if (reducedMotion) return;
      autoTimer = setInterval(function () {
        if (!isHovering && !isDragging && !document.hidden) {
          goToDeck(currentDeck + 1, 1);
        }
      }, 4200);
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goToDeck(currentDeck - 1, -1);
        resetAutoTimer();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goToDeck(currentDeck + 1, 1);
        resetAutoTimer();
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        var idx = parseInt(dot.getAttribute("data-deck"), 10);
        if (!isNaN(idx) && idx !== currentDeck) {
          goToDeck(idx, idx > currentDeck ? 1 : -1);
          resetAutoTimer();
        }
      });
    });

    /* Click a slot to jump directly to its section */
    slots.forEach(function (slot) {
      slot.addEventListener("click", function () {
        if (didDragMove) return;
        var href = slot.getAttribute("data-href");
        if (!href) return;
        var target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
        }
      });
    });

    /* Pointer / Touch horizontal swipe gesture */
    var startX = 0;
    var deltaX = 0;

    listEl.addEventListener("pointerdown", function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      isDragging = true;
      didDragMove = false;
      startX = e.clientX;
      deltaX = 0;
      listEl.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", function (e) {
      if (!isDragging) return;
      deltaX = e.clientX - startX;
      if (Math.abs(deltaX) > 6) {
        didDragMove = true;
      }
      if (!isAnimating && !reducedMotion) {
        var damped = Math.max(-24, Math.min(24, deltaX * 0.28));
        slots.forEach(function (slot) {
          var inner = slot.querySelector(".fact-slot-inner");
          if (inner) {
            inner.style.transition = "none";
            inner.style.transform = "translateX(" + damped.toFixed(1) + "px)";
          }
        });
      }
    });

    function endDrag() {
      if (!isDragging) return;
      isDragging = false;
      listEl.classList.remove("is-dragging");

      slots.forEach(function (slot) {
        var inner = slot.querySelector(".fact-slot-inner");
        if (inner) {
          inner.style.transition = "";
          inner.style.transform = "";
        }
      });

      if (deltaX <= -36) {
        goToDeck(currentDeck + 1, 1);
        resetAutoTimer();
      } else if (deltaX >= 36) {
        goToDeck(currentDeck - 1, -1);
        resetAutoTimer();
      }

      setTimeout(function () {
        didDragMove = false;
      }, 60);
    }

    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    deckRoot.addEventListener("mouseenter", function () { isHovering = true; });
    deckRoot.addEventListener("mouseleave", function () { isHovering = false; });

    /* Start auto-cycling automatically right after initial load */
    setTimeout(resetAutoTimer, 1300);
  });

  /* ---------- Scroll-spy navigation ---------- */

  safe("scroll-spy nav", function () {
    var sections = Array.prototype.slice.call(document.querySelectorAll("main .section, .hero"));
    var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
    var navIndicator = document.getElementById("navIndicator");

    function moveIndicator(link) {
      if (!navIndicator || !link) return;
      navIndicator.style.opacity = "1";
      navIndicator.style.height = link.offsetHeight + "px";
      navIndicator.style.transform = "translateY(" + link.offsetTop + "px)";
    }

    function setActive(id) {
      navLinks.forEach(function (link) {
        var isActive = link.dataset.section === id;
        link.classList.toggle("active", isActive);
        if (isActive) moveIndicator(link);
      });
    }

    window.addEventListener("resize", function () {
      var current = document.querySelector(".nav-link.active");
      if (current) moveIndicator(current);
    });

    if ("IntersectionObserver" in window) {
      var spy = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) setActive(entry.target.id);
          });
        },
        { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
      );
      sections.forEach(function (s) { spy.observe(s); });
    }

    if (navLinks.length) {
      navLinks[0].classList.add("active");
      moveIndicator(navLinks[0]);
    }
  });

  /* ---------- Automatic On-Load Staggered Entrance (No Scroll Required) ---------- */

  safe("auto entrance stagger", function () {
    var staggerGroups = document.querySelectorAll(".stagger-group");
    staggerGroups.forEach(function (group) {
      var items = group.querySelectorAll(".stagger-item");
      items.forEach(function (item, idx) {
        item.style.setProperty("--stagger-delay", (idx * 55) + "ms");
      });
    });

    var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal, .stagger-group"));
    if (!revealEls.length) return;

    if (reducedMotion) {
      revealEls.forEach(function (el) { el.classList.add("in-view"); });
      return;
    }

    revealEls.forEach(function (el, groupIdx) {
      setTimeout(function () {
        el.classList.add("in-view");
      }, 360 + groupIdx * 160);
    });
  });

  /* ---------- Cursor-tracking spotlight & 3D tilt ---------- */

  function bindSpotlight(el) {
    if (!el || el.dataset.spotlightBound) return;
    el.dataset.spotlightBound = "1";
    el.addEventListener("mousemove", function (e) {
      var rect = el.getBoundingClientRect();
      el.style.setProperty("--mouse-x", (e.clientX - rect.left) + "px");
      el.style.setProperty("--mouse-y", (e.clientY - rect.top) + "px");
    });
  }

  safe("card spotlight & tilt", function () {
    var supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!supportsHover) return;

    document.querySelectorAll(".spotlight-surface").forEach(bindSpotlight);

    if (reducedMotion) return;

    document.querySelectorAll(".card.tilt").forEach(function (card) {
      var rect;

      card.addEventListener("mouseenter", function () {
        rect = card.getBoundingClientRect();
      });

      card.addEventListener("mousemove", function (e) {
        if (!rect) rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        var rotateX = (y * -6).toFixed(2);
        var rotateY = (x * 6).toFixed(2);
        card.style.transform = "perspective(600px) rotateX(" + rotateX + "deg) rotateY(" + rotateY + "deg) translateY(-2px)";
      });

      card.addEventListener("mouseleave", function () {
        card.style.transform = "perspective(600px) rotateX(0deg) rotateY(0deg) translateY(0px)";
      });
    });
  });

  /* ---------- Luau syntax highlighter for code modal ---------- */

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str == null ? "" : String(str);
    return div.innerHTML;
  }

  function highlightLuau(source) {
    var lines = String(source || "").split("\n");
    return lines.map(function (line) {
      var commentIdx = line.indexOf("--");
      var codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
      var commentPart = commentIdx >= 0 ? line.slice(commentIdx) : "";

      var escaped = escapeHtml(codePart);
      escaped = escaped.replace(/(&quot;[^&]*?&quot;|"[^"]*?")/g, '<span class="tok-str">$1</span>');
      escaped = escaped.replace(/\b(local|function|end|if|then|else|elseif|for|in|do|while|return|and|or|not|true|false|nil|export|type)\b/g, '<span class="tok-kw">$1</span>');
      escaped = escaped.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="tok-num">$1</span>');

      if (commentPart) {
        escaped += '<span class="tok-cmt">' + escapeHtml(commentPart) + "</span>";
      }
      return escaped;
    }).join("\n");
  }

  /* ---------- Code preview modal ---------- */

  var openCodeModal = function () {};

  safe("code modal", function () {
    var modal = document.getElementById("codeModal");
    var backdrop = document.getElementById("codeModalBackdrop");
    var closeBtn = document.getElementById("codeModalClose");
    var copyBtn = document.getElementById("codeModalCopy");
    var fileEl = document.getElementById("codeModalFile");
    var titleEl = document.getElementById("codeModalTitle");
    var summaryEl = document.getElementById("codeModalSummary");
    var contentEl = document.getElementById("codeModalContent");
    var currentRawCode = "";

    if (!modal || !contentEl) return;

    function closeModal() {
      modal.hidden = true;
      document.body.style.overflow = "";
    }

    openCodeModal = function (item) {
      currentRawCode = item.code || "";
      if (fileEl) fileEl.textContent = item.codeFile || "System.luau";
      if (titleEl) titleEl.textContent = item.title || "System Architecture";
      if (summaryEl) summaryEl.textContent = item.codeSummary || "";
      contentEl.innerHTML = highlightLuau(currentRawCode);
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    };

    if (backdrop) backdrop.addEventListener("click", closeModal);
    if (closeBtn) closeBtn.addEventListener("click", closeModal);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var done = function () {
          var prev = copyBtn.textContent;
          copyBtn.textContent = "Copied";
          setTimeout(function () { copyBtn.textContent = prev; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(currentRawCode).then(done).catch(done);
        } else {
          done();
        }
      });
    }
  });

  /* ---------- Video grid rendering & category filters ---------- */

  safe("video grid", function () {
    var grid = document.getElementById("videoGrid");
    var filterBar = document.getElementById("workFilters");
    if (!grid) return;

    var data = typeof VIDEOS !== "undefined" ? VIDEOS : [];
    var supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    function playIcon() {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 4l14 8-14 8z" fill="currentColor" stroke="none"/></svg>';
    }

    function codeIcon() {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M8 6 3 12l5 6M16 6l5 6-5 6"/></svg>';
    }

    function buildVideoCard(item) {
      var card = document.createElement("article");

      if (item.type === "placeholder" || !item.type) {
        card.className = "video-card placeholder";
        card.innerHTML =
          '<div class="placeholder-inner">' +
          "<p>" + escapeHtml(item.title || "Add a project") + "</p>" +
          "<p>" + escapeHtml(item.description || "") + "</p>" +
          "</div>";
        return card;
      }

      card.className = "video-card spotlight-surface" + (item.featured ? " is-featured" : "");
      if (Array.isArray(item.categories)) {
        card.dataset.categories = item.categories.join(",");
      }
      if (supportsHover) bindSpotlight(card);

      var frame = document.createElement("div");
      frame.className = "video-frame" + (item.crop ? " is-cropped" : "");

      if (item.poster) {
        var posterImg = document.createElement("img");
        posterImg.className = "video-poster";
        posterImg.src = item.poster;
        posterImg.alt = (item.title || "Project") + " preview";
        posterImg.loading = "lazy";
        posterImg.onerror = function () {
          if (posterImg.parentNode) posterImg.parentNode.removeChild(posterImg);
        };
        frame.appendChild(posterImg);
      }

      var playOverlay = document.createElement("div");
      playOverlay.className = "play-btn";
      playOverlay.innerHTML = playIcon();
      frame.appendChild(playOverlay);

      var previewBadge = document.createElement("span");
      previewBadge.className = "preview-badge";
      previewBadge.textContent = "Preview · Click for audio & controls";
      frame.appendChild(previewBadge);

      var previewVideo = null;
      var fullLoaded = false;

      if (item.type === "file" && item.src && supportsHover && !reducedMotion) {
        frame.addEventListener("mouseenter", function () {
          if (fullLoaded) return;
          if (!previewVideo) {
            previewVideo = document.createElement("video");
            previewVideo.src = item.src;
            previewVideo.muted = true;
            previewVideo.loop = true;
            previewVideo.playsInline = true;
            previewVideo.preload = "metadata";
            frame.insertBefore(previewVideo, playOverlay);
          }
          frame.classList.add("is-previewing");
          var p = previewVideo.play();
          if (p && p.catch) p.catch(function () {});
        });

        frame.addEventListener("mouseleave", function () {
          if (fullLoaded || !previewVideo) return;
          previewVideo.pause();
          frame.classList.remove("is-previewing");
        });
      }

      frame.addEventListener("click", function loadMedia() {
        if (fullLoaded) return;
        fullLoaded = true;
        frame.removeEventListener("click", loadMedia);
        frame.classList.remove("is-previewing", "is-cropped");
        frame.style.cursor = "default";

        if (item.type === "youtube" && item.src) {
          var iframe = document.createElement("iframe");
          iframe.src = "https://www.youtube.com/embed/" + item.src + "?autoplay=1&rel=0";
          iframe.title = item.title || "Project video";
          iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
          iframe.allowFullscreen = true;
          frame.innerHTML = "";
          frame.appendChild(iframe);
        } else if (item.type === "medal" && item.src) {
          var medalIframe = document.createElement("iframe");
          medalIframe.src = item.src;
          medalIframe.title = item.title || "Project clip";
          medalIframe.allow = "autoplay; fullscreen";
          medalIframe.allowFullscreen = true;
          medalIframe.style.border = "0";
          frame.innerHTML = "";
          frame.appendChild(medalIframe);
        } else if (item.type === "file" && item.src) {
          var video = previewVideo || document.createElement("video");
          if (!previewVideo) {
            video.src = item.src;
          }
          video.muted = false;
          video.loop = false;
          video.controls = true;
          video.autoplay = true;
          frame.innerHTML = "";
          frame.appendChild(video);
          var playPromise = video.play();
          if (playPromise && playPromise.catch) playPromise.catch(function () {});
        }
      });

      var body = document.createElement("div");
      body.className = "video-body";

      var tagsHtml = "";
      if (Array.isArray(item.tags)) {
        tagsHtml = item.tags
          .map(function (t) { return '<span class="tag">' + escapeHtml(t) + "</span>"; })
          .join("");
      }

      var featuredBadgeHtml = item.featured
        ? '<span class="featured-kicker">Flagship System</span>'
        : "";

      var codeBtnHtml = item.code
        ? '<button type="button" class="code-btn">' + codeIcon() + "<span>View code</span></button>"
        : "";

      body.innerHTML =
        featuredBadgeHtml +
        "<h3>" + escapeHtml(item.title || "") + "</h3>" +
        "<p>" + escapeHtml(item.description || "") + "</p>" +
        '<div class="card-footer">' +
          '<div class="tag-row">' + tagsHtml + "</div>" +
          codeBtnHtml +
        "</div>";

      var codeBtn = body.querySelector(".code-btn");
      if (codeBtn) {
        codeBtn.addEventListener("click", function () {
          openCodeModal(item);
        });
      }

      card.appendChild(frame);
      card.appendChild(body);
      return card;
    }

    data.forEach(function (item) {
      grid.appendChild(buildVideoCard(item));
    });

    /* Automatically animate work cards on page load (no scroll required) */
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".video-card:not(.placeholder)"));
    cards.forEach(function (card, idx) {
      card.style.setProperty("--card-delay", (idx * 75) + "ms");
      if (reducedMotion) {
        card.classList.add("in-view");
      } else {
        setTimeout(function () {
          card.classList.add("in-view");
        }, 520 + idx * 75);
      }
    });

    if (filterBar) {
      var filterBtns = Array.prototype.slice.call(filterBar.querySelectorAll(".filter-pill"));
      filterBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var filter = btn.getAttribute("data-filter") || "all";
          filterBtns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle("active", active);
            b.setAttribute("aria-selected", String(active));
          });

          grid.classList.toggle("is-filtered", filter !== "all");

          cards.forEach(function (card) {
            var cats = (card.dataset.categories || "").split(",");
            var matches = filter === "all" || cats.indexOf(filter) !== -1;
            card.hidden = !matches;
            if (matches) {
              card.style.setProperty("--card-delay", "0ms");
              card.classList.add("in-view");
              card.classList.remove("filter-enter");
              void card.offsetWidth;
              card.classList.add("filter-enter");
            }
          });
        });
      });
    }
  });

  /* ---------- Policy accordion ---------- */

  safe("policy accordion", function () {
    document.querySelectorAll(".policy-head").forEach(function (btn) {
      var body = btn.nextElementSibling;

      btn.addEventListener("click", function () {
        var isOpen = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!isOpen));
        body.style.maxHeight = isOpen ? "0px" : body.scrollHeight + "px";
      });
    });
  });

  /* ---------- Copy Discord username (Contact + Hero Discord card) ---------- */

  safe("copy discord buttons", function () {
    var handle = document.getElementById("discordHandle");
    var discordUser = handle ? handle.textContent.trim() : "vkm_p";

    function copyText(text, btn, successLabel) {
      var done = function () {
        if (!btn) return;
        var span = btn.querySelector("span") || btn;
        var original = span.textContent;
        span.textContent = successLabel || "Copied";
        setTimeout(function () { span.textContent = original; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(done);
      } else {
        done();
      }
    }

    var copyBtn = document.getElementById("copyDiscord");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyText(discordUser, copyBtn, "Copied");
      });
    }

    var heroCopyBtn = document.getElementById("heroCopyDiscord");
    if (heroCopyBtn) {
      heroCopyBtn.addEventListener("click", function () {
        copyText(discordUser, heroCopyBtn, "Copied!");
      });
    }

    var heroMsgBtn = document.getElementById("heroMessageBtn");
    if (heroMsgBtn) {
      heroMsgBtn.addEventListener("click", function () {
        copyText(discordUser, heroMsgBtn, "Copied vkm_p!");
        var contactSec = document.getElementById("contact");
        if (contactSec) {
          contactSec.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
        }
      });
    }
  });

  /* ---------- Live commission status ---------- */

  safe("commission status", function () {
    var pill = document.getElementById("commissionStatus");
    var label = document.getElementById("commissionStatusText");
    if (!pill || !label || typeof COMMISSION_STATUS === "undefined") return;

    var state = (COMMISSION_STATUS.status || "open").toLowerCase();
    if (state !== "open" && state !== "limited" && state !== "closed") state = "open";
    pill.setAttribute("data-status", state);

    if (COMMISSION_STATUS.text) {
      label.textContent = COMMISSION_STATUS.text;
    }
  });
})();
