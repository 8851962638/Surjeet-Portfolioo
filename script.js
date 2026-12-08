/* Surjeet Kumar · Portfolio
   Theme toggle, mobile menu, active nav link, scroll reveals,
   the API demo card, copy-to-clipboard and the contact form. */
(() => {
  "use strict";

  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Dates that should never go stale ---------- */
  // Months actually worked: the Verts Services internship (Aug 2024 – Jan 2025,
  // 6 months) plus Flexsin Technologies since August 2025.
  const now = new Date();
  const monthsAtFlexsin = (now.getFullYear() - 2025) * 12 + (now.getMonth() - 7) + 1;
  const monthsWorked = 6 + Math.max(0, monthsAtFlexsin);
  const yearsWorked = Math.max(1, Math.floor(monthsWorked / 12));
  $$("[data-exp-years]").forEach((el) => {
    el.textContent = `${yearsWorked}+`;
  });
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(now.getFullYear());

  /* ---------- Toast ---------- */
  const toast = $(".toast");
  let toastTimer;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
  };

  /* ---------- Theme toggle ---------- */
  const themeBtn = $(".theme-toggle");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const currentTheme = () => root.getAttribute("data-theme") || (systemDark.matches ? "dark" : "light");

  if (themeBtn) {
    const labelThemeButton = () => {
      const label = `Switch to ${currentTheme() === "dark" ? "light" : "dark"} theme`;
      themeBtn.setAttribute("aria-label", label);
      themeBtn.title = label;
    };
    labelThemeButton();
    themeBtn.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch (e) {
        /* Storage blocked (private mode): the theme just won't be remembered. */
      }
      labelThemeButton();
    });
    if (systemDark.addEventListener) systemDark.addEventListener("change", labelThemeButton);
  }

  /* ---------- Header: border on scroll + mobile menu ---------- */
  const header = $(".site-header");
  const menuBtn = $(".menu-toggle");

  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const setMenu = (open) => {
    header.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  menuBtn.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
  $$(".nav-links a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("menu-open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) setMenu(false);
  });

  /* ---------- Highlight the nav link of the section in view ---------- */
  const navLinks = $$('.nav-links a[href^="#"]');
  const spied = ["home", ...navLinks.map((link) => link.getAttribute("href").slice(1))]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            const active = link.getAttribute("href") === `#${entry.target.id}`;
            link.classList.toggle("is-active", active);
            if (active) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    spied.forEach((section) => spy.observe(section));
  }

  /* ---------- Reveal on scroll ---------- */
  // Cards in a grid fade in one after another, column by column.
  $$("[data-stagger]").forEach((group) => {
    Array.from(group.children).forEach((child, i) => {
      child.style.setProperty("--d", `${(i % 3) * 90}ms`);
    });
  });

  const reveals = $$(".reveal");
  // After the entrance animation, drop the reveal classes so hover effects work normally.
  const settle = (el) => {
    const done = (event) => {
      if (event.target !== el) return;
      el.classList.remove("reveal", "is-visible");
      el.removeEventListener("transitionend", done);
    };
    el.addEventListener("transitionend", done);
  };

  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealer = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          settle(entry.target);
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => revealer.observe(el));
  }

  /* ---------- API demo card ---------- */
  const card = $(".api-card");
  if (card) {
    const code = $("#api-json", card);
    const body = $(".api-body", card);
    const sendBtn = $(".api-send", card);
    const status = $(".api-status", card);
    const statusText = $(".status-text", card);
    const timeEl = $(".api-time", card);

    const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    // Tiny JSON highlighter: keys, strings, literals and punctuation.
    const highlight = (json) =>
      escapeHtml(json).replace(
        /("(?:[^"\\]|\\.)*")(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?|[{}[\],]/g,
        (match, string, colon) => {
          if (string) {
            return colon
              ? `<span class="j-key">${string}</span><span class="j-p">${colon}</span>`
              : `<span class="j-str">${string}</span>`;
          }
          if (/^[{}[\],]$/.test(match)) return `<span class="j-p">${match}</span>`;
          return `<span class="j-lit">${match}</span>`;
        }
      );

    const json = code.textContent.replace(/"experience": "\d+\+ years"/, `"experience": "${yearsWorked}+ years"`);
    code.innerHTML = highlight(json)
      .split("\n")
      .map((line, i) => `<span class="ln" style="--i:${i}">${line || " "}</span>`)
      .join("");
    body.classList.add("is-ready");

    const latency = () => `${24 + Math.floor(Math.random() * 40)} ms`;
    let busy = false;

    const send = () => {
      if (busy) return;
      if (reduceMotion) {
        timeEl.textContent = latency();
        return;
      }
      busy = true;
      card.setAttribute("aria-busy", "true");
      status.classList.add("is-loading");
      statusText.textContent = "Sending…";
      body.classList.remove("is-typing");
      body.classList.add("is-waiting");

      setTimeout(() => {
        body.classList.remove("is-waiting");
        void body.offsetWidth; // restart the line animation
        body.classList.add("is-typing");
        status.classList.remove("is-loading");
        statusText.textContent = "200 OK";
        timeEl.textContent = latency();
        card.removeAttribute("aria-busy");
        busy = false;
      }, 650);
    };

    sendBtn.addEventListener("click", () => {
      status.setAttribute("aria-live", "polite"); // announce results only after a real click
      send();
    });
    send(); // play once on load
  }

  /* ---------- Copy email ---------- */
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      // Fallback for browsers or pages (e.g. opened from disk) without the Clipboard API.
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      area.remove();
      return ok;
    }
  };

  $$("[data-copy]").forEach((btn) => {
    let resetTimer;
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      const ok = await copyText(value);
      showToast(ok ? "Email address copied" : `Couldn't copy. The address is ${value}`);
      if (!ok) return;
      btn.classList.add("is-copied");
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => btn.classList.remove("is-copied"), 1800);
    });
  });

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  const form = $("#contact-form");
  if (form) {
    const fields = [form.elements.name, form.elements.message];

    const validate = (field) => {
      const valid = field.value.trim() !== "";
      const wrapper = field.closest(".field");
      const error = $(".field-error", wrapper);
      wrapper.classList.toggle("has-error", !valid);
      error.hidden = valid;
      field.setAttribute("aria-invalid", String(!valid));
      if (valid) field.removeAttribute("aria-describedby");
      else field.setAttribute("aria-describedby", error.id);
      return valid;
    };

    fields.forEach((field) => {
      field.addEventListener("input", () => {
        if (field.closest(".field").classList.contains("has-error")) validate(field);
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const invalid = fields.filter((field) => !validate(field));
      if (invalid.length) {
        invalid[0].focus();
        return;
      }
      const [name, message] = fields.map((field) => field.value.trim());
      const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
      const text = encodeURIComponent(`${message}\n\n${name}`);
      window.location.href = `mailto:${form.dataset.to}?subject=${subject}&body=${text}`;
      showToast("Opening your email app…");
    });
  }

  // Everything above ran without errors (see the safety net in index.html).
  window.portfolioReady = true;
})();
