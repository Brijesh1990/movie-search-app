
import { useEffect, useState } from "react";
import {
  Search,
  Film,
  Heart,
  Star,
  X,
  Calendar,
  Clock,
  Clapperboard,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Info,
} from "lucide-react";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const API_URL = "https://www.omdbapi.com/";

async function fetchMovieAPI(params) {
  if (!API_KEY?.trim()) {
    throw new Error("API key missing. Check your .env file.");
  }

  const url = new URL(API_URL);
  url.searchParams.set("apikey", API_KEY.trim());

  Object.entries(params).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  });

  let response;

  try {
    response = await fetch(url);
  } catch {
    throw new Error("Network connection failed. Check your internet.");
  }

  if (!response.ok) {
    throw new Error(`API error: HTTP ${response.status}`);
  }

  const data = await response.json();

  if (data.Response === "False") {
    throw new Error(data.Error || "Movie not found.");
  }

  return data;
}

export default function App() {
  const [search, setSearch] = useState("Avengers");
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);

  const [type, setType] = useState("");
  const [year, setYear] = useState("");
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("movieFavorites")) || [];
    } catch {
      return [];
    }
  });

  const [showFavorites, setShowFavorites] = useState(false);
  const [loading, setLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");

  const totalPages = Math.ceil(totalResults / 10);

  useEffect(() => {
    localStorage.setItem("movieFavorites", JSON.stringify(favorites));
  }, [favorites]);

  async function searchMovies(
    query = search,
    currentPage = 1,
    selectedType = type,
    selectedYear = year
  ) {
    if (!query.trim()) {
      setError("Please enter a movie name.");
      return;
    }

    setLoading(true);
    setError("");
    setShowFavorites(false);

    try {
      const data = await fetchMovieAPI({
        s: query.trim(),
        page: currentPage,
        type: selectedType,
        y: selectedYear,
      });

      setMovies(data.Search || []);
      setTotalResults(Number(data.totalResults) || 0);
      setPage(currentPage);
    } catch (err) {
      setMovies([]);
      setTotalResults(0);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function getMovieDetails(imdbID) {
    setDetailsLoading(true);
    setSelectedMovie(null);

    try {
      const data = await fetchMovieAPI({
        i: imdbID,
        plot: "full",
      });

      setSelectedMovie(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setDetailsLoading(false);
    }
  }

  function toggleFavorite(movie) {
    setFavorites((previous) => {
      const exists = previous.some(
        (item) => item.imdbID === movie.imdbID
      );

      return exists
        ? previous.filter((item) => item.imdbID !== movie.imdbID)
        : [...previous, movie];
    });
  }

  function isFavorite(id) {
    return favorites.some((movie) => movie.imdbID === id);
  }

  function handleSearch(e) {
    e.preventDefault();
    searchMovies(search, 1, type, year);
  }

  function changePage(nextPage) {
    if (nextPage >= 1 && nextPage <= totalPages) {
      searchMovies(search, nextPage, type, year);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function showFavoriteMovies() {
    setShowFavorites(true);
    setMovies([]);
    setError("");
    setTotalResults(0);
  }

  return (
    <div className="min-h-screen bg-[#09090f] text-white">

      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#101019]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-600 p-2.5">
              <Film size={25} />
            </div>

            <div>
              <h1 className="text-xl font-black tracking-wide">
                MOVIE<span className="text-red-500">HUB</span>
              </h1>
              <p className="text-xs text-gray-400">
                Discover your next movie
              </p>
            </div>
          </div>

          <button
            onClick={showFavoriteMovies}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold transition hover:bg-red-600"
          >
            <Heart size={17} className="text-red-400" />
            <span className="hidden sm:inline">Favorites</span>
            <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs">
              {favorites.length}
            </span>
          </button>

        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">

        {/* HERO */}
        <section className="mb-10 rounded-3xl border border-white/10 bg-gradient-to-br from-red-950 via-[#191323] to-[#11111b] px-5 py-12 text-center sm:px-10 sm:py-16">

          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-red-400">
            <Clapperboard size={15} />
            Your movie destination
          </span>

          <h2 className="mx-auto max-w-3xl text-4xl font-black leading-tight sm:text-6xl">
            Find Movies.
            <span className="block text-red-500">
              Explore Stories.
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm text-gray-400 sm:text-base">
            Search thousands of movies, explore details and
            save your favorite films.
          </p>

          {/* SEARCH */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl bg-white p-2 sm:flex-row"
          >
            <div className="flex flex-1 items-center gap-3 px-3">
              <Search className="shrink-0 text-gray-500" size={22} />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search movies, series..."
                className="w-full bg-transparent py-3 text-gray-900 outline-none placeholder:text-gray-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-red-600 px-8 py-3 font-bold transition hover:bg-red-700 disabled:opacity-60"
            >
              {loading ? "Searching..." : "Search Movies"}
            </button>
          </form>

        </section>

        {/* FILTERS */}
        <section className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">

          <div className="flex flex-1 flex-wrap gap-3">

            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                searchMovies(search, 1, e.target.value, year);
              }}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#181824] px-4 py-3 text-sm outline-none sm:flex-none"
            >
              <option value="">All Types</option>
              <option value="movie">Movies</option>
              <option value="series">Series</option>
              <option value="episode">Episodes</option>
            </select>

            <select
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                searchMovies(search, 1, type, e.target.value);
              }}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#181824] px-4 py-3 text-sm outline-none sm:flex-none"
            >
              <option value="">All Years</option>
              {Array.from({ length: 2026 - 1980 + 1 }, (_, i) => 2026 - i).map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>

          </div>

          <button
            onClick={() => {
              setType("");
              setYear("");
              setSearch("Avengers");
              searchMovies("Avengers", 1, "", "");
            }}
            className="rounded-xl border border-white/10 px-4 py-3 text-sm text-gray-300 hover:bg-white/10"
          >
            Reset Filters
          </button>

        </section>

        {/* RESULTS TITLE */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">
              {showFavorites ? "My Favorites" : "Explore Movies"}
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              {showFavorites
                ? `${favorites.length} saved movies`
                : `${totalResults} results found`}
            </p>
          </div>

          {!showFavorites && (
            <span className="rounded-full bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-400">
              Page {page} of {totalPages || 1}
            </span>
          )}
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            <Info size={20} />
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="flex min-h-64 items-center justify-center">
            <div className="text-center">
              <LoaderCircle className="mx-auto animate-spin text-red-500" size={45} />
              <p className="mt-4 text-gray-400">Finding amazing movies...</p>
            </div>
          </div>
        )}

        {/* MOVIE GRID */}
        {!loading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5">

            {(showFavorites ? favorites : movies).map((movie) => (
              <article
                key={movie.imdbID}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-[#151520] transition duration-300 hover:-translate-y-2 hover:border-red-500/50 hover:shadow-xl hover:shadow-red-950/30"
              >

                <div
                  onClick={() => getMovieDetails(movie.imdbID)}
                  className="relative aspect-[2/3] cursor-pointer overflow-hidden bg-[#252532]"
                >
                  <img
                    src={
                      movie.Poster && movie.Poster !== "N/A"
                        ? movie.Poster
                        : "https://placehold.co/400x600/191923/ffffff?text=No+Poster"
                    }
                    alt={movie.Title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />

                  <span className="absolute left-2 top-2 rounded-lg bg-black/75 px-2 py-1 text-xs font-semibold">
                    {movie.Type}
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(movie);
                    }}
                    aria-label="Toggle favorite"
                    className="absolute right-2 top-2 rounded-full bg-black/70 p-2 transition hover:bg-red-600"
                  >
                    <Heart
                      size={18}
                      fill={isFavorite(movie.imdbID) ? "currentColor" : "none"}
                      className={isFavorite(movie.imdbID) ? "text-red-500" : "text-white"}
                    />
                  </button>

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3 pt-12 opacity-0 transition group-hover:opacity-100">
                    <span className="text-sm font-bold text-white">
                      View Details
                    </span>
                  </div>
                </div>

                <div className="p-3">
                  <h3 className="line-clamp-1 font-bold">
                    {movie.Title}
                  </h3>

                  <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <Calendar size={13} />
                      {movie.Year}
                    </span>

                    <span className="text-red-400">
                      {movie.Type}
                    </span>
                  </div>

                  <button
                    onClick={() => getMovieDetails(movie.imdbID)}
                    className="mt-4 w-full rounded-lg bg-white/5 py-2 text-xs font-bold transition hover:bg-red-600"
                  >
                    View Details
                  </button>
                </div>

              </article>
            ))}

          </div>
        )}

        {/* EMPTY STATE */}
        {!loading &&
          !error &&
          (showFavorites ? favorites.length === 0 : movies.length === 0) && (
            <div className="py-20 text-center">
              <Film size={55} className="mx-auto text-gray-600" />
              <h3 className="mt-5 text-xl font-bold">
                {showFavorites ? "No favorites yet" : "No movies found"}
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                {showFavorites
                  ? "Add movies to your favorites to see them here."
                  : "Try another movie name or change your filters."}
              </p>
            </div>
          )}

        {/* PAGINATION */}
        {!showFavorites && !loading && totalPages > 1 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">

            <button
              disabled={page === 1}
              onClick={() => changePage(page - 1)}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-30 hover:bg-red-600"
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <span className="rounded-xl bg-red-600 px-5 py-3 text-sm font-bold">
              {page} / {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => changePage(page + 1)}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-30 hover:bg-red-600"
            >
              Next
              <ChevronRight size={17} />
            </button>

          </div>
        )}

      </main>

      {/* MOVIE DETAILS MODAL */}
      {(selectedMovie || detailsLoading) && (
        <div
          onClick={() => setSelectedMovie(null)}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/10 bg-[#171722] p-5 sm:p-8"
          >

            <button
              onClick={() => setSelectedMovie(null)}
              className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-2 hover:bg-red-600"
            >
              <X size={20} />
            </button>

            {detailsLoading ? (
              <div className="flex min-h-72 items-center justify-center">
                <LoaderCircle size={45} className="animate-spin text-red-500" />
              </div>
            ) : selectedMovie && (
              <div className="grid gap-7 sm:grid-cols-[220px_1fr]">

                <img
                  src={
                    selectedMovie.Poster !== "N/A"
                      ? selectedMovie.Poster
                      : "https://placehold.co/400x600/191923/ffffff?text=No+Poster"
                  }
                  alt={selectedMovie.Title}
                  className="mx-auto w-48 rounded-2xl object-cover shadow-xl sm:w-full"
                />

                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-red-400">
                    {selectedMovie.Type}
                  </span>

                  <h2 className="mt-2 text-3xl font-black">
                    {selectedMovie.Title}
                  </h2>

                  <div className="mt-4 flex flex-wrap gap-3 text-sm text-gray-400">
                    <span className="flex items-center gap-1">
                      <Calendar size={15} />
                      {selectedMovie.Year}
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock size={15} />
                      {selectedMovie.Runtime}
                    </span>

                    <span className="flex items-center gap-1 text-yellow-400">
                      <Star size={15} fill="currentColor" />
                      {selectedMovie.imdbRating || "N/A"} / 10
                    </span>
                  </div>

                  <div className="mt-5 space-y-4 text-sm">
                    <div>
                      <h4 className="font-bold text-red-400">Genre</h4>
                      <p className="mt-1 text-gray-300">
                        {selectedMovie.Genre}
                      </p>
                    </div>

                    <div>
                      <h4 className="font-bold text-red-400">Plot</h4>
                      <p className="mt-1 leading-7 text-gray-300">
                        {selectedMovie.Plot}
                      </p>
                    </div>

                    <div>
                      <h4 className="font-bold text-red-400">Director</h4>
                      <p className="mt-1 text-gray-300">
                        {selectedMovie.Director}
                      </p>
                    </div>

                    <div>
                      <h4 className="font-bold text-red-400">Actors</h4>
                      <p className="mt-1 text-gray-300">
                        {selectedMovie.Actors}
                      </p>
                    </div>

                    <div>
                      <h4 className="font-bold text-red-400">Language</h4>
                      <p className="mt-1 text-gray-300">
                        {selectedMovie.Language}
                      </p>
                    </div>

                    <div>
                      <h4 className="font-bold text-red-400">Awards</h4>
                      <p className="mt-1 text-gray-300">
                        {selectedMovie.Awards}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleFavorite(selectedMovie)}
                    className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-bold transition hover:bg-red-700"
                  >
                    <Heart
                      size={18}
                      fill={isFavorite(selectedMovie.imdbID) ? "currentColor" : "none"}
                    />
                    {isFavorite(selectedMovie.imdbID)
                      ? "Remove from Favorites"
                      : "Add to Favorites"}
                  </button>

                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-16 border-t border-white/10 bg-[#101019] px-4 py-8 text-center">
        <h3 className="text-lg font-black">
          MOVIE<span className="text-red-500">HUB</span>
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          Discover. Explore. Enjoy.
        </p>

        <p className="mt-4 text-xs text-gray-600">
          Movie information provided by OMDb API.
        </p>

        <p className="mt-2 text-xs text-gray-600">
          © {new Date().getFullYear()} MovieHub. All rights reserved.
        </p>
      </footer>

    </div>
  );
}
