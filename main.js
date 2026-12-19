const topBar = document.querySelector(".top");

function onScroll() {
  topBar.classList.toggle("is-stuck", window.scrollY > 8);
}

onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const toggle = document.querySelector(".nav__toggle");
const drawer = document.querySelector(".drawer");

function closeDrawer() {
  setDrawer(false);
}

function setDrawer(open) {
  drawer.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.textContent = open ? "Close" : "Menu";
  document.body.classList.toggle("nav-open", open);
}

toggle.addEventListener("click", () => {
  setDrawer(toggle.getAttribute("aria-expanded") !== "true");
});

drawer.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeDrawer);
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    closeDrawer();
    toggle.focus();
  }
});

document.querySelectorAll(".faq__item button").forEach((button) => {
  button.addEventListener("click", () => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const open = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!open));
    panel.hidden = open;
  });
});

const form = document.querySelector(".quote__form");
const success = document.querySelector(".form-success");
const emailAddress = "hello@example.com";

function fieldError(input, message) {
  const field = input.closest(".field");
  let error = field.querySelector(".field__error");
  if (!message) {
    input.removeAttribute("aria-invalid");
    if (error) error.remove();
    return;
  }
  input.setAttribute("aria-invalid", "true");
  if (!error) {
    error = document.createElement("p");
    error.className = "field__error";
    field.appendChild(error);
  }
  error.textContent = message;
}

function validate(input) {
  const value = input.value.trim();
  if (input.name === "hp_field") return true;
  if (input.required && !value) {
    fieldError(input, "This one is required.");
    return false;
  }
  if (input.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    fieldError(input, "That email doesn't look complete.");
    return false;
  }
  if (input.name === "phone" && value && value.replace(/\D/g, "").length < 7) {
    fieldError(input, "Add a phone number we can reach you on.");
    return false;
  }
  fieldError(input, "");
  return true;
}

form.querySelectorAll("input, select, textarea").forEach((input) => {
  input.addEventListener("blur", () => {
    if (input.value.trim()) validate(input);
  });
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") validate(input);
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const honeypot = form.elements.hp_field;
  if (honeypot && honeypot.value.trim()) return;

  const fields = [...form.querySelectorAll("input, select, textarea")].filter(
    (input) => input.name !== "hp_field"
  );
  const ok = fields.map((input) => validate(input)).every(Boolean);
  if (!ok) {
    const first = fields.find((input) => input.getAttribute("aria-invalid") === "true");
    if (first) first.focus();
    return;
  }

  const data = new FormData(form);
  const subject = `Quote request from ${data.get("company").trim()}`;
  const body = [
    `Name: ${data.get("name").trim()}`,
    `Company: ${data.get("company").trim()}`,
    `Email: ${data.get("email").trim()}`,
    `Phone: ${data.get("phone").trim()}`,
    `Property type: ${data.get("property")}`,
    `Buildings: ${data.get("buildings") || "Not specified"}`,
    "",
    data.get("details").trim(),
  ].join("\n");

  const link = document.createElement("a");
  link.href = `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  link.hidden = true;
  document.body.appendChild(link);
  link.click();
  link.remove();

  form.hidden = true;
  success.hidden = false;
  success.focus();
});

document.querySelector(".form-success button").addEventListener("click", () => {
  success.hidden = true;
  form.hidden = false;
  form.reset();
  form.querySelector("input, select, textarea").focus();
});
