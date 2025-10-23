import { useState } from 'react'
const App = () => {
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [type, setType] = useState("");
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [modal, setModal] = useState(null);

  const fetchMovies = async (page = 1) => {
    if (!title.trim()) {
      setError("Enter a movie title");
      return;
    }
    setError("loading...");
    try {
      const url = `https://www.omdbapi.com/?apikey=${import.meta.env.VITE_MOVIES_API_KEY}&s=${title}&page=${page}${year ? `&y=${year}` : ""}${type ? `&type=${type}` : ""}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.response === "False") {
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
  const fetchDetails = async (id) => {
    try {
      const detailsRes = await fetch(`https://www.omdbapi.com/?apikey=${import.meta.env.VITE_MOVIES_API_KEY}&i=${id}&plot=full`);
      const details = await detailsRes.json();
      setModal(details);
    } catch {
      setError("Failed to fetch details");
    }
  };


  return (
    <div className="bg-gradient-to-r from-yellow-100 to-yellow-400 min-h-screen font-sans p-4">
      <h1 className="text-center text-5xl font-extrabold text-yellow-800 tracking-widest mb-10 drop-shadow-[0_3px_4px_rgba(0,0,0,0.3)]">Cine Finder 🎬</h1>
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
        <select value={type} onChange={(e) =>setType(e.target.value)}
          className="border-2 border-amber-400 bg-gradient-to-br from-yellow-900 to-yellow-800 text-white rounded-xl px-6 py-3 font-semibold shadow-md focus:outline-none focus:ring-4 focus:ring-amber-400 transition-all duration-300 w-64 placeholder:text-amber-200"
        >

          <option value="" className="text-black font-bold bg-amber-100 hover:bg-amber-200">🎬 All</option>
          <option value="movie"className="text-black font-bold bg-yellow-100 hover:bg-yellow-200">🍿 Movie</option>
          <option value="series"className="text-black font-bold bg-orange-100 hover:bg-orange-200">📺 Series</option>
          <option value="episode"className="text-black font-bold bg-amber-50 hover:bg-amber-10">🎞️ Episode</option>
        </select>
        <button onClick={() => fetchMovies(1)}
          className="relative border-2 border-amber-400 bg-gradient-to-br from-yellow-900 to-yellow-800 text-white rounded-xl px-6 py-3 font-semibold shadow-md hover:shadow-[0_0_15px_rgba(255,200,0,0.6)] transition-all duration-300">Search</button>
      </div>
      {error === "loading..." ? (
                <div className="flex justify-center items-center mt-6">
                    <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : (
                error && <p className="text-center font-bold text-red-500 mb-4 text-xl">{error}</p>
            )}
      <div id="results" className="grid grid-cols-[repeat(auto-fill,_minmax(180px,_1fr))] gap-4 p-5">
        {movies.length > 0 &&
          movies.map((movie) => {
            let poster = movie.Poster;
            if (poster === "N/A") {
              poster = "https://via.placeholder.com/150";
            }

            return (
              <div key={movie.imdbID} onClick={() => fetchDetails(movie.imdbID)}
                className="">
                <img src={poster} alt={movie.Title} height="250" width="200" className="mx-auto mb-2 h-70 w-100" />
                <h3 className="font-bold text-center">{movie.Title}</h3>
                <p className="text-center">{movie.Year}</p>
              </div>
            );
          })}
      </div >
      {movies.length > 0 && movies.length < total && (
        <div className="flex justify-center mt-6">
          <button onClick={() => fetchMovies(page + 1)}
            className="bg-yellow-900 text-white px-6 py-2 rounded hover:bg-yellow-800 font-bold text-lg">Load More</button>
        </div>
      )}
      {modal && (
        <div className=" fixed inset-0 bg-gradient-to-br from-yellow-100/60 to-amber-300/40 backdrop-blur-sm flex justify-center items-center z-50 ">
          <div className="bg-gradient-to-br from-pink-200 via-orange-200 to-amber-100 text-amber-900 text-center rounded-2xl max-w-lg w-11/12 max-h-[90vh] p-6 overflow-auto shadow-[0_0_25px_rgba(255,105,0,0.4)] relative transform transition-all duration-300 scale-100 hover:scale-[1.02]">

            <span onClick={() => setModal(null)}
              className="absolute top-3 right-4 text-3xl font-bold text-yellow-900 cursor-pointer hover:text-red-700">&times;</span>
            <h2 className="text-2xl font-bold mb-4 mt-2">{modal.Title}</h2>

            <img
              src={
                modal.Poster === "N/A"
                  ? "https://via.placeholder.com/200"
                  : modal.Poster
              }
              alt={modal.Title}
              className="mx-auto mb-4"
            />
            <p><strong>🎬 Director:</strong> {modal.Director}</p>
            <p><strong>⭐ Actors:</strong> {modal.Actors}</p>
            <p><strong>📅 Year:</strong> {modal.Year}</p>
            <p><strong>🎭 Genre:</strong> {modal.Genre}</p>
            <p><strong>🌟 IMDB Rating:</strong> {modal.imdbRating}</p>
            <p><strong>📝 Plot:</strong>{modal.Plot}</p>
          </div>
        </div>
      )}
    </div>
  );
};
export default App;




