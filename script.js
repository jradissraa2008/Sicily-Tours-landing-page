(function () {
  // ---------- Header scroll state ----------
  const header = document.getElementById("header");
  const hero = document.getElementById("hero");

  function onScroll() {
    if (!header || !hero) return;
    const heroBottom = hero.getBoundingClientRect().bottom;
    if (heroBottom <= 0) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  }

  // ---------- Mobile menu ----------
  const toggle = document.getElementById("nav-toggle");
  const mobileNav = document.getElementById("nav-mobile");
  const navClose = document.getElementById("nav-close");
  const body = document.body;

  function openMenu() {
    if (!toggle || !mobileNav) return;
    toggle.setAttribute("aria-expanded", "true");
    mobileNav.style.display = "flex";
    body.classList.add("menu-open");
    if (navClose) navClose.focus();
  }

  function closeMenu() {
    if (!toggle || !mobileNav) return;
    const focusWasInside = mobileNav.contains(document.activeElement);
    toggle.setAttribute("aria-expanded", "false");
    mobileNav.style.display = "none";
    body.classList.remove("menu-open");
    if (focusWasInside) toggle.focus();
  }

  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      expanded ? closeMenu() : openMenu();
    });
  }

  if (navClose && mobileNav) {
    navClose.addEventListener("click", closeMenu);
  }

  // Close mobile nav on link click
  document.querySelectorAll(".nav-mobile a").forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });

  // Close on Escape
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && mobileNav && mobileNav.style.display === "flex") {
      closeMenu();
    }
  });

  // Close the overlay when returning to desktop; keep keyboard focus inside it.
  window.addEventListener("resize", function () {
    if (window.innerWidth >= 1024 && body.classList.contains("menu-open")) closeMenu();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Tab" || !body.classList.contains("menu-open") || !mobileNav) return;
    const controls = Array.from(mobileNav.querySelectorAll("a[href], button:not([disabled])"));
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  });

  // FAQ answers must update both visibility and their accessible state.
  document.querySelectorAll(".faq-button").forEach(function (button) {
    button.addEventListener("click", function () {
      const answer = document.getElementById(button.getAttribute("aria-controls"));
      if (!answer) return;
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      answer.hidden = expanded;
    });
  });

  // ---------- Tour preselect ----------
  const tourRadios = {
    etna: document.querySelector('input[name="tour"][value="etna"]'),
    taormina: document.querySelector('input[name="tour"][value="taormina"]'),
    siracusa: document.querySelector('input[name="tour"][value="siracusa"]'),
  };
  const optionLabels = {
    etna: document.getElementById("opt-etna"),
    taormina: document.getElementById("opt-taormina"),
    siracusa: document.getElementById("opt-siracusa"),
  };

  function selectTour(tourKey) {
    if (!tourRadios[tourKey]) return;
    tourRadios[tourKey].checked = true;
    Object.values(optionLabels).forEach(function (el) {
      if (el) el.classList.remove("tour-option-selected");
    });
    if (optionLabels[tourKey]) {
      optionLabels[tourKey].classList.add("tour-option-selected");
    }
  }

  document.querySelectorAll('input[name="tour"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
      document.querySelectorAll(".tour-option").forEach(function (label) {
        const input = label.querySelector('input[name="tour"]');
        label.classList.toggle("tour-option-selected", Boolean(input && input.checked));
      });
    });
  });

  const enquireBtns = document.querySelectorAll(".enquire-btn");
  enquireBtns.forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      const tour = btn.getAttribute("data-tour");
      selectTour(tour);
      const contact = document.getElementById("contact");
      if (contact) {
        contact.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
    });
  });

  // ---------- Contact form ----------
  const form = document.getElementById("contact-form");
  const success = document.getElementById("form-success");
  const error = document.getElementById("form-error");
  const submitBtn = document.getElementById("form-submit");
  const resetBtn = document.getElementById("form-reset");
  const retryBtn = document.getElementById("form-retry");
  const honeypot = form ? form.elements["honeypot"] : null;

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      // Honeypot spam check
      if (honeypot && honeypot.value.trim() !== "") {
        return;
      }

      // Client-side validation
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      // Do not transmit visitor details to the unfinished placeholder endpoint.
      if (/X{3,}/i.test(form.action)) {
        if (error) {
          error.querySelector("p").textContent = "Online enquiries are not available yet. Please email or WhatsApp us using the contact links.";
          error.style.display = "flex";
          error.focus();
        }
        return;
      }

      // Sending state
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
      if (success) success.style.display = "none";
      if (error) error.style.display = "none";

      const formData = new FormData(form);

      fetch(form.action, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" },
      })
        .then(function (response) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send my enquiry↗";
          if (response.ok) {
            if (form) form.style.display = "none";
            if (success) {
              success.style.display = "flex";
              success.focus();
            }
          } else {
            throw new Error("Submission failed");
          }
        })
        .catch(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send my enquiry↗";
          if (error) {
            error.style.display = "flex";
            error.focus();
          }
        });
    });
  }

  if (resetBtn && success && form) {
    resetBtn.addEventListener("click", function () {
      success.style.display = "none";
      form.style.display = "flex";
      form.style.flexDirection = "column";
      form.reset();
      selectTour("etna");
    });
  }

  if (retryBtn && error && form) {
    retryBtn.addEventListener("click", function () {
      error.style.display = "none";
      form.style.display = "flex";
      form.style.flexDirection = "column";
    });
  }

  // ---------- Init ----------
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
