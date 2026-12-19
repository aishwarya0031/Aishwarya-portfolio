/*
  Aishwarya Deshmukh Portfolio
  Features:
  - GSAP animations
  - Responsive navigation
  - Live GitHub activity
  - Contact form validation
  - Formspree contact form
  - Reduced-motion accessibility
*/

(() => {
  "use strict";

  // ----------------------------------
  // 1. HELPER FUNCTIONS
  // ----------------------------------

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) =>
    [...root.querySelectorAll(selector)];

  const reduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const fine = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;

  const root = document.documentElement;

  const hasGsap = () =>
    typeof window.gsap !== "undefined" &&
    typeof window.ScrollTrigger !== "undefined" &&
    !reduced;

  // ----------------------------------
  // 2. LOADING SCREEN
  // ----------------------------------

  const loader = $("#loader");

  const hideLoader = () => {
    if (loader) loader.classList.add("done");
  };

  if (reduced) {
    hideLoader();
  } else {
    const start = performance.now();

    const finishLoading = () => {
      const remaining = Math.max(
        0,
        1200 - (performance.now() - start)
      );

      setTimeout(hideLoader, remaining);
    };

    if (document.readyState === "complete") {
      finishLoading();
    } else {
      window.addEventListener("load", finishLoading, {
        once: true
      });
    }

    // Never let the loader block the website.
    setTimeout(hideLoader, 3500);
  }

  // ----------------------------------
  // 3. NAVIGATION
  // ----------------------------------

  const nav = $("#nav");
  const menu = $("#menu");
  const burger = $("#burger");

  const onScroll = () => {
    if (nav) {
      nav.classList.toggle("stuck", window.scrollY > 24);
    }
  };

  window.addEventListener("scroll", onScroll, {
    passive: true
  });

  onScroll();

  const setMenu = (open) => {
    if (!menu || !burger) return;

    menu.classList.toggle("open", open);

    burger.setAttribute(
      "aria-expanded",
      String(open)
    );

    burger.setAttribute(
      "aria-label",
      open ? "Close menu" : "Open menu"
    );

    document.body.style.overflow = open ? "hidden" : "";
  };

  if (burger) {
    burger.addEventListener("click", () => {
      const open =
        burger.getAttribute("aria-expanded") !== "true";

      setMenu(open);
    });
  }

  $$("#menu a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenu(false);
    }
  });

  // Active navigation section
  const links = $$('#menu a[href^="#"]');

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((link) => {
              link.classList.toggle(
                "active",
                link.getAttribute("href") ===
                  `#${entry.target.id}`
              );
            });
          }
        });
      },
      {
        rootMargin: "-45% 0px -50% 0px"
      }
    );

    $$("main section[id]").forEach((section) => {
      sectionObserver.observe(section);
    });
  }

  // ----------------------------------
  // 4. PROFILE PHOTO
  // ----------------------------------

  const arch = $(".arch");
  const img = $("#portrait");

  const noPhoto = () => {
    if (arch) arch.classList.add("nophoto");
  };

  if (img) {
    img.addEventListener("error", noPhoto);

    if (img.complete && !img.naturalWidth) {
      noPhoto();
    }

    img.alt = "Portrait of Aishwarya Deshmukh";
  }

  // ----------------------------------
  // 5. GSAP ANIMATIONS
  // ----------------------------------

  if (hasGsap()) {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    gsap.registerPlugin(ScrollTrigger);

    root.classList.add("anim");

    // Hero name animation
    $$("#name .ln").forEach((line) => {
      const characters = [...line.textContent];

      line.innerHTML = characters
        .map((character) => {
          const safeCharacter =
            character === " "
              ? "&nbsp;"
              : character.replace(/&/g, "&amp;")
                  .replace(/</g, "&lt;")
                  .replace(/>/g, "&gt;");

          return `<span class="ch" aria-hidden="true">${safeCharacter}</span>`;
        })
        .join("");
    });

    const timeline = gsap.timeline({
      delay: window.__heroDelay ?? 1.15,
      defaults: {
        ease: "power4.out"
      }
    });

    timeline
      .from("#name .ch", {
        yPercent: 110,
        duration: 1,
        stagger: 0.035
      })
      .from(
        ".status,.tagline,.role,.lead,.actions,.hero .links",
        {
          y: 20,
          opacity: 0,
          duration: 0.8,
          stagger: 0.08
        },
        "-=0.6"
      )
      .from(
        ".hero-art > *",
        {
          opacity: 0,
          scale: 0.96,
          duration: 1,
          stagger: 0.1
        },
        "-=1"
      );

    // Scroll reveal animations
    if ($$("[data-r]").length) {
      ScrollTrigger.batch("[data-r]", {
        start: "top 88%",
        once: true,

        onEnter: (elements) => {
          gsap.to(elements, {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.09,
            ease: "power3.out",
            overwrite: true
          });
        }
      });
    }

    // Hero parallax
    if ($(".hero") && $(".hero-art")) {
      gsap.to(".hero-art", {
        yPercent: -8,
        ease: "none",

        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      });
    }

    // Desktop interactions
    if (fine) {
      const glow = $("#glow");

      if (glow) {
        const gx = gsap.quickTo(glow, "x", {
          duration: 0.6
        });

        const gy = gsap.quickTo(glow, "y", {
          duration: 0.6
        });

        window.addEventListener("pointermove", (event) => {
          glow.classList.add("on");
          gx(event.clientX);
          gy(event.clientY);
        });
      }

      // Magnetic buttons
      $$(".mag").forEach((button) => {
        const mx = gsap.quickTo(button, "x", {
          duration: 0.4,
          ease: "power3"
        });

        const my = gsap.quickTo(button, "y", {
          duration: 0.4,
          ease: "power3"
        });

        button.addEventListener("pointermove", (event) => {
          const rect = button.getBoundingClientRect();

          mx(
            (event.clientX - rect.left - rect.width / 2) * 0.25
          );

          my(
            (event.clientY - rect.top - rect.height / 2) * 0.35
          );
        });

        button.addEventListener("pointerleave", () => {
          mx(0);
          my(0);
        });
      });

      // Hero artwork movement
      if ($(".arch")) {
        window.addEventListener("pointermove", (event) => {
          const x = event.clientX / window.innerWidth - 0.5;
          const y = event.clientY / window.innerHeight - 0.5;

          gsap.to(".arch", {
            x: x * 14,
            y: y * 14,
            duration: 0.8,
            overwrite: "auto"
          });

          if ($(".blueprint")) {
            gsap.to(".blueprint", {
              x: x * -18,
              y: y * -18,
              duration: 1,
              overwrite: "auto"
            });
          }
        });
      }
    }
  } else {
    // Fallback: show all content without GSAP.
    root.classList.remove("anim");

    $$("[data-r]").forEach((element) => {
      element.style.opacity = "1";
      element.style.transform = "none";
    });
  }

  // ----------------------------------
  // 6. GITHUB LIVE DATA
  // ----------------------------------

  const USER = "aishwarya0031";

  const profileUrl = `https://github.com/${USER}`;

  // Cache GitHub responses for five minutes.
  const cached = async (key, url, ttl = 5 * 60 * 1000) => {
    try {
      const cache = JSON.parse(
        sessionStorage.getItem(key) || "null"
      );

      if (cache && Date.now() - cache.t < ttl) {
        return cache.d;
      }
    } catch {
      // Continue without cache.
    }

    const response = await fetch(url, {
      headers: {
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const data = await response.json();

    try {
      sessionStorage.setItem(
        key,
        JSON.stringify({
          t: Date.now(),
          d: data
        })
      );
    } catch {
      // Storage might be unavailable.
    }

    return data;
  };

  const fail = (element, description) => {
    if (!element) return;

    element.innerHTML = `
      <p class="muted fallback">
        ${description} couldn't be loaded right now.
        <a href="${profileUrl}"
           target="_blank"
           rel="noopener noreferrer">
          View it on GitHub
        </a>.
      </p>
    `;
  };

  (async () => {
    const total = $("#ghTotal");
    const graph = $("#graph");

    // Contribution graph
    try {
      const response = await fetch("/api/github/contributions", {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error(`Contribution API error: ${response.status}`);
      }

      const data = await response.json();

      const days = data.contributions || [];

      if (!days.length) {
        throw new Error("No contribution data");
      }

      const cell = 11;
      const gap = 3;

      const first = new Date(
        days[0].date + "T00:00:00"
      ).getDay();

      const weeks = Math.ceil(
        (days.length + first) / 7
      );

      const fills = [
        "#1c1729",
        "#4c3a86",
        "#6f55c4",
        "#A78BFA",
        "#DDD3FF"
      ];

      let rectangles = "";

      days.forEach((day, index) => {
        const position = index + first;

        const x =
          Math.floor(position / 7) * (cell + gap);

        const y =
          (position % 7) * (cell + gap);

        const level = Math.min(
          Math.max(Number(day.level) || 0, 0),
          4
        );

        rectangles += `
          <rect
            x="${x}"
            y="${y}"
            width="${cell}"
            height="${cell}"
            rx="2.5"
            fill="${fills[level]}">
            <title>
              ${day.count} contributions on ${day.date}
            </title>
          </rect>
        `;
      });

      if (graph) {
        graph.innerHTML = `
          <svg
            viewBox="0 0 ${weeks * (cell + gap)} ${7 * (cell + gap)}"
            role="img"
            aria-label="GitHub contribution graph">
            ${rectangles}
          </svg>
        `;
      }

      const totalCount = data.total?.lastYear ??
        days.reduce((sum, day) => sum + (Number(day.count) || 0), 0);

      if (total) {
        total.textContent =
          `${totalCount} contributions in the last year`;
      }
    } catch {
      if (total) {
        total.textContent = "Contribution graph unavailable";
      }

      fail(graph, "The contribution graph");
    }

    // GitHub profile statistics
    try {
      const user = await cached(
        "gh-user",
        `https://api.github.com/users/${USER}`
      );

      const stats = $("#ghStats");

      if (stats) {
        stats.innerHTML = [
          ["Public repositories", user.public_repos],
          ["Followers", user.followers],
          ["Following", user.following]
        ]
          .map(([label, value]) => `
            <div>
              <dt>${label}</dt>
              <dd>${value}</dd>
            </div>
          `)
          .join("");
      }
    } catch {
      fail($("#ghStats"), "Profile statistics");
    }

    // Most-used programming languages
    const languages = $("#langs");

    try {
      const repositories = await cached(
        "gh-repos",
        `https://api.github.com/users/${USER}/repos?per_page=100`
      );

      const count = {};

      repositories
        .filter((repo) => !repo.fork && repo.language)
        .forEach((repo) => {
          count[repo.language] =
            (count[repo.language] || 0) + 1;
        });

      const top = Object.entries(count)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);

      if (!top.length) {
        throw new Error("No language data");
      }

      const totalRepos = Object.values(count).reduce(
        (sum, value) => sum + value,
        0
      );

      if (languages) {
        languages.innerHTML = top
          .map(([name, amount]) => {
            const percentage = Math.round(
              (amount / totalRepos) * 100
            );

            return `
              <div class="lang">
                <span>${name}</span>
                <i>
                  <b style="width:${percentage}%"></b>
                </i>
                <span>${percentage}%</span>
              </div>
            `;
          })
          .join("");
      }
    } catch {
      fail(languages, "Language data");
    }
  })();

  // ----------------------------------
  // 7. CONTACT FORM
  // ----------------------------------

  const form = $("#form");
  const status = $("#status");

  if (!form || !status) return;

  const button = $("button[type='submit']", form) || $("button", form);
  const label = button ? $("span", button) : null;

  // Messages are sent directly to Formspree.
  const API = "https://formspree.io/f/xjyrrary";

  // Field validation rules
  const rules = {
    name: (value) =>
      !value ? "Enter your name." : "",

    email: (value) =>
      !value
        ? "Enter your email address."
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
          ? "Enter a valid email address."
          : "",

    subject: (value) =>
      !value ? "Enter a subject." : "",

    message: (value) =>
      !value
        ? "Write a message."
        : value.length < 10
          ? "Add more detail (at least 10 characters)."
          : ""
  };

  // Validate one field
  const check = (field) => {
    const element = form.elements[field];

    if (!element) return false;

    const error = rules[field](element.value.trim());

    element.setAttribute(
      "aria-invalid",
      String(Boolean(error))
    );

    const errorElement = $(`#e-${field}`);

    if (errorElement) {
      errorElement.textContent = error;
    }

    return !error;
  };

  // Validate on blur
  Object.keys(rules).forEach((field) => {
    const element = form.elements[field];

    if (element) {
      element.addEventListener("blur", () => {
        check(field);
      });
    }
  });

  // Submit contact form to Formspree
  let sending = false;

  const setButton = (text, disabled) => {
    if (!button) return;
    button.disabled = disabled;
    if (label) label.textContent = text;
    else button.textContent = text;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Ignore repeat clicks or Enter presses while a request is in progress
    if (sending) return;

    status.textContent = "";
    status.className = "";

    const invalidFields = Object.keys(rules).filter(
      (field) => !check(field)
    );

    if (invalidFields.length) {
      form.elements[invalidFields[0]].focus();
      return;
    }

    const data = Object.fromEntries(
      Object.keys(rules).map((field) => [
        field,
        form.elements[field].value.trim()
      ])
    );

    // Formspree uses _subject as the subject line of the email it sends you
    data._subject = `Portfolio: ${data.subject}`;

    sending = true;
    setButton("Sending...", true);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(data),
        signal: controller.signal
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.ok === false) {
        const detail =
          (Array.isArray(result.errors) &&
            result.errors.map((e) => e.message).filter(Boolean).join(" ")) ||
          result.error;

        throw new Error(
          detail || `The message could not be sent (error ${response.status}).`
        );
      }

      status.className = "ok";
      status.textContent = "Thanks! Your message was sent. I will reply by email.";

      form.reset();

      Object.keys(rules).forEach((field) => {
        const element = form.elements[field];
        if (element) element.removeAttribute("aria-invalid");

        const errorElement = $(`#e-${field}`);
        if (errorElement) errorElement.textContent = "";
      });
    } catch (error) {
      status.className = "err";

      status.textContent =
        error.name === "AbortError"
          ? "The request timed out. Please try again."
          : error instanceof TypeError
            ? "Couldn't send your message. Check your internet connection and try again, or email aishwaryadeshmukh.tech@gmail.com."
            : error.message;
    } finally {
      clearTimeout(timer);
      sending = false;
      setButton("Send message", false);
    }
  });

})();