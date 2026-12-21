// ===== Helpers =====
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// ===== Footer year =====
$("#year").textContent = new Date().getFullYear();

// ===== Mobile menu =====
const menuBtn = $("#menuBtn");
const navLinks = $("#navLinks");

function setMenu(open) {
  navLinks.classList.toggle("open", open);
  menuBtn.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
}
menuBtn.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
$$("a", navLinks).forEach((a) => a.addEventListener("click", () => setMenu(false)));

// ===== Navbar shadow + back-to-top button =====
const navbar = $("#navbar");
const toTop = $("#toTop");

window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 20);
  toTop.classList.toggle("show", window.scrollY > 500);
}, { passive: true });

toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ===== Active nav link while scrolling =====
const sections = $$("main section[id]");
const links = $$("a", navLinks);

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });

sections.forEach((s) => navObserver.observe(s));

// ===== Typing effect =====
const roles = ["BCA Student", "Front-End Developer", "Python Learner", "Future Full-Stack Dev become Dream"]; // TODO: apne roles
const typedEl = $("#typed");
let roleIdx = 0, charIdx = 0, deleting = false;

function typeLoop() {
  const word = roles[roleIdx];
  typedEl.textContent = word.slice(0, charIdx);

  if (!deleting && charIdx < word.length) {
    charIdx++;
    setTimeout(typeLoop, 90);
  } else if (!deleting) {
    deleting = true;
    setTimeout(typeLoop, 1400);
  } else if (charIdx > 0) {
    charIdx--;
    setTimeout(typeLoop, 45);
  } else {
    deleting = false;
    roleIdx = (roleIdx + 1) % roles.length;
    setTimeout(typeLoop, 300);
  }
}
typeLoop();

// ===== Scroll reveal + skill bars =====
const revealObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    $$(".fill", entry.target).forEach((bar) => (bar.style.width = bar.dataset.level + "%"));
    obs.unobserve(entry.target);
  });
}, { threshold: 0.15 });

$$(".reveal").forEach((el) => revealObserver.observe(el));

// ===== Contact form (frontend validation only) =====
const form = $("#contactForm");
const statusEl = $("#formStatus");

function setError(input, msg) {
  const field = input.closest(".field");
  field.classList.toggle("invalid", Boolean(msg));
  $(`.error[data-for="${input.id}"]`).textContent = msg || "";
}

function validate() {
  let ok = true;
  const name = $("#name"), email = $("#email"), message = $("#message");

  if (name.value.trim().length < 2) { setError(name, "Please enter your name."); ok = false; }
  else setError(name, "");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { setError(email, "Enter a valid email."); ok = false; }
  else setError(email, "");

  if (message.value.trim().length < 10) { setError(message, "Message should be at least 10 characters."); ok = false; }
  else setError(message, "");

  return ok;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  statusEl.className = "form-status";
  statusEl.textContent = "";
  if (!validate()) return;

  const data = Object.fromEntries(new FormData(form).entries());
  console.log("Form data (ready to send to Flask later):", data);

  /* LATER (Flask):
  fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then((r) => r.json())
    .then(() => { statusEl.textContent = "Message sent!"; statusEl.classList.add("ok"); form.reset(); })
    .catch(() => { statusEl.textContent = "Something went wrong."; });
  */

  // Abhi sirf demo: kuch bhi actually send nahi hota.
  statusEl.textContent = "Form validated. (Backend abhi connected nahi hai, message send nahi hua.)";
  statusEl.classList.add("ok");
  form.reset();
});
