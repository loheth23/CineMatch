
// ====================================
// CINEMATCH - FRONTEND JAVASCRIPT
// ====================================

const movieGrid = document.getElementById("movieGrid");
const searchInput = document.getElementById("searchInput");
const movieCount = document.getElementById("movieCount");

const recommendationSection =
    document.getElementById("recommendationSection");

const recommendationGrid =
    document.getElementById("recommendationGrid");

const selectedMovieText =
    document.getElementById("selectedMovie");

const recommendationCount =
    document.getElementById("recommendationCount");

const INITIAL_MOVIES = 10;
const MAX_SEARCH_RESULTS = 10;

const PLACEHOLDER_POSTER =
    "https://placehold.co/300x450/20202b/ffffff?text=No+Poster";

let allMovies = [];
const posterCache = new Map();

// ====================================
// LAZY-LOAD POSTERS
// ====================================

async function loadPoster(poster, movie) {
    const movieId = movie.id;

    if (movieId === undefined || movieId === null) {
        poster.src = movie.poster_url || PLACEHOLDER_POSTER;
        return;
    }

    if (posterCache.has(movieId)) {
        poster.src = posterCache.get(movieId);
        return;
    }

    try {
        const response = await fetch(
            `/api/poster/${encodeURIComponent(movieId)}`
        );

        if (!response.ok) {
            throw new Error("Could not retrieve poster");
        }

        const data = await response.json();

        const posterUrl =
            data.poster_url || movie.poster_url || PLACEHOLDER_POSTER;

        posterCache.set(movieId, posterUrl);
        poster.src = posterUrl;

    } catch (error) {
        console.warn(`Poster unavailable for ${movie.title}:`, error);

        const fallbackUrl = movie.poster_url || PLACEHOLDER_POSTER;

        posterCache.set(movieId, fallbackUrl);
        poster.src = fallbackUrl;
    }
}

const posterObserver = ("IntersectionObserver" in window)
    ? new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            const poster = entry.target;
            const movie = poster._movieData;

            if (movie) {
                loadPoster(poster, movie);
            }

            observer.unobserve(poster);
        });
    }, {
        rootMargin: "250px"
    })
    : null;

function observePoster(poster, movie) {
    poster._movieData = movie;

    if (posterObserver) {
        posterObserver.observe(poster);
    } else {
        loadPoster(poster, movie);
    }
}

// ====================================
// LOAD MOVIES
// ====================================

async function loadMovies() {
    try {
        movieCount.textContent = "Loading movies...";

        const response = await fetch("/api/movies");

        if (!response.ok) {
            throw new Error("Failed to load movies");
        }

        allMovies = await response.json();

        displayMovies(allMovies.slice(0, INITIAL_MOVIES));

        movieCount.textContent =
            `Showing ${Math.min(INITIAL_MOVIES, allMovies.length)} of ${allMovies.length} movies`;

    } catch (error) {
        console.error(error);

        movieGrid.innerHTML =
            '<p class="empty-message">Unable to load movies. Please check your server.</p>';

        movieCount.textContent = "Error loading movies";
    }
}

// ====================================
// CREATE MOVIE CARD
// ====================================

function createMovieCard(movie) {
    const card = document.createElement("article");
    card.className = "movie-card";

    const posterContainer = document.createElement("div");
    posterContainer.className = "poster-container";

    const poster = document.createElement("img");

    poster.src = PLACEHOLDER_POSTER;
    poster.alt = `${movie.title || "Movie"} poster`;
    poster.loading = "lazy";
    poster.decoding = "async";

    poster.onerror = function () {
        poster.onerror = null;
        poster.src = PLACEHOLDER_POSTER;
    };

    posterContainer.appendChild(poster);

    observePoster(poster, movie);

    const info = document.createElement("div");
    info.className = "movie-info";

    const title = document.createElement("h3");
    title.textContent = movie.title || "Unknown Movie";

    const meta = document.createElement("div");
    meta.className = "movie-meta";

    const year = document.createElement("span");
    year.textContent = movie.year || "Unknown year";

    const rating = document.createElement("span");
    rating.className = "movie-rating";
    rating.textContent = `★ ${movie.rating ?? "N/A"}`;

    meta.appendChild(year);
    meta.appendChild(rating);

    const button = document.createElement("button");
    button.className = "recommend-button";
    button.type = "button";
    button.textContent = "✦ Recommend Similar";

    button.addEventListener("click", function () {
        getRecommendations(movie, button);
    });

    info.appendChild(title);
    info.appendChild(meta);
    info.appendChild(button);

    card.appendChild(posterContainer);
    card.appendChild(info);

    return card;
}

// ====================================
// DISPLAY MOVIES
// ====================================

function displayMovies(movies) {
    movieGrid.innerHTML = "";

    if (!movies || movies.length === 0) {
        movieGrid.innerHTML =
            '<p class="empty-message">No movies found. Try another title.</p>';
        return;
    }

    movies.forEach(movie => {
        movieGrid.appendChild(createMovieCard(movie));
    });
}

// ====================================
// SEARCH ALL MOVIES
// ====================================

function searchMovies() {
    const query = searchInput.value.toLowerCase().trim();

    if (!query) {
        const initialMovies = allMovies.slice(0, INITIAL_MOVIES);

        displayMovies(initialMovies);

        movieCount.textContent =
            `Showing ${initialMovies.length} of ${allMovies.length} movies`;

        return;
    }

    const results = allMovies.filter(movie =>
        (movie.title || "").toLowerCase().includes(query)
    );

    const visibleResults = results.slice(0, MAX_SEARCH_RESULTS);

    displayMovies(visibleResults);

    movieCount.textContent =
        `Showing ${visibleResults.length} of ${results.length} matching movies`;
}

// ====================================
// GET RECOMMENDATIONS
// ====================================

async function getRecommendations(movie, button) {
    recommendationSection.style.display = "block";

    selectedMovieText.textContent =
        `Because you selected "${movie.title}"`;

    recommendationCount.textContent = "Finding similar movies...";

    recommendationGrid.innerHTML =
        '<p class="empty-message">Finding movies you might enjoy...</p>';

    button.disabled = true;
    button.textContent = "Finding...";

    recommendationSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    try {
        const response = await fetch(
            `/api/recommend/${encodeURIComponent(movie.id)}`
        );

        if (!response.ok) {
            throw new Error("Recommendation request failed");
        }

        const recommendations = await response.json();

        recommendationGrid.innerHTML = "";

        if (!recommendations || recommendations.length === 0) {
            recommendationGrid.innerHTML =
                '<p class="empty-message">No similar movies found.</p>';

            recommendationCount.textContent = "No results";
            return;
        }

        recommendations.forEach(recommendedMovie => {
            recommendationGrid.appendChild(
                createMovieCard(recommendedMovie)
            );
        });

        recommendationCount.textContent =
            `${recommendations.length} recommendations found`;

    } catch (error) {
        console.error(error);

        recommendationGrid.innerHTML =
            '<p class="empty-message">Something went wrong. Please try again.</p>';

        recommendationCount.textContent = "Recommendation error";

    } finally {
        button.disabled = false;
        button.textContent = "✦ Recommend Similar";
    }
}

// ====================================
// SEARCH EVENT
// ====================================

searchInput.addEventListener("input", searchMovies);

// ====================================
// START WEBSITE
// ====================================

loadMovies();
