# Movie Explorer

A modern, fast, and feature-rich client-side web application to explore movies and TV shows, track ratings, view comprehensive cast information, search dynamically with auto-suggestions, and store your customized favorites list locally. 

Built using a **Premium Glassmorphism Design System** with native HTML5, CSS3, and Vanilla JavaScript (no frameworks).

---

## 🌟 Features

- **Dynamic Search & Autocomplete**: Real-time debounced movie suggestion dropdowns as you type.
- **Rich Media Card Grids**: Clean visual layouts showcasing high-quality posters, release years, categories, and IMDb scores.
- **Comprehensive Details Pop-up Modal**: View deep plot synopses, director credits, leading actors, box office tallies, and multi-source ratings (IMDb, Rotten Tomatoes, Metacritic).
- **Persistent Local Favorites Drawer**: Pin your top movies and browse them offline in a custom favorites shelf.
- **Recent Search History**: Save and quickly access recent searches with one-click reload capabilities.
- **Glassmorphic UI**: High-fidelity translucent background blurs, drop-shadow depths, custom neon violet themes, and glowing feedback accents.
- **Polished Dark & Light Themes**: Dynamic color themes with automatic state saving to `localStorage`.
- **Responsive Layout**: Designed with a mobile-first philosophy, utilizing CSS Grid and Flexbox for fluid layouts.
- **Built-in API Key Manager**: Interface setting overlays to easily input, save, or clear your personal OMDb API Key securely.

---

## 🛠️ Technologies Used

- **HTML5**: Semantic tags, input types, and structured elements.
- **CSS3 (Vanilla)**: CSS Grid, Flexbox, custom property design system, backdrop-filters, and keyframe animations.
- **Vanilla JavaScript (ES6+)**: Custom event handling, async/await Fetch API integrations, local state persistence, debouncing algorithms, and clean class/style manipulations.
- **OMDb API**: External REST API database engine.

---

## 🚀 Installation & Local Run

To run the application locally on your computer:

1. **Clone the repository or download the source code:**
   ```bash
   git clone https://github.com/YOUR_GITHUB_USERNAME/movie-explorer.git
   cd movie-explorer
   ```

2. **Open the project in a web browser:**
   - Double-click on `index.html` to open it directly.
   - Alternatively, serve it using local developmental tools (e.g., Live Server in VS Code, or python server):
     ```bash
     python -m http.server 8000
     ```
     Then open `http://localhost:8000` in your browser.

3. **Configure your OMDb API Key (Optional):**
   - The application is pre-configured with a default API key, allowing it to work immediately out-of-the-box.
   - If you want to use your own key, visit [OMDb API Key Sign Up](http://www.omdbapi.com/apikey.aspx) and sign up for a free key.
   - Click the gear (⚙️) icon in the header, paste your key, and click **Save Key**. You can clear it at any time to return to the default key.

---

## ⚙️ OMDb API Setup Details

The application makes use of the Open Movie Database (OMDb) API:
- **Search Query Endpoint**: `https://www.omdbapi.com/?apikey=YOUR_KEY&s=QUERY_TERM&page=PAGE_NUM`
- **Specific Movie Details Endpoint**: `https://www.omdbapi.com/?apikey=YOUR_KEY&i=IMDB_ID&plot=full`

---

## ⚡ Git Commands Reference

Here are standard Git commands to publish and manage changes to your repository:

- **Initialize Local Repo**:
  ```bash
  git init
  ```
- **Add Files**:
  ```bash
  git add .
  ```
- **Commit Changes**:
  ```bash
  git commit -m "feat: initial commit for glassmorphic movie explorer application"
  ```
- **Push to Remote Server**:
  ```bash
  git remote add origin https://github.com/YOUR_GITHUB_USERNAME/movie-explorer.git
  git branch -M main
  git push -u origin main
  ```

---

## ☁️ Vercel Deployment Instructions

Follow these instructions to deploy the Movie Explorer client web application to Vercel for free:

### Option 1: Deploying via Vercel CLI (Command Line)
1. Install the Vercel CLI globally:
   ```bash
   npm install -g vercel
   ```
2. Log in to your Vercel account:
   ```bash
   vercel login
   ```
3. Run the deployment command from the project root (`movie-explorer/`):
   ```bash
   vercel
   ```
4. Follow the command prompts (default settings will work as it is a static site).
5. Deploy to production:
   ```bash
   vercel --prod
   ```

### Option 2: Deploying via Vercel Web Dashboard (GitHub Integration)
1. Push your code repository to GitHub (see Git Commands above).
2. Go to the [Vercel Dashboard](https://vercel.com/dashboard) and click **Add New** -> **Project**.
3. Import your `movie-explorer` GitHub repository.
4. Keep the default Build and Output Settings (since there is no build step or framework, Vercel automatically deploys it as a static website).
5. Click **Deploy**. Vercel will provide you with a production-ready live URL.

---

## 🎨 Screenshots & Live Demo Placeholders

- **Live Demo Link**: [https://movie-explorer-demo.vercel.app](https://github.com/placeholder)
- **GitHub Repository**: [https://github.com/YOUR_GITHUB_USERNAME/movie-explorer](https://github.com/placeholder)

*Screenshot Placeholder:*
![Movie Explorer App Interface](https://placehold.co/1200x800/0b071d/ffffff?text=Movie+Explorer+Dashboard+Screenshot)
