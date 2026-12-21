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
    toggle.setAttribute("aria-expanded", "true");
    mobileNav.style.display = "flex";
    body.classList.add("menu-open");
  }

  function closeMenu() {
    toggle.setAttribute("aria-expanded", "false");
    mobileNav.style.display = "none";
    body.classList.remove("menu-open");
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

  const enquireBtns = document.querySelectorAll(".enquire-btn");
  enquireBtns.forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      const tour = btn.getAttribute("data-tour");
      selectTour(tour);
      const contact = document.getElementById("contact");
      if (contact) {
        contact.scrollIntoView({ behavior: "smooth" });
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
