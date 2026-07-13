/**
 * Movie Explorer - Vanilla JavaScript Application Controller
 */

// --- Default API Config ---
const DEFAULT_API_KEY = "51de07f2";

// --- Application State ---
const state = {
    apiKey: localStorage.getItem('movie_explorer_api_key') || DEFAULT_API_KEY,
    currentQuery: '',
    currentPage: 1,
    totalPages: 1,
    recentSearches: JSON.parse(localStorage.getItem('movie_explorer_history')) || [],
    favorites: JSON.parse(localStorage.getItem('movie_explorer_favorites')) || [],
    theme: localStorage.getItem('movie_explorer_theme') || 'dark',
    debounceTimeout: null,
    currentTab: 'trending'
};

// --- DOM Cache Elements ---
const DOM = {
    body: document.body,
    themeToggleBtn: document.getElementById('themeToggle'),
    settingsBtn: document.getElementById('settingsBtn'),
    apiStatusPill: document.getElementById('apiStatusPill'),
    apiStatusDot: document.querySelector('#apiStatusPill .status-dot'),
    apiStatusText: document.querySelector('#apiStatusPill .status-text'),
    apiKeyBanner: document.getElementById('apiKeyBanner'),
    bannerConfigureBtn: document.getElementById('bannerConfigureBtn'),
    logo: document.querySelector('.logo'),

    // Navigation Tabs
    navigationTabs: document.getElementById('navigationTabs'),
    tabTrending: document.getElementById('tabTrending'),
    tabSearchResults: document.getElementById('tabSearchResults'),
    tabFavorites: document.getElementById('tabFavorites'),

    // Search elements
    searchForm: document.getElementById('searchForm'),
    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    suggestionsBox: document.getElementById('suggestionsBox'),

    // Sidebar items
    historyList: document.getElementById('historyList'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),
    favoritesShelf: document.getElementById('favoritesShelf'),
    favoritesCount: document.getElementById('favoritesCount'),

    // Results panels
    resultsMetaHeader: document.getElementById('resultsMetaHeader'),
    resultsTitleText: document.getElementById('resultsTitleText'),
    resultsCountBadge: document.getElementById('resultsCountBadge'),
    loadingState: document.getElementById('loadingState'),
    moviesGrid: document.getElementById('moviesGrid'),
    errorState: document.getElementById('errorState'),
    errorTitle: document.getElementById('errorTitle'),
    errorMessage: document.getElementById('errorMessage'),

    // Pagination elements
    paginationContainer: document.getElementById('paginationContainer'),
    prevPageBtn: document.getElementById('prevPageBtn'),
    nextPageBtn: document.getElementById('nextPageBtn'),
    pageIndicator: document.getElementById('pageIndicator'),

    // Details Modal elements
    movieDetailsModal: document.getElementById('movieDetailsModal'),
    closeDetailsModal: document.getElementById('closeDetailsModal'),
    modalLoading: document.getElementById('modalLoading'),
    modalContent: document.getElementById('modalContent'),
    modalMoviePoster: document.getElementById('modalMoviePoster'),
    modalMovieType: document.getElementById('modalMovieType'),
    modalMovieTitle: document.getElementById('modalMovieTitle'),
    modalMovieYear: document.getElementById('modalMovieYear'),
    modalMovieRated: document.getElementById('modalMovieRated'),
    modalMovieRuntime: document.getElementById('modalMovieRuntime'),
    modalRatings: document.getElementById('modalRatings'),
    modalMovieGenre: document.getElementById('modalMovieGenre'),
    modalMoviePlot: document.getElementById('modalMoviePlot'),
    modalMovieDirector: document.getElementById('modalMovieDirector'),
    modalMovieActors: document.getElementById('modalMovieActors'),
    modalMovieWriter: document.getElementById('modalMovieWriter'),
    modalMovieReleased: document.getElementById('modalMovieReleased'),
    modalMovieBoxOffice: document.getElementById('modalMovieBoxOffice'),
    modalMovieAwards: document.getElementById('modalMovieAwards'),
    modalFavToggleBtn: document.getElementById('modalFavToggleBtn'),
    modalFavBtnText: document.getElementById('modalFavBtnText'),

    // Settings Modal elements
    settingsModal: document.getElementById('settingsModal'),
    closeSettingsModal: document.getElementById('closeSettingsModal'),
    settingsForm: document.getElementById('settingsForm'),
    apiKeyInput: document.getElementById('apiKeyInput'),
    toggleKeyVisibility: document.getElementById('toggleKeyVisibility'),
    clearKeyBtn: document.getElementById('clearKeyBtn')
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initApiStatus();
    renderSearchHistory();
    renderFavorites();
    setupEventListeners();
    switchTab('trending'); // Load trending movies by default
});

// --- Theme Setup ---
function initTheme() {
    if (state.theme === 'light') {
        DOM.body.classList.remove('dark-theme');
        DOM.body.classList.add('light-theme');
    } else {
        DOM.body.classList.remove('light-theme');
        DOM.body.classList.add('dark-theme');
    }
}

function toggleTheme() {
    if (DOM.body.classList.contains('dark-theme')) {
        DOM.body.classList.remove('dark-theme');
        DOM.body.classList.add('light-theme');
        state.theme = 'light';
    } else {
        DOM.body.classList.remove('light-theme');
        DOM.body.classList.add('dark-theme');
        state.theme = 'dark';
    }
    localStorage.setItem('movie_explorer_theme', state.theme);
}

// --- API Status Check ---
function initApiStatus() {
    const customKey = localStorage.getItem('movie_explorer_api_key');
    if (customKey) {
        DOM.apiStatusDot.className = 'status-dot active';
        DOM.apiStatusText.textContent = 'API Connected (Custom)';
        DOM.apiKeyBanner.classList.add('hidden');
        DOM.apiKeyInput.value = customKey;
        DOM.apiKeyInput.placeholder = 'Enter API Key (e.g. 5a1b2c3d)';
    } else if (state.apiKey) {
        DOM.apiStatusDot.className = 'status-dot active';
        DOM.apiStatusText.textContent = 'API Connected';
        DOM.apiKeyBanner.classList.add('hidden');
        DOM.apiKeyInput.value = '';
        DOM.apiKeyInput.placeholder = 'Using Default API Key';
    } else {
        DOM.apiStatusDot.className = 'status-dot warning';
        DOM.apiStatusText.textContent = 'API Key Required';
        DOM.apiKeyBanner.classList.remove('hidden');
        DOM.apiKeyInput.value = '';
        DOM.apiKeyInput.placeholder = 'Enter API Key (e.g. 5a1b2c3d)';
    }
}

// --- Event Listeners Binding ---
function setupEventListeners() {
    // Logo Home click
    if (DOM.logo) {
        DOM.logo.addEventListener('click', () => {
            DOM.searchInput.value = '';
            DOM.clearSearchBtn.classList.add('hidden');
            DOM.suggestionsBox.classList.add('hidden');
            state.currentQuery = '';
            switchTab('trending');
        });
    }

    // Tabs navigation clicks
    if (DOM.tabTrending) {
        DOM.tabTrending.addEventListener('click', () => switchTab('trending'));
    }
    if (DOM.tabSearchResults) {
        DOM.tabSearchResults.addEventListener('click', () => switchTab('search'));
    }
    if (DOM.tabFavorites) {
        DOM.tabFavorites.addEventListener('click', () => switchTab('favorites'));
    }

    // Theme & Settings Header clicks
    DOM.themeToggleBtn.addEventListener('click', toggleTheme);
    DOM.settingsBtn.addEventListener('click', () => openModal(DOM.settingsModal));
    DOM.closeSettingsModal.addEventListener('click', () => closeModal(DOM.settingsModal));
    DOM.bannerConfigureBtn.addEventListener('click', () => openModal(DOM.settingsModal));

    // Settings actions
    DOM.settingsForm.addEventListener('submit', handleSettingsSave);
    DOM.clearKeyBtn.addEventListener('click', handleSettingsClear);
    DOM.toggleKeyVisibility.addEventListener('click', toggleApiKeyVisibility);

    // Search interactions
    DOM.searchForm.addEventListener('submit', handleSearchSubmit);
    DOM.searchInput.addEventListener('input', handleSearchInput);
    DOM.searchInput.addEventListener('focus', () => {
        if (DOM.suggestionsBox.children.length > 0) {
            DOM.suggestionsBox.classList.remove('hidden');
        }
    });
    DOM.clearSearchBtn.addEventListener('click', () => {
        DOM.searchInput.value = '';
        DOM.clearSearchBtn.classList.add('hidden');
        DOM.suggestionsBox.classList.add('hidden');
        DOM.suggestionsBox.innerHTML = '';
        DOM.searchInput.focus();
    });

    // Close suggestions on outside click
    document.addEventListener('click', (e) => {
        if (!DOM.searchForm.contains(e.target) && !DOM.suggestionsBox.contains(e.target)) {
            DOM.suggestionsBox.classList.add('hidden');
        }
    });

    // Clear history button click
    DOM.clearHistoryBtn.addEventListener('click', clearSearchHistory);

    // Pagination clicks
    DOM.prevPageBtn.addEventListener('click', () => navigatePage(-1));
    DOM.nextPageBtn.addEventListener('click', () => navigatePage(1));

    // Modals closing
    DOM.closeDetailsModal.addEventListener('click', () => closeModal(DOM.movieDetailsModal));

    // Closing modals by clicking overlay backdrop or pressing Escape key
    [DOM.movieDetailsModal, DOM.settingsModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal(modal);
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal(DOM.movieDetailsModal);
            closeModal(DOM.settingsModal);
            DOM.suggestionsBox.classList.add('hidden');
        }
    });
}

// --- API Service Layer ---
async function fetchFromOMDb(params) {
    if (!state.apiKey) {
        throw new Error('API key is not configured. Please set it in Settings.');
    }

    const queryParams = new URLSearchParams({
        apikey: state.apiKey,
        ...params
    });
    const url = `https://www.omdbapi.com/?${queryParams.toString()}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }
        const data = await response.json();
        if (data.Response === 'False') {
            throw new Error(data.Error || 'Movie not found!');
        }
        return data;
    } catch (error) {
        console.error('OMDb API Error:', error);
        throw error;
    }
}

// --- Autocomplete Search Suggestions ---
function handleSearchInput(e) {
    const value = e.target.value.trim();

    if (value.length > 0) {
        DOM.clearSearchBtn.classList.remove('hidden');
    } else {
        DOM.clearSearchBtn.classList.add('hidden');
        DOM.suggestionsBox.classList.add('hidden');
        DOM.suggestionsBox.innerHTML = '';
        return;
    }

    // Debounce suggestions fetch by 300ms
    clearTimeout(state.debounceTimeout);
    state.debounceTimeout = setTimeout(() => {
        getSuggestions(value);
    }, 300);
}

async function getSuggestions(query) {
    if (!state.apiKey || query.length < 3) {
        DOM.suggestionsBox.classList.add('hidden');
        DOM.suggestionsBox.innerHTML = '';
        return;
    }

    try {
        const data = await fetchFromOMDb({ s: query, page: 1 });
        if (data && data.Search) {
            renderSuggestions(data.Search.slice(0, 5)); // show first 5 items
        } else {
            DOM.suggestionsBox.classList.add('hidden');
        }
    } catch (err) {
        // fail silently for autocompletes, don't show popups
        DOM.suggestionsBox.classList.add('hidden');
    }
}

function renderSuggestions(items) {
    DOM.suggestionsBox.innerHTML = '';

    items.forEach(item => {
        const div = document.createElement('div');
        div.className = 'suggestion-item';

        const posterUrl = item.Poster !== 'N/A' ? item.Poster : 'https://placehold.co/120x180/6c5ce7/ffffff?text=No+Poster';

        div.innerHTML = `
            <img src="${posterUrl}" alt="${item.Title} Poster" class="suggestion-poster">
            <div class="suggestion-info">
                <span class="suggestion-title">${item.Title}</span>
                <span class="suggestion-meta">${item.Year} &bull; ${item.Type}</span>
            </div>
        `;

        div.addEventListener('click', () => {
            DOM.searchInput.value = item.Title;
            DOM.suggestionsBox.classList.add('hidden');
            DOM.suggestionsBox.innerHTML = '';
            DOM.clearSearchBtn.classList.remove('hidden');
            performSearch(item.Title);
            // Also open details right away for that recommendation!
            showMovieDetails(item.imdbID);
        });
        DOM.suggestionsBox.appendChild(div);
    });

    const tipDiv = document.createElement('div');
    tipDiv.className = 'suggestions-tip';
    tipDiv.textContent = "Press Enter to view all results";
    DOM.suggestionsBox.appendChild(tipDiv);

    DOM.suggestionsBox.classList.remove('hidden');
}

// --- Main Movie Queries ---
function handleSearchSubmit(e) {
    e.preventDefault();
    const value = DOM.searchInput.value.trim();
    if (!value) return;

    DOM.suggestionsBox.classList.add('hidden');
    DOM.suggestionsBox.innerHTML = '';
    performSearch(value);
}

function performSearch(query) {
    state.currentQuery = query;
    state.currentPage = 1;
    addSearchHistory(query);
    switchTab('search');
}

async function loadMovies() {
    if (!state.apiKey) {
        showError('API Key Missing', 'You need an OMDb API Key to perform search queries. Please click the settings button in the top right to configure your key.');
        return;
    }

    showLoading(true);

    try {
        const data = await fetchFromOMDb({ s: state.currentQuery, page: state.currentPage });

        if (data && data.Search) {
            const resultsCount = parseInt(data.totalResults) || 0;
            state.totalPages = Math.ceil(resultsCount / 10);

            renderMoviesList(data.Search);
            updatePagination(resultsCount);

            // Show stats header
            DOM.resultsMetaHeader.classList.remove('hidden');
            DOM.resultsTitleText.textContent = `Search results for "${state.currentQuery}"`;
            DOM.resultsCountBadge.textContent = `${resultsCount} found`;
            
            // Switch to search tab UI active style
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.tab === 'search');
            });
            state.currentTab = 'search';
            showLoading(false);
        } else {
            showError('No Results Found', 'No movies found.');
        }
    } catch (error) {
        showError('No Results Found', error.message || 'We couldn\'t find any movies matching that query. Please try another name.');
    }
}

function renderMoviesList(movies) {
    DOM.moviesGrid.innerHTML = '';
    DOM.errorState.classList.add('hidden');

    movies.forEach((movie, index) => {
        const card = document.createElement('div');
        card.className = 'movie-card glass-card';
        card.style.animationDelay = `${index * 0.05}s`;

        const posterUrl = movie.Poster !== 'N/A' ? movie.Poster : 'https://placehold.co/300x450/1c183a/9fa6b2?text=No+Poster+Available';
        const isFav = isFavorite(movie.imdbID);

        const hasDetails = movie.imdbRating !== undefined;
        const initialRating = hasDetails && movie.imdbRating !== 'N/A' ? `IMDb ${movie.imdbRating}` : 'IMDb ...';
        const initialGenre = hasDetails && movie.Genre && movie.Genre !== 'N/A' ? movie.Genre.split(', ').slice(0, 2).join(', ') : '...';

        card.innerHTML = `
            <div class="movie-poster-container">
                <img src="${posterUrl}" alt="${movie.Title}" class="movie-poster-img" loading="lazy">
                <button class="fav-card-btn ${isFav ? 'active' : ''}" data-id="${movie.imdbID}" aria-label="Toggle Favorite">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                </button>
            </div>
            <div class="movie-card-info">
                <div class="movie-card-header">
                    <h4 class="movie-card-title" title="${movie.Title}">${movie.Title}</h4>
                    <div class="movie-card-meta">
                        <span>${movie.Year}</span>
                        <span class="movie-card-type">${movie.Type}</span>
                    </div>
                </div>
                <div class="movie-card-genre" id="card-genre-${movie.imdbID}">
                    ${initialGenre}
                </div>
                <div class="movie-card-footer">
                    <div class="rating-badge" id="card-rate-${movie.imdbID}">
                        <svg width="12" height="12" viewBox="0 0 24 24" stroke-width="2">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                        </svg>
                        <span>${initialRating}</span>
                    </div>
                </div>
            </div>
        `;

        // If details aren't preloaded, fetch them async
        if (!hasDetails) {
            fetchAndInjectCardRating(movie.imdbID);
        }

        // Click card triggers details modal (except if clicking the heart button)
        card.addEventListener('click', (e) => {
            if (e.target.closest('.fav-card-btn')) return;
            showMovieDetails(movie.imdbID);
        });

        // Favorite button listener
        const favBtn = card.querySelector('.fav-card-btn');
        favBtn.addEventListener('click', () => {
            toggleFavoriteState(movie, favBtn);
        });

        DOM.moviesGrid.appendChild(card);
    });
}

async function fetchAndInjectCardRating(imdbID) {
    try {
        // Fetch simple object details to pull rating and genre
        const data = await fetchFromOMDb({ i: imdbID });
        const ratingElement = document.getElementById(`card-rate-${imdbID}`);
        if (ratingElement && data) {
            const score = data.imdbRating && data.imdbRating !== 'N/A' ? data.imdbRating : 'N/A';
            ratingElement.innerHTML = `
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
                <span>IMDb ${score}</span>
            `;
        }
        const genreElement = document.getElementById(`card-genre-${imdbID}`);
        if (genreElement && data) {
            const genre = data.Genre && data.Genre !== 'N/A' ? data.Genre.split(', ').slice(0, 2).join(', ') : 'N/A';
            genreElement.textContent = genre;
        }
    } catch {
        // fail silently for ratings load errors
    }
}

// --- Pagination ---
function updatePagination(totalResults) {
    if (state.totalPages <= 1) {
        DOM.paginationContainer.classList.add('hidden');
        return;
    }

    DOM.paginationContainer.classList.remove('hidden');
    DOM.pageIndicator.textContent = `Page ${state.currentPage} of ${state.totalPages}`;
    DOM.prevPageBtn.disabled = state.currentPage === 1;
    DOM.nextPageBtn.disabled = state.currentPage === state.totalPages;
}

function navigatePage(direction) {
    const targetPage = state.currentPage + direction;
    if (targetPage >= 1 && targetPage <= state.totalPages) {
        state.currentPage = targetPage;
        loadMovies();
        // scroll smoothly back to results header
        DOM.resultsMetaHeader.scrollIntoView({ behavior: 'smooth' });
    }
}

// --- Movie Details Modal Operations ---
async function showMovieDetails(imdbID) {
    openModal(DOM.movieDetailsModal);

    DOM.modalLoading.classList.remove('hidden');
    DOM.modalContent.classList.add('hidden');

    try {
        const movie = await fetchFromOMDb({ i: imdbID, plot: 'full' });
        renderMovieDetails(movie);
    } catch (err) {
        // Show error inside modal content grid
        DOM.modalLoading.classList.add('hidden');
        DOM.modalContent.classList.remove('hidden');
        DOM.modalMovieTitle.textContent = 'Error Loading Details';
        DOM.modalMoviePlot.textContent = 'Could not load movie information: ' + err.message;
    }
}

function renderMovieDetails(movie) {
    DOM.modalLoading.classList.add('hidden');
    DOM.modalContent.classList.remove('hidden');

    // Set poster
    DOM.modalMoviePoster.src = movie.Poster !== 'N/A' ? movie.Poster : 'https://placehold.co/300x450/1c183a/9fa6b2?text=No+Poster+Available';
    DOM.modalMoviePoster.alt = `${movie.Title} Poster`;

    // Meta titles
    DOM.modalMovieType.textContent = movie.Type;
    DOM.modalMovieTitle.textContent = movie.Title;
    DOM.modalMovieYear.textContent = movie.Year;
    DOM.modalMovieRated.textContent = movie.Rated !== 'N/A' ? movie.Rated : 'Not Rated';
    DOM.modalMovieRuntime.textContent = movie.Runtime;

    // Rating badges
    DOM.modalRatings.innerHTML = '';
    const ratingValues = movie.Ratings || [];

    // Include primary imdbRating if available but not in ratings list
    const hasImdb = ratingValues.some(r => r.Source.includes('Database'));
    if (!hasImdb && movie.imdbRating && movie.imdbRating !== 'N/A') {
        ratingValues.unshift({ Source: 'Internet Movie Database', Value: `${movie.imdbRating}/10` });
    }

    if (ratingValues.length > 0) {
        ratingValues.forEach(rating => {
            let label = 'Score';
            if (rating.Source.includes('Database')) label = 'IMDb';
            else if (rating.Source.includes('Tomatoes')) label = 'Rotten';
            else if (rating.Source.includes('Metacritic')) label = 'Metacritic';

            const pill = document.createElement('div');
            pill.className = 'rating-pill';
            pill.innerHTML = `
                <span class="rating-pill-source">${label}</span>
                <span class="rating-pill-val">${rating.Value}</span>
            `;
            DOM.modalRatings.appendChild(pill);
        });
    } else {
        DOM.modalRatings.innerHTML = `<span class="empty-state" style="padding: 0;">No ratings available</span>`;
    }

    // Genre elements
    DOM.modalMovieGenre.innerHTML = '';
    if (movie.Genre && movie.Genre !== 'N/A') {
        const genres = movie.Genre.split(', ');
        genres.forEach(g => {
            const tag = document.createElement('span');
            tag.className = 'genre-tag';
            tag.textContent = g;
            DOM.modalMovieGenre.appendChild(tag);
        });
    }

    // Text fields
    DOM.modalMoviePlot.textContent = movie.Plot !== 'N/A' ? movie.Plot : 'No plot details available.';
    DOM.modalMovieDirector.textContent = movie.Director !== 'N/A' ? movie.Director : '-';
    DOM.modalMovieActors.textContent = movie.Actors !== 'N/A' ? movie.Actors : '-';
    DOM.modalMovieWriter.textContent = movie.Writer !== 'N/A' ? movie.Writer : '-';
    DOM.modalMovieReleased.textContent = movie.Released !== 'N/A' ? movie.Released : '-';
    DOM.modalMovieBoxOffice.textContent = movie.BoxOffice !== 'N/A' ? movie.BoxOffice : '-';
    DOM.modalMovieAwards.textContent = movie.Awards !== 'N/A' ? movie.Awards : '-';

    // Modal favorite button update
    updateModalFavButton(movie.imdbID);

    // Rebind action click
    DOM.modalFavToggleBtn.onclick = () => {
        toggleFavoriteState(movie, null);
        updateModalFavButton(movie.imdbID);
        // Refresh underlying cards favorite highlights
        const cardBtn = DOM.moviesGrid.querySelector(`.fav-card-btn[data-id="${movie.imdbID}"]`);
        if (cardBtn) cardBtn.classList.toggle('active', isFavorite(movie.imdbID));
    };
}

function updateModalFavButton(imdbID) {
    DOM.modalFavToggleBtn.dataset.id = imdbID;
    if (isFavorite(imdbID)) {
        DOM.modalFavToggleBtn.classList.add('outline');
        DOM.modalFavToggleBtn.innerHTML = `
            <svg class="heart-icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" style="color:var(--danger)">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            <span>Remove Favorite</span>
        `;
    } else {
        DOM.modalFavToggleBtn.classList.remove('outline');
        DOM.modalFavToggleBtn.innerHTML = `
            <svg class="heart-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            <span>Add to Favorites</span>
        `;
    }
}

// --- Settings Form Modals ---
function handleSettingsSave(e) {
    e.preventDefault();
    const keyVal = DOM.apiKeyInput.value.trim();
    if (!keyVal) return;

    state.apiKey = keyVal;
    localStorage.setItem('movie_explorer_api_key', keyVal);

    initApiStatus();
    closeModal(DOM.settingsModal);

    // Run load if we had query pending, otherwise load trending
    if (state.currentQuery) {
        switchTab('search');
    } else {
        switchTab('trending');
    }
}

function handleSettingsClear() {
    localStorage.removeItem('movie_explorer_api_key');
    state.apiKey = DEFAULT_API_KEY;
    initApiStatus();
    closeModal(DOM.settingsModal);

    // Run search if we had query pending, otherwise load trending
    if (state.currentQuery) {
        switchTab('search');
    } else {
        switchTab('trending');
    }
}

function toggleApiKeyVisibility() {
    const eyeOpen = DOM.toggleKeyVisibility.querySelector('.eye-open');
    const eyeClosed = DOM.toggleKeyVisibility.querySelector('.eye-closed');

    if (DOM.apiKeyInput.type === 'password') {
        DOM.apiKeyInput.type = 'text';
        eyeOpen.classList.add('hidden');
        eyeClosed.classList.remove('hidden');
    } else {
        DOM.apiKeyInput.type = 'password';
        eyeClosed.classList.add('hidden');
        eyeOpen.classList.remove('hidden');
    }
}

// --- State Management Helpers ---
function openModal(modal) {
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // stop backscroll
}

function closeModal(modal) {
    modal.classList.add('hidden');
    document.body.style.overflow = ''; // restore backscroll
}

function showLoading(isLoading) {
    if (isLoading) {
        DOM.loadingState.classList.add('hidden'); // Hide original spinner
        DOM.errorState.classList.add('hidden');
        renderSkeletons();
        DOM.moviesGrid.classList.remove('hidden');
    } else {
        DOM.loadingState.classList.add('hidden');
    }
}

function showError(title, message) {
    DOM.loadingState.classList.add('hidden');
    DOM.moviesGrid.classList.add('hidden');
    DOM.resultsMetaHeader.classList.add('hidden');
    DOM.paginationContainer.classList.add('hidden');

    DOM.errorTitle.textContent = title;
    DOM.errorMessage.textContent = message;
    DOM.errorState.classList.remove('hidden');
}

// --- Recent Searches History Management ---
function addSearchHistory(term) {
    // Check clean terms
    term = term.trim();
    if (!term) return;

    // Remove if exists previously to move it to the front
    state.recentSearches = state.recentSearches.filter(t => t.toLowerCase() !== term.toLowerCase());

    // Unshift to list
    state.recentSearches.unshift(term);

    // Keep max 8 elements
    if (state.recentSearches.length > 8) {
        state.recentSearches.pop();
    }

    localStorage.setItem('movie_explorer_history', JSON.stringify(state.recentSearches));
    renderSearchHistory();
}

function removeSearchHistory(term) {
    state.recentSearches = state.recentSearches.filter(t => t.toLowerCase() !== term.toLowerCase());
    localStorage.setItem('movie_explorer_history', JSON.stringify(state.recentSearches));
    renderSearchHistory();
}

function clearSearchHistory() {
    state.recentSearches = [];
    localStorage.removeItem('movie_explorer_history');
    renderSearchHistory();
}

function renderSearchHistory() {
    DOM.historyList.innerHTML = '';

    if (state.recentSearches.length === 0) {
        DOM.historyList.innerHTML = `<li class="empty-state">No recent searches yet.</li>`;
        return;
    }

    state.recentSearches.forEach(term => {
        const li = document.createElement('li');
        li.className = 'history-item';

        li.innerHTML = `
            <span class="history-term" title="${term}">${term}</span>
            <button class="delete-history-btn" aria-label="Remove search history element">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        `;

        // Term click triggers search
        li.addEventListener('click', (e) => {
            if (e.target.closest('.delete-history-btn')) return;
            DOM.searchInput.value = term;
            DOM.clearSearchBtn.classList.remove('hidden');
            performSearch(term);
        });

        // Remove button click
        li.querySelector('.delete-history-btn').addEventListener('click', () => {
            removeSearchHistory(term);
        });

        DOM.historyList.appendChild(li);
    });
}

// --- Favorite Movies Management ---
function isFavorite(imdbID) {
    return state.favorites.some(movie => movie.imdbID === imdbID);
}

function toggleFavoriteState(movie, cardBtn) {
    if (isFavorite(movie.imdbID)) {
        removeFavorite(movie.imdbID);
        if (cardBtn) cardBtn.classList.remove('active');
    } else {
        addFavorite(movie);
        if (cardBtn) cardBtn.classList.add('active');
    }
}

function addFavorite(movie) {
    if (isFavorite(movie.imdbID)) return;

    // Save minimal data to avoid filling up localStorage storage limits
    const minimalMovie = {
        imdbID: movie.imdbID,
        Title: movie.Title,
        Year: movie.Year,
        Poster: movie.Poster,
        Type: movie.Type
    };

    state.favorites.push(minimalMovie);
    localStorage.setItem('movie_explorer_favorites', JSON.stringify(state.favorites));
    renderFavorites();

    // Re-render favorites grid instantly if currently active tab
    if (state.currentTab === 'favorites') {
        renderFavoritesGrid();
    }
}

function removeFavorite(imdbID) {
    state.favorites = state.favorites.filter(m => m.imdbID !== imdbID);
    localStorage.setItem('movie_explorer_favorites', JSON.stringify(state.favorites));
    renderFavorites();

    // Refresh modal favorite button if open
    if (!DOM.movieDetailsModal.classList.contains('hidden') && DOM.modalFavToggleBtn.dataset.id === imdbID) {
        updateModalFavButton(imdbID);
    }

    // Refresh card states inside results grid
    const cardBtn = DOM.moviesGrid.querySelector(`.fav-card-btn[data-id="${imdbID}"]`);
    if (cardBtn) cardBtn.classList.remove('active');

    // Re-render favorites grid instantly if currently active tab
    if (state.currentTab === 'favorites') {
        renderFavoritesGrid();
    }
}

function renderFavorites() {
    DOM.favoritesShelf.innerHTML = '';
    DOM.favoritesCount.textContent = state.favorites.length;

    if (state.favorites.length === 0) {
        DOM.favoritesShelf.innerHTML = `<p class="empty-state">No favorites added yet. Click the heart icon on any movie card to save it.</p>`;
        return;
    }

    state.favorites.forEach(movie => {
        const item = document.createElement('div');
        item.className = 'fav-item';

        const posterUrl = movie.Poster !== 'N/A' ? movie.Poster : 'https://placehold.co/80x120/1c183a/9fa6b2?text=No+Poster';

        item.innerHTML = `
            <img src="${posterUrl}" alt="${movie.Title} thumbnail" class="fav-poster">
            <div class="fav-details">
                <span class="fav-title" title="${movie.Title}">${movie.Title}</span>
                <span class="fav-meta">${movie.Year} &bull; ${movie.Type}</span>
            </div>
            <button class="fav-remove-btn" aria-label="Remove favorite">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
            </button>
        `;

        // Click favorite thumbnail opens modal
        item.addEventListener('click', (e) => {
            if (e.target.closest('.fav-remove-btn')) return;
            showMovieDetails(movie.imdbID);
        });

        // Remove button handler
        item.querySelector('.fav-remove-btn').addEventListener('click', () => {
            removeFavorite(movie.imdbID);
        });

        DOM.favoritesShelf.appendChild(item);
    });
}

// --- Curated Trending Movies (Fallback for popular) ---
const TRENDING_MOVIE_TITLES = [
    "Deadpool & Wolverine",
    "Inside Out 2",
    "Dune: Part Two",
    "Oppenheimer",
    "Barbie",
    "Spider-Man: Across the Spider-Verse",
    "Interstellar",
    "The Dark Knight",
    "Inception",
    "Gladiator",
    "The Matrix",
    "Avatar: The Way of Water",
    "Avengers: Endgame",
    "Joker",
    "Guardians of the Galaxy Vol. 3",
    "Everything Everywhere All at Once",
    "Top Gun: Maverick",
    "The Shawshank Redemption",
    "Pulp Fiction",
    "Spider-Man: No Way Home"
];

function switchTab(tabName) {
    state.currentTab = tabName;

    // Update tab UI active states
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    if (tabName === 'trending') {
        loadTrendingMovies();
    } else if (tabName === 'search') {
        if (state.currentQuery) {
            loadMovies();
        } else {
            DOM.moviesGrid.innerHTML = `
                <div class="welcome-card glass-card">
                    <div class="welcome-icon">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polygon points="10 8 16 12 10 16 10 8"></polygon>
                        </svg>
                    </div>
                    <h3>Ready to Search</h3>
                    <p>Enter a movie or series title in the search box above to get started.</p>
                </div>
            `;
            DOM.resultsMetaHeader.classList.add('hidden');
            DOM.paginationContainer.classList.add('hidden');
        }
    } else if (tabName === 'favorites') {
        renderFavoritesGrid();
    }
}

function renderFavoritesGrid() {
    DOM.resultsMetaHeader.classList.remove('hidden');
    DOM.resultsTitleText.textContent = '❤️ My Favourites';
    DOM.resultsCountBadge.textContent = `${state.favorites.length} saved`;
    DOM.paginationContainer.classList.add('hidden');
    DOM.errorState.classList.add('hidden');
    DOM.loadingState.classList.add('hidden');

    if (state.favorites.length === 0) {
        DOM.moviesGrid.innerHTML = `
            <div class="welcome-card glass-card">
                <div class="welcome-icon" style="color: var(--danger); background: var(--danger-glow);">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                </div>
                <h3>No Favourites Yet</h3>
                <p>Click the heart icon on any movie card to save it here.</p>
            </div>
        `;
        return;
    }

    renderMoviesList(state.favorites);
}

function renderSkeletons() {
    DOM.moviesGrid.innerHTML = '';
    for (let i = 0; i < 8; i++) {
        const card = document.createElement('div');
        card.className = 'skeleton-card';
        card.innerHTML = `
            <div class="skeleton-poster skeleton-pulse"></div>
            <div class="skeleton-info">
                <div class="skeleton-title skeleton-pulse"></div>
                <div class="skeleton-meta">
                    <div class="skeleton-text skeleton-pulse"></div>
                    <div class="skeleton-text skeleton-pulse"></div>
                </div>
                <div class="skeleton-meta" style="margin-top: 10px; border-top: 1px solid var(--glass-border); padding-top: 8px;">
                    <div class="skeleton-btn skeleton-pulse"></div>
                </div>
            </div>
        `;
        DOM.moviesGrid.appendChild(card);
    }
}

async function loadTrendingMovies() {
    if (!state.apiKey) {
        showError('API Key Missing', 'You need an OMDb API Key to perform search queries. Please click the settings button in the top right to configure your key.');
        return;
    }

    showLoading(true);
    DOM.resultsMetaHeader.classList.add('hidden');
    DOM.paginationContainer.classList.add('hidden');

    try {
        const promises = TRENDING_MOVIE_TITLES.map(async (title) => {
            try {
                return await fetchFromOMDb({ t: title });
            } catch (err) {
                console.error(`Failed to fetch trending movie "${title}":`, err);
                return null;
            }
        });

        const results = await Promise.all(promises);
        const movies = results.filter(movie => movie !== null);

        if (movies.length > 0) {
            renderMoviesList(movies);

            // Show stats header
            DOM.resultsMetaHeader.classList.remove('hidden');
            DOM.resultsTitleText.textContent = '🔥 Trending Movies Today';
            DOM.resultsCountBadge.textContent = `${movies.length} featured`;
            showLoading(false);
        } else {
            showError('Trending Movies Today', 'Failed to load trending movies.');
        }
    } catch (error) {
        showError('Trending Movies Today', error.message || 'Failed to load trending movies.');
    }
}
