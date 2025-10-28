import { useState } from 'react';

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
    <div className="bg-gradient-to-r from-yellow-100 to-yellow-400 min-h-screen font-sans p-4">
      <h1 className="text-center text-5xl font-extrabold text-yellow-800 tracking-widest mb-10 drop-shadow-[0_3px_4px_rgba(0,0,0,0.3)]">
        Cine Finder 🎬
      </h1>

      {/* Search Section */}
      <div className="flex flex-col items-center justify-center gap-10 mb-6 sm:flex-row">
        <input
          type="text"
          placeholder="🎞️ Movie Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border-2 border-amber-400 bg-gradient-to-br from-yellow-900 to-yellow-800 text-white rounded-xl px-6 py-3 font-semibold shadow-md focus:outline-none focus:ring-4 focus:ring-amber-400 transition-all duration-300 w-64 placeholder:text-amber-200"
        />
        <input
          type="number"
          placeholder="📅 Year (optional)"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="border-2 border-amber-400 bg-gradient-to-br from-yellow-900 to-yellow-800 text-white rounded-xl px-6 py-3 font-semibold shadow-md focus:outline-none focus:ring-4 focus:ring-amber-400 transition-all duration-300 w-64 placeholder:text-amber-200"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="border-2 border-amber-400 bg-gradient-to-br from-yellow-900 to-yellow-800 text-white rounded-xl px-6 py-3 font-semibold shadow-md focus:outline-none focus:ring-4 focus:ring-amber-400 transition-all duration-300 w-64 placeholder:text-amber-200"
        >
          <option value="" className="text-black font-bold bg-amber-100">🎬 All</option>
          <option value="movie" className="text-black font-bold bg-yellow-100">🍿 Movie</option>
          <option value="series" className="text-black font-bold bg-orange-100">📺 Series</option>
          <option value="episode" className="text-black font-bold bg-amber-50">🎞️ Episode</option>
        </select>
        <button
          onClick={() => fetchMovies(1)}
          className="relative border-2 border-amber-400 bg-gradient-to-br from-yellow-900 to-yellow-800 text-white rounded-xl px-6 py-3 font-semibold shadow-md hover:shadow-[0_0_15px_rgba(255,200,0,0.6)] transition-all duration-300"
        >
          Search
        </button>
      </div>

      {/* Loader or Error */}
      {error === "loading..." ? (
        <div className="flex justify-center items-center mt-6">
          <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        error && <p className="text-center font-bold text-red-500 mb-4 text-xl">{error}</p>
      )}

      {/* Movie List */}
      <div id="results" className="grid grid-cols-[repeat(auto-fill,_minmax(180px,_1fr))] gap-4 p-5">
        {movies.length > 0 &&
          movies.map((movie) => (
            <div
              key={movie.imdbID}
              onClick={() => fetchDetails(movie.imdbID)}
              className="relative group cursor-pointer overflow-hidden rounded-xl shadow-md transition-transform duration-300 hover:scale-105"
            >
              <img
                src={movie.Poster === "N/A" ? "https://via.placeholder.com/150" : movie.Poster}
                alt={movie.Title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />

              {/* Hover overlay with animation */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent 
                              opacity-0 group-hover:opacity-100 flex flex-col justify-end items-center 
                              text-white text-center transition-all duration-500 ease-in-out transform 
                              translate-y-10 group-hover:translate-y-0 p-3">
                <h3 className="text-lg font-bold">{movie.Title}</h3>
                <p className="text-sm">{movie.Year}</p>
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
            className="bg-yellow-900 text-white px-6 py-2 rounded hover:bg-yellow-800 font-bold text-lg"
          >
            Load More
          </button>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div
          className="fixed inset-0 bg-gradient-to-br from-yellow-100/60 to-amber-300/40 backdrop-blur-sm flex justify-center items-center z-50"
          onClick={() => {
            setModal(null);
            setTrailer(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-gradient-to-br from-pink-200 via-orange-200 to-amber-100 text-amber-900 text-center rounded-2xl max-w-lg w-11/12 max-h-[90vh] p-6 overflow-auto shadow-[0_0_25px_rgba(255,105,0,0.4)] relative"
          >
            <span
              onClick={() => {
                setModal(null);
                setTrailer(null);
              }}
              className="absolute top-3 right-4 text-3xl font-bold text-yellow-900 cursor-pointer hover:text-red-700"
            >
              &times;
            </span>

            <h2 className="text-2xl font-bold mb-4 mt-2">{modal.Title}</h2>

            {trailer ? (
              <iframe
                width="100%"
                height="315"
                src={trailer}
                title="YouTube Trailer"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="rounded-2xl mb-4"
              ></iframe>
            ) : (
              <p className="text-center text-gray-600 italic mb-6">Trailer not available</p>
            )}

            <p><strong>🎬 Director:</strong> {modal.Director}</p>
            <p><strong>⭐ Actors:</strong> {modal.Actors}</p>
            <p><strong>📅 Year:</strong> {modal.Year}</p>
            <p><strong>🎭 Genre:</strong> {modal.Genre}</p>
            <p><strong>🌟 IMDb Rating:</strong> {modal.imdbRating}</p>
            <p><strong>📝 Plot:</strong> {modal.Plot}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
