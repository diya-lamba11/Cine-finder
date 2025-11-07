import { useState } from "react";

const App = () => {
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [type, setType] = useState("");
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [modal, setModal] = useState(null);
  const [trailer, setTrailer] = useState(null);

  const fetchMovies = async (page = 1) => {
    if (!title.trim()) {
      setError("Enter a movie title");
      return;
    }
    setError("loading...");
    try {
      const url = `https://www.omdbapi.com/?apikey=${
        import.meta.env.VITE_MOVIES_API_KEY
      }&s=${title}&page=${page}${year ? `&y=${year}` : ""}${
        type ? `&type=${type}` : ""
      }`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.Response === "False") {
        setMovies([]);
        setTotal(0);
        setError(data.Error);
        return;
      }
      setMovies(page === 1 ? data.Search : movies.concat(data.Search));
      setTotal(parseInt(data.totalResults));
      setError("");
    } catch {
      setError("Network Error");
    }
  };

  const fetchTrailer = async (query) => {
    try {
      const ytUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=1&type=video&q=${encodeURIComponent(
        query + " trailer"
      )}&key=${import.meta.env.VITE_YOUTUBE_API_KEY}`;
      const res = await fetch(ytUrl);
      const data = await res.json();
      if (data.items && data.items.length > 0) {
        const videoId = data.items[0].id.videoId;
        setTrailer(`https://www.youtube.com/embed/${videoId}?autoplay=1`);
      } else {
        setTrailer(null);
      }
    } catch {
      setTrailer(null);
    }
  };

  const fetchDetails = async (id) => {
    try {
      const detailsRes = await fetch(
        `https://www.omdbapi.com/?apikey=${import.meta.env.VITE_MOVIES_API_KEY}&i=${id}&plot=full`
      );
      const details = await detailsRes.json();
      setModal(details);
      fetchTrailer(details.Title);
    } catch {
      setError("Failed to fetch details");
    }
  };

  return (
    <div className="bg-gradient-to-b from-[#141414] via-[#181818] to-black min-h-screen font-sans text-white">
      <h1 className="text-center text-5xl font-extrabold text-red-600 tracking-widest mb-10 drop-shadow-[0_3px_6px_rgba(255,0,0,0.5)] pt-6">
        Cine Finder 🎬
      </h1>

      {/* Search Section */}
      <div className="flex flex-col items-center justify-center gap-8 mb-6 sm:flex-row">
        <input
          type="text"
          placeholder="🔍 Movie Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border border-gray-700 bg-[#2b2b2b] text-white rounded-xl px-6 py-3 font-semibold shadow-lg focus:outline-none focus:ring-4 focus:ring-red-600 transition-all duration-300 w-64 placeholder:text-gray-400"
        />
        <input
      
          placeholder="📅 Year (optional)"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="border border-gray-700 bg-[#2b2b2b] text-white rounded-xl px-6 py-3 font-semibold shadow-lg focus:outline-none focus:ring-4 focus:ring-red-600 transition-all duration-300 w-64 placeholder:text-gray-400"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="border border-gray-700 bg-[#2b2b2b] text-white rounded-xl px-6 py-3 font-semibold shadow-lg focus:outline-none focus:ring-4 focus:ring-red-600 transition-all duration-300 w-64"
        >
          <option value="">🎬 All</option>
          <option value="movie">🍿 Movie</option>
          <option value="series">📺 Series</option>
          <option value="episode">🎞️ Episode</option>
        </select>
        <button
          onClick={() => fetchMovies(1)}
          className="bg-red-700 hover:bg-red-600 text-white rounded-xl px-6 py-3 font-bold shadow-md hover:shadow-[0_0_20px_rgba(255,0,0,0.6)] transition-all duration-300"
        >
          Search
        </button>
      </div>

      {/* Loader or Error */}
      {error === "loading..." ? (
        <div className="flex justify-center items-center mt-6">
          <div className="w-12 h-12 border-4 border-gray-500 border-t-red-600 rounded-full animate-spin"></div>
        </div>
      ) : (
        error && <p className="text-center font-bold text-red-500 mb-4 text-xl">{error}</p>
      )}

      {/* Movie List */}
      <div className="grid grid-cols-[repeat(auto-fill,_minmax(180px,_1fr))] gap-6 p-5">
        {movies.length > 0 &&
          movies.map((movie) => (
            <div
              key={movie.imdbID}
              onClick={() => fetchDetails(movie.imdbID)}
              className="relative group cursor-pointer overflow-hidden rounded-lg shadow-lg transition-transform duration-300 hover:scale-105 hover:shadow-[0_0_15px_rgba(255,0,0,0.5)]"
            >
              <img
                src={movie.Poster === "N/A" ? "https://via.placeholder.com/150" : movie.Poster}
                alt={movie.Title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent opacity-0 group-hover:opacity-100 flex flex-col justify-end items-center p-3 transition-all duration-500">
                <h3 className="text-lg font-bold text-red-500">{movie.Title}</h3>
                <p className="text-sm text-gray-300">{movie.Year}</p>
              </div>
            </div>
          ))}
      </div>

      {/* Load More */}
      {movies.length > 0 && movies.length < total && (
        <div className="flex justify-center mt-6">
          <button
            onClick={() => {
              setPage(page + 1);
              fetchMovies(page + 1);
            }}
            className="bg-red-700 hover:bg-red-600 text-white px-6 py-2 rounded-lg font-bold text-lg transition-all hover:shadow-[0_0_15px_rgba(255,0,0,0.6)]"
          >
            Load More
          </button>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div
          className="fixed inset-0 bg-black/80 flex justify-center items-center z-50 backdrop-blur-sm"
          onClick={() => {
            setModal(null);
            setTrailer(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#181818] text-white text-center rounded-2xl max-w-lg w-11/12 max-h-[90vh] p-6 overflow-auto shadow-[0_0_25px_rgba(255,0,0,0.4)] relative"
          >
            <span
              onClick={() => {
                setModal(null);
                setTrailer(null);
              }}
              className="absolute top-3 right-4 text-3xl font-bold text-gray-400 cursor-pointer hover:text-red-600"
            >
              &times;
            </span>

            <h2 className="text-2xl font-bold mb-4 mt-2 text-red-500">{modal.Title}</h2>

            {trailer ? (
              <iframe
                width="100%"
                height="315"
                src={trailer}
                title="YouTube Trailer"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="rounded-xl mb-4 border border-red-700"
              ></iframe>
            ) : (
              <p className="text-gray-400 italic mb-6">Trailer not available</p>
            )}

            <div className="space-y-2 text-left">
              <p><strong>🎬 Director:</strong> {modal.Director}</p>
              <p><strong>⭐ Actors:</strong> {modal.Actors}</p>
              <p><strong>📅 Year:</strong> {modal.Year}</p>
              <p><strong>🎭 Genre:</strong> {modal.Genre}</p>
              <p><strong>🌟 IMDb Rating:</strong> {modal.imdbRating}</p>
              <p><strong>📝 Plot:</strong> {modal.Plot}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
