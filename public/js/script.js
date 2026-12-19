// ============================================
// WANDERLUST – Enhanced Client JavaScript
// ============================================

(function () {
  "use strict";

  // ---------- Bootstrap Form Validation ----------
  window.addEventListener("load", function () {
    const forms = document.getElementsByClassName("needs-validation");
    Array.prototype.filter.call(forms, function (form) {
      form.addEventListener(
        "submit",
        function (event) {
          if (form.checkValidity() === false) {
            event.preventDefault();
            event.stopPropagation();
          }
          form.classList.add("was-validated");
        },
        false
      );
    });
  });

  // ---------- Navbar Scroll Effect ----------
  const navbar = document.getElementById("mainNavbar");
  if (navbar) {
    window.addEventListener("scroll", function () {
      if (window.scrollY > 50) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    });
  }

  // ---------- Scroll-triggered Fade-in Animations ----------
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll(".fade-in").forEach(function (el) {
    observer.observe(el);
  });

  // ---------- Auto-dismiss Toast Notifications ----------
  document.querySelectorAll(".toast-wl").forEach(function (toast) {
    setTimeout(function () {
      toast.style.animation = "slideOut 0.5s ease forwards";
      setTimeout(function () {
        toast.remove();
      }, 500);
    }, 5000);
  });

  // Add slideOut keyframe dynamically
  const styleSheet = document.createElement("style");
  styleSheet.textContent = `
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
  `;
  document.head.appendChild(styleSheet);

  // ---------- Category Filter (Client-side) ----------
  window.filterCategory = function (category, pillEl) {
    // Update active pill
    document.querySelectorAll(".category-pill").forEach(function (pill) {
      pill.classList.remove("active");
    });
    if (pillEl) {
      pillEl.classList.add("active");
    }

    // Filter cards
    const cards = document.querySelectorAll(".listing-link");
    let visibleCount = 0;

    cards.forEach(function (card) {
      const cardCategory = (card.dataset.category || "").trim();
      const isTrending = card.dataset.trending === "true";

      let shouldShow = false;
      if (!category || category === "all") {
        shouldShow = true;
      } else if (category === "trending") {
        shouldShow = isTrending;
      } else {
        shouldShow = cardCategory.toLowerCase() === category.toLowerCase();
      }

      card.style.display = shouldShow ? "" : "none";
      if (shouldShow) {
        visibleCount++;
      }
    });

    const emptyState = document.getElementById("categoryEmptyState");
    if (emptyState) {
      emptyState.style.display = visibleCount === 0 ? "block" : "none";
    }
  };

  // ---------- Image Lazy Loading ----------
  if ("loading" in HTMLImageElement.prototype) {
    const images = document.querySelectorAll('img[loading="lazy"]');
    images.forEach(function (img) {
      img.src = img.src;
    });
  }
})();
