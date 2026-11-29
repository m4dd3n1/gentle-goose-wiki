const wiki = {
  characters: {
    title: "Персонажи",
    description: "Главные и второстепенные герои вселенной.",
    pages: ["Джентл Гусь", "Второстепенные персонажи", "Антагонисты"]
  },
  world: {
    title: "Мир",
    description: "Локации, фракции и устройство вселенной.",
    pages: ["Локации", "Фракции", "Расы"]
  },
  events: {
    title: "События",
    description: "Хронология ключевых событий канала.",
    pages: ["Хронология", "Важные эпизоды", "История"]
  },
  terms: {
    title: "Термины",
    description: "Предметы, артефакты и понятия.",
    pages: ["Предметы", "Артефакты", "Понятия"]
  },
  lore: {
    title: "Канонический лор",
    description: "Биография, факты и подтверждённая история.",
    pages: ["Биография Джентл Гуся", "Ключевые факты", "Неясное"]
  }
};

function renderNavigation() {
  const nav = document.querySelector("#nav");
  if (!nav) return;

  nav.innerHTML = `
    <a href="index.html">Главная</a>
    ${Object.entries(wiki).map(([key, section]) => `
      <strong>${section.title}</strong>
      <ul>
        ${section.pages.map(page =>
          `<li><a href="article.html?page=${encodeURIComponent(page)}&section=${key}">${page}</a></li>`
        ).join("")}
      </ul>
    `).join("")}
  `;
}

function getSavedArticles() {
  try {
    return JSON.parse(localStorage.getItem("gentle-goose-wiki")) || {};
  } catch {
    return {};
  }
}

function saveArticles(articles) {
  localStorage.setItem("gentle-goose-wiki", JSON.stringify(articles));
}

function escapeHTML(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function renderMarkdown(text) {
  let safe = escapeHTML(text);

  safe = safe.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g,
    (_, page, label) =>
      `<a href="article.html?page=${encodeURIComponent(page)}">${label}</a>`
  );

  safe = safe.replace(/\[\[([^\]]+)\]\]/g,
    (_, page) =>
      `<a href="article.html?page=${encodeURIComponent(page)}">${page}</a>`
  );

  return safe
    .split("\n")
    .map(line => {
      if (line.startsWith("### ")) return `<h3>${line.slice(4)}</h3>`;
      if (line.startsWith("## ")) return `<h2>${line.slice(3)}</h2>`;
      if (line.startsWith("# ")) return `<h1>${line.slice(2)}</h1>`;
      if (line.startsWith("&gt; ")) return `<blockquote>${line.slice(2)}</blockquote>`;
      if (!line.trim()) return "";
      return `<p>${line}</p>`;
    })
    .join("");
}

function initHome() {
  const sections = document.querySelector("#sections");
  const recent = document.querySelector("#recent");
  if (!sections) return;

  sections.innerHTML = Object.entries(wiki).map(([key, section]) => `
    <a class="card" href="article.html?page=${encodeURIComponent(section.pages[0])}&section=${key}">
      <h3>${section.title}</h3>
      <p>${section.description}</p>
    </a>
  `).join("");

  const articles = getSavedArticles();
  const names = Object.keys(articles);

  recent.innerHTML = names.length
    ? names.slice(-8).reverse().map(name =>
        `<a href="article.html?page=${encodeURIComponent(name)}">${name}</a>`
      ).join("")
    : `<p class="empty">Статьи ещё не созданы. Откройте раздел или найдите статью, чтобы начать редактирование.</p>`;
}

function initArticle() {
  const titleElement = document.querySelector("#title");
  if (!titleElement) return;

  const params = new URLSearchParams(location.search);
  const sectionKey = params.get("section");
  const pageName = params.get("page") || "Страница";

  let sectionTitle = "Раздел";
  let sectionDescription = "";

  if (sectionKey && wiki[sectionKey]) {
    sectionTitle = wiki[sectionKey].title;
    sectionDescription = wiki[sectionKey].description;
  }

  const articles = getSavedArticles();
  const article = articles[pageName];

  titleElement.textContent = pageName;
  document.querySelector("#category").textContent = sectionTitle;
  document.title = `${pageName} — Джентл Гусь`;

  document.querySelector("#breadcrumbs").innerHTML =
    `<a href="index.html">Главная</a> / ${sectionTitle} / ${pageName}`;

  const articleElement = document.querySelector("#article");
  articleElement.innerHTML = article?.text
    ? renderMarkdown(article.text)
    : `
      <div class="empty">
        <h2>Заглушка статьи</h2>
        <p>${sectionDescription || "Эта статья ещё не написана."}</p>
        <p>Нажмите «Редактировать», чтобы добавить содержание.</p>
      </div>
    `;

  const editor = document.querySelector("#editor");
  const editButton = document.querySelector("#editButton");
  const cancelButton = document.querySelector("#cancelButton");
  const titleInput = document.querySelector("#titleInput");
  const textInput = document.querySelector("#textInput");

  titleInput.value = pageName;
  textInput.value = article?.text || "";

  editButton.addEventListener("click", () => {
    articleElement.hidden = true;
    editor.hidden = false;
    titleInput.focus();
  });

  cancelButton.addEventListener("click", () => {
    editor.hidden = true;
    articleElement.hidden = false;
  });

  editor.addEventListener("submit", event => {
    event.preventEventDefault();

    const updatedTitle = titleInput.value.trim();
    if (!updatedTitle) return;

    const updatedArticles = getSavedArticles();

    if (updatedTitle !== pageName) {
      delete updatedArticles[pageName];
    }

    updatedArticles[updatedTitle] = {
      text: textInput.value,
      updatedAt: new Date().toISOString()
    };

    saveArticles(updatedArticles);

    const nextParams = new URLSearchParams(location.search);
    nextParams.set("page", updatedTitle);
    location.href = `article.html?${nextParams}`;
  });
}

function initSearch() {
  const search = document.querySelector("#search");
  if (!search) return;

  search.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;

    event.preventDefault();
    const query = search.value.trim();
    if (!query) return;

    location.href = `article.html?page=${encodeURIComponent(query)}`;
  });
}

renderNavigation();
initHome();
initArticle();
initSearch();
