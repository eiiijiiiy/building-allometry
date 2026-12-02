/* Building allometry & cooling demand — small, dependency-free interactions. */
(function () {
  "use strict";

  var root = document.documentElement;

  /* ---------------------------------------------------------------- theme */
  var toggle = document.getElementById("themeToggle");
  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("ba-theme", theme);
    } catch (error) {
      /* storage may be unavailable */
    }
    if (toggle) {
      toggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
      toggle.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    }
  }
  if (toggle) {
    setTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");
    toggle.addEventListener("click", function () {
      setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  }

  /* ---------------------------------------------------------------- lightbox */
  var lightbox = document.getElementById("lightbox");
  var lightboxImage = document.getElementById("lightboxImage");
  var lightboxCaption = document.getElementById("lightboxCaption");
  var lightboxClose = document.getElementById("lightboxClose");
  var lastTrigger = null;

  function openLightbox(link) {
    if (!lightbox) return;
    var caption = link.getAttribute("data-lightbox-caption") || "";
    var image = link.querySelector("img");
    lightboxImage.src = link.getAttribute("href");
    lightboxImage.alt = image ? image.alt : caption;
    lightboxCaption.textContent = caption;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lastTrigger = link;
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImage.removeAttribute("src");
    document.body.style.overflow = "";
    if (lastTrigger) lastTrigger.focus();
  }

  Array.prototype.forEach.call(
    document.querySelectorAll("[data-lightbox]"),
    function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        openLightbox(link);
      });
    }
  );

  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeLightbox();
    });
  }

  /* ---------------------------------------------------------------- toc scrollspy */
  var tocLinks = Array.prototype.slice.call(
    document.querySelectorAll(".toc-list a[href^='#']")
  );
  if (tocLinks.length) {
    var headings = tocLinks
      .map(function (link) {
        var id = link.getAttribute("href").slice(1);
        var heading = document.getElementById(id);
        return heading ? { link: link, heading: heading } : null;
      })
      .filter(Boolean);

    var activeLink = null;
    function syncToc() {
      var marker = window.scrollY + 140;
      var current = headings[0];
      for (var i = 0; i < headings.length; i += 1) {
        var top = headings[i].heading.getBoundingClientRect().top + window.scrollY;
        if (top <= marker) current = headings[i];
      }
      if (current && current.link !== activeLink) {
        if (activeLink) activeLink.classList.remove("is-active");
        current.link.classList.add("is-active");
        activeLink = current.link;
      }
    }

    var ticking = false;
    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          syncToc();
          ticking = false;
        });
      },
      { passive: true }
    );
    syncToc();
  }

  /* ---------------------------------------------------------------- keep active nav visible */
  var activeNav = document.querySelector(".nav a.is-active");
  if (activeNav && activeNav.parentElement) {
    var nav = activeNav.parentElement;
    if (nav.scrollWidth > nav.clientWidth) {
      nav.scrollLeft =
        activeNav.offsetLeft - nav.clientWidth / 2 + activeNav.clientWidth / 2;
    }
  }
})();
