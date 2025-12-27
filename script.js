const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const results = document.getElementById("results");
const favoritesList = document.getElementById("favorites-list");

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

renderFavorites();

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const word = input.value.trim();

  if (!word) {
    showError("Please enter a word.");
    return;
  }

  fetchWord(word);
});

function fetchWord(word) {
  results.innerHTML = "Loading...";

  fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
    .then((res) => {
      if (!res.ok) throw new Error();
      return res.json();
    })
    .then((data) => displayWord(data))
    .catch(() => showError("Word not found."));
}

function displayWord(data) {
  const entry = data[0];
  const meaning = entry.meanings[0];
  const definition = meaning.definitions[0];

  const audio =
    entry.phonetics.find((p) => p.audio)?.audio || null;

  results.innerHTML = `
    <div class="word">${entry.word}</div>
    <div class="part-of-speech">${meaning.partOfSpeech}</div>
    <div class="definition">
      <strong>Definition:</strong> ${definition.definition}
    </div>
    <div class="synonyms">
      <strong>Synonyms:</strong>
      ${
        definition.synonyms.length
          ? definition.synonyms.join(", ")
          : "None available"
      }
    </div>
    ${
      audio
        ? `<audio controls src="${audio}"></audio>`
        : "<p>No pronunciation audio.</p>"
    }
    <button onclick="saveFavorite('${entry.word}')">
      ⭐ Save to Favorites
    </button>
  `;
}

function saveFavorite(word) {
  if (!favorites.includes(word)) {
    favorites.push(word);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    renderFavorites();
  }
}

function renderFavorites() {
  favoritesList.innerHTML = "";
  favorites.forEach((word) => {
    const li = document.createElement("li");
    li.textContent = word;
    favoritesList.appendChild(li);
  });
}

function showError(message) {
  results.innerHTML = `<p class="error">${message}</p>`;
}
