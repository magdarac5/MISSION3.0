
const DATA = window.BADGE_DATA;
const STORAGE_KEY = "kuba-3-full-discovered-v1";
let discovered = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));

const bootScreen = document.getElementById("bootScreen");
const bootProcess = document.getElementById("bootProcess");
const bootFill = document.getElementById("bootFill");
const bootStatus = document.getElementById("bootStatus");
const releaseCard = document.getElementById("releaseCard");
const continueButton = document.getElementById("continueButton");

const introScreen = document.getElementById("introScreen");
const introCopy = document.getElementById("introCopy");
const openArchiveButton = document.getElementById("openArchiveButton");

const archiveScreen = document.getElementById("archiveScreen");
const categoriesRoot = document.getElementById("categories");
const globalCount = document.getElementById("globalCount");
const counter = document.querySelector(".counter");
const modal = document.getElementById("helpModal");
const modalClose = document.getElementById("modalClose");
const infoButton = document.getElementById("infoButton");

/* BOOT */
const bootMessages = [
  "Resolving dependencies…",
  "Running test suite…",
  "Building release…",
  "Signing release…",
  "All checks passed.",
  "Release ready."
];

let bootIndex = 0;

function nextBootMessage(){
  if(bootIndex >= bootMessages.length){
    bootFill.style.width = "100%";

    setTimeout(() => {
      bootProcess.style.opacity = "0";

      setTimeout(() => {
        bootProcess.style.display = "none";
        releaseCard.style.display = "block";

        requestAnimationFrame(() => {
          releaseCard.classList.add("show");
          setTimeout(() => continueButton.classList.add("show"), 1000);
        });
      }, 700);
    }, 1300);

    return;
  }

  bootStatus.style.opacity = "0";

  setTimeout(() => {
    bootStatus.textContent = bootMessages[bootIndex];
    bootStatus.style.opacity = "1";
    bootFill.style.width = ((bootIndex + 1) / bootMessages.length * 100) + "%";
    bootIndex += 1;
    setTimeout(nextBootMessage, 1250);
  }, 180);
}

setTimeout(nextBootMessage, 1100);

/* PRZEJŚCIA */
function switchScreen(from, to){
  from.classList.add("is-leaving");

  setTimeout(() => {
    from.classList.remove("is-active","is-leaving");
    to.classList.add("is-active");
  }, 650);
}

const introText =
`Za każdą odznaką kryje się historia.

Niektóre przypomną Ci chwile, które już zdążyłeś zapomnieć.

Inne pokażą, jak wiele udało Ci się osiągnąć przez ostatnie 30 lat.

Resztę odkryjesz sam.`;

function typeIntro(text, speed=42){
  introCopy.textContent = "";
  let index = 0;

  function typeNext(){
    if(index < text.length){
      const character = text[index];
      introCopy.textContent += character;
      index += 1;
      setTimeout(typeNext, character === "\n" ? speed * 4 : speed);
      return;
    }

    setTimeout(() => openArchiveButton.classList.add("show"), 1200);
  }

  typeNext();
}

continueButton.addEventListener("click", () => {
  switchScreen(bootScreen, introScreen);
  setTimeout(() => typeIntro(introText), 1850);
});

openArchiveButton.addEventListener("click", () => {
  switchScreen(introScreen, archiveScreen);

  setTimeout(() => {
    document.body.style.overflow = "auto";
    openModal();
  }, 720);
});

/* MODAL */
function closeModal(){
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden","true");
}
function openModal(){
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden","false");
}

modalClose.addEventListener("click", closeModal);
infoButton.addEventListener("click", openModal);
modal.addEventListener("click", event => {
  if(event.target === modal) closeModal();
});
document.addEventListener("keydown", event => {
  if(event.key === "Escape") closeModal();
});

/* ARCHIWUM */
function updateCounts(){
  globalCount.textContent = `${discovered.size} / 30`;
  counter.classList.remove("bump");
  void counter.offsetWidth;
  counter.classList.add("bump");

  document.querySelectorAll(".category").forEach((section,categoryIndex)=>{
    const count = DATA[categoryIndex].items.filter(
      (_,badgeIndex) => discovered.has(`${categoryIndex}-${badgeIndex}`)
    ).length;

    section.querySelector(".category-count span").textContent = count;
  });
}

function render(){
  categoriesRoot.innerHTML = "";

  DATA.forEach((category,categoryIndex)=>{
    const section = document.createElement("section");
    section.className = "category";
    section.style.setProperty("--cat",category.color);

    const categoryCount = category.items.filter(
      (_,badgeIndex) => discovered.has(`${categoryIndex}-${badgeIndex}`)
    ).length;

    section.innerHTML = `
      <div class="category-head">
        <div class="category-title">${category.category}</div>
        <div class="category-count"><span>${categoryCount}</span> / 5</div>
      </div>
      <div class="badges"></div>
    `;

    const grid = section.querySelector(".badges");

    category.items.forEach((item,badgeIndex)=>{
      const id = `${categoryIndex}-${badgeIndex}`;
      const revealed = discovered.has(id);

      const wrap = document.createElement("div");
      wrap.className = "badge-wrap";

      const badge = document.createElement("article");
      badge.className = `badge ${revealed ? "revealed" : ""}`;
      badge.setAttribute("tabindex","0");
      badge.setAttribute("role","button");
      badge.setAttribute("aria-label", revealed ? item.title : "Nieodkryta odznaka");

      badge.innerHTML = `
        <div class="face front">
          <div class="question">?</div>
          <img class="art" src="${item.image}" alt="">
          <div class="name">${revealed ? item.title : ""}</div>
        </div>
        <div class="face back">
          <p class="lead">${item.lead}</p>
          <p class="text">${item.text}</p>
        </div>
      `;

      function activate(){
        if(!discovered.has(id)){
          discovered.add(id);
          localStorage.setItem(STORAGE_KEY,JSON.stringify([...discovered]));
          badge.classList.add("revealed");
          badge.querySelector(".name").textContent = item.title;
          badge.setAttribute("aria-label",item.title);
          updateCounts();
          return;
        }

        badge.classList.toggle("flipped");
      }

      badge.addEventListener("click",activate);
      badge.addEventListener("keydown",event=>{
        if(event.key === "Enter" || event.key === " "){
          event.preventDefault();
          activate();
        }
      });

      wrap.appendChild(badge);
      grid.appendChild(wrap);
    });

    categoriesRoot.appendChild(section);
  });

  updateCounts();
}

document.body.style.overflow = "hidden";
render();
