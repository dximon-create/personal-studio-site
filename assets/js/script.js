// Shared site interactions
document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  const yearTarget = document.getElementById("current-year");
  const revealItems = document.querySelectorAll("[data-reveal]");

  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  };

  const closeMenu = () => {
    if (!navToggle || !nav) return;
    navToggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isExpanded));
      nav.classList.toggle("is-open", !isExpanded);
      document.body.classList.toggle("menu-open", !isExpanded);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 900) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });

    document.addEventListener("click", (event) => {
      const clickedInsideNav = nav.contains(event.target);
      const clickedToggle = navToggle.contains(event.target);

      if (!clickedInsideNav && !clickedToggle) {
        closeMenu();
      }
    });
  }

  if (revealItems.length) {
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        {
          threshold: 0.18,
          rootMargin: "0px 0px -8% 0px"
        }
      );

      revealItems.forEach((item) => revealObserver.observe(item));
    } else {
      revealItems.forEach((item) => item.classList.add("is-visible"));
    }
  }

  if (yearTarget) {
    yearTarget.textContent = new Date().getFullYear();
  }

  const faqButtons = document.querySelectorAll("[data-faq-button]");

  faqButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.closest("[data-faq-item]");
      const panel = item?.querySelector("[data-faq-panel]");

      if (!item || !panel) return;

      const isExpanded = button.getAttribute("aria-expanded") === "true";

      button.setAttribute("aria-expanded", String(!isExpanded));
      item.classList.toggle("is-open", !isExpanded);
      panel.hidden = isExpanded;
    });
  });

  const domainChoices = document.querySelectorAll("[data-domain-choice]");
  const domainPanels = document.querySelectorAll("[data-domain-panel]");

  const syncDomainPanels = () => {
    const selectedChoice = document.querySelector("[data-domain-choice]:checked");
    const selectedValue = selectedChoice?.value;

    domainPanels.forEach((panel) => {
      const isActive = panel.dataset.domainPanel === selectedValue;
      panel.hidden = !isActive;
    });
  };

  if (domainChoices.length) {
    syncDomainPanels();
    domainChoices.forEach((choice) => {
      choice.addEventListener("change", syncDomainPanels);
    });
  }

  const clientModeButtons = document.querySelectorAll("[data-client-mode]");
  const fullFormSections = document.querySelectorAll(".full-form-section");
  const existingClientSections = document.querySelectorAll(".existing-client-section");
  const newClientExtraSections = document.querySelectorAll(".new-client-extra-section");
  const submitSections = document.querySelectorAll(".submit-section");
  const newClientRequiredFields = document.querySelectorAll("[data-required-when-new]");
  const existingClientRequiredFields = document.querySelectorAll("[data-required-when-existing]");

  const setSectionState = (elements, isVisible) => {
    elements.forEach((element) => {
      element.hidden = !isVisible;

      element.querySelectorAll("input, select, textarea, button").forEach((field) => {
        field.disabled = !isVisible;
      });
    });
  };

  const syncClientMode = (mode = null) => {
    const isNewClient = mode === "new";
    const isExistingClient = mode === "existing";

    setSectionState(fullFormSections, isNewClient);
    setSectionState(existingClientSections, isExistingClient);
    setSectionState(newClientExtraSections, isNewClient);
    setSectionState(submitSections, isNewClient || isExistingClient);

    clientModeButtons.forEach((button) => {
      const isActive = button.dataset.clientMode === mode;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-selected", String(isActive));
    });

    newClientRequiredFields.forEach((field) => {
      field.required = isNewClient;
    });

    existingClientRequiredFields.forEach((field) => {
      field.required = isExistingClient;
    });

    if (isNewClient) {
      syncDomainPanels();
    }
  };

  if (clientModeButtons.length) {
    syncClientMode(null);
    clientModeButtons.forEach((button) => {
      button.addEventListener("click", () => {
        syncClientMode(button.dataset.clientMode || null);
      });
    });
  }

  const onboardingForm = document.querySelector("[data-onboarding-form]");

  if (onboardingForm) {
    onboardingForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!onboardingForm.reportValidity()) {
        return;
      }

      const feedback = onboardingForm.querySelector("[data-onboarding-feedback]");

      onboardingForm.reset();
      if (clientModeButtons.length) {
        syncClientMode(null);
      }
      syncDomainPanels();

      if (feedback) {
        feedback.textContent = "Thank you. Your details have been received. We will review everything and contact you shortly.";
        feedback.classList.add("is-success");
      }
    });
  }

});
