// ===== Scrollspy: highlight the nav link for the section on screen =====

// 1. Grab every section and every nav link from the page
const sections = document.querySelectorAll("main section");
const navLinks = document.querySelectorAll(".nav-links a");

// 2. Mark one link as active (and un-mark the rest)
function setActiveLink(id) {
  navLinks.forEach((link) => {
    const isMatch = link.getAttribute("href") === "#" + id;
    link.classList.toggle("active", isMatch);
  });
}

// 3. Watch the sections. The rootMargin shrinks the "watch zone" to a thin
//    line across the middle of the screen, so whichever section crosses
//    the middle counts as the current one.
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setActiveLink(entry.target.id);
      }
    });
  },
  { rootMargin: "-50% 0px -50% 0px" }
);

sections.forEach((section) => observer.observe(section));


// ===== Fade-ins: reveal each section's content as it scrolls into view =====

// 1. Tag every element inside a section with the "reveal" class, and give
//    each one a number (--i) so they appear one after another.
//    A project grid or timeline isn't faded as one block: each card or
//    entry inside it is tagged separately, so they appear one by one.
sections.forEach((section) => {
  const items = [];
  [...section.children].forEach((child) => {
    if (child.matches(".project-grid, .timeline")) {
      items.push(...child.children);
    } else {
      items.push(child);
    }
  });

  items.forEach((item, index) => {
    item.classList.add("reveal");
    item.style.setProperty("--i", index);
  });
});

// 2. When at least 35% of a section is on screen, show its content.
//    When it leaves, hide it again so it fades back in next time.
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const items = entry.target.querySelectorAll(".reveal");
      items.forEach((item) => {
        item.classList.toggle("visible", entry.isIntersecting);
      });
    });
  },
  { threshold: 0.35 }
);

sections.forEach((section) => revealObserver.observe(section));


// ===== Ribbon background: tell the CSS how far down the page we are =====

function updateScrollProgress() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;  // 0 to 1
  document.documentElement.style.setProperty("--scroll", progress.toFixed(3));
}

// Only update once per screen refresh, however many scroll events fire
let ticking = false;
window.addEventListener("scroll", () => {
  if (!ticking) {
    requestAnimationFrame(() => {
      updateScrollProgress();
      ticking = false;
    });
    ticking = true;
  }
});

updateScrollProgress();


// ===== Phone menu: open/close the ☰ dropdown =====

const navbar = document.querySelector(".navbar");
const menuToggle = document.querySelector(".menu-toggle");

function setMenuOpen(isOpen) {
  navbar.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", isOpen);
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
}

// Tap ☰ to open, tap X to close
menuToggle.addEventListener("click", () => {
  setMenuOpen(!navbar.classList.contains("open"));
});

// Tapping a link closes the menu as it scrolls to that section
navLinks.forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});


// ===== Project scroller: arrow buttons move one card at a time =====

const projectGrid = document.querySelector(".project-grid");

document.querySelectorAll(".carousel-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const card = projectGrid.querySelector(".project-card");
    const gap = parseFloat(getComputedStyle(projectGrid).gap) || 0;
    const step = card.offsetWidth + gap;              // one card + the space after it
    const direction = Number(button.dataset.dir);     // -1 = left, 1 = right
    projectGrid.scrollBy({ left: step * direction });
  });
});


// ===== Copy email button =====

const copyButton = document.querySelector(".copy-email");
const copyStatus = copyButton.querySelector(".copy-status");

copyButton.addEventListener("click", async () => {
  const email = copyButton.dataset.email;
  try {
    await navigator.clipboard.writeText(email);      // modern browsers
  } catch {
    // Older browsers: copy from a hidden text box instead
    const box = document.createElement("textarea");
    box.value = email;
    document.body.appendChild(box);
    box.select();
    document.execCommand("copy");
    box.remove();
  }
  copyStatus.textContent = "Copied!";
  setTimeout(() => (copyStatus.textContent = "Copy"), 2000);   // reset after 2 seconds
});
