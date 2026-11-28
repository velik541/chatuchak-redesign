const booking = 'https://tabitisrael.co.il/%D7%94%D7%96%D7%9E%D7%A0%D7%AA-%D7%9E%D7%A7%D7%95%D7%9D/create-reservation?locale=he-IL&orgId=658acbb610fe3c0628817ad9&step=search&type=future_reservation';
document.querySelectorAll(".book").forEach(link => { link.href = booking; });

const params = new URLSearchParams(location.search);
const languageButton = document.querySelector("#lang");
const menu = document.querySelector("#menu");
const tabs = [...menu.querySelectorAll('[role="tab"]')];
let language = params.get("lang") === "en" ? "en" : "he";

function renderLanguage() {
  document.documentElement.lang = language;
  const rtl = language === "he";
  for (const element of document.querySelectorAll("[data-he]")) {
    element.textContent = element.dataset[language];
    if (!menu.contains(element)) element.dir = rtl ? "rtl" : "ltr";
  }
  menu.dir = rtl ? "rtl" : "ltr";
  document.querySelector("#visit").dir = menu.dir;
  for (const element of document.querySelectorAll("[data-label-he]")) {
    element.setAttribute("aria-label", rtl ? element.dataset.labelHe : element.dataset.labelEn);
  }
  for (const image of document.querySelectorAll("[data-alt-he]")) {
    image.alt = rtl ? image.dataset.altHe : image.dataset.altEn;
  }
  languageButton.textContent = rtl ? "EN" : "HE";
  languageButton.setAttribute("aria-label", rtl ? "English" : "עברית");
}

function selectMenu(active) {
  for (const tab of tabs) {
    const selected = tab === active;
    tab.setAttribute("aria-selected", selected);
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
  }
}

for (const tab of tabs) {
  tab.addEventListener("click", () => selectMenu(tab));
  tab.addEventListener("keydown", event => {
    const i = tabs.indexOf(tab);
    const direction = language === "he" ? -1 : 1;
    const target = {ArrowLeft: i - direction, ArrowRight: i + direction, Home: 0, End: tabs.length - 1}[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = tabs[(target + tabs.length) % tabs.length];
    selectMenu(next);
    next.focus();
  });
}
languageButton.addEventListener("click", () => {
  language = language === "he" ? "en" : "he";
  renderLanguage();
});

selectMenu(tabs.find(tab => tab.dataset.menu === params.get("menu")) || tabs[0]);
renderLanguage();
