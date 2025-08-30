import React, { useState, useEffect, useRef } from "react";
import BookCard from "./components/BookCard";

const API_BASE = "https://openlibrary.org/search.json";

export default function App() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [numFound, setNumFound] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("title"); // NEW: sorting state
  const searchRef = useRef(null);

  useEffect(() => {
    if (searchRef.current) searchRef.current.focus();
  }, []);

  async function fetchBooks(q, pageNum = 1, append = false) {
    if (!q || q.trim() === "") {
      setBooks([]);
      setNumFound(0);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const url = `${API_BASE}?title=${encodeURIComponent(q)}&page=${pageNum}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Network error");
      const data = await res.json();
      setNumFound(data.numFound || 0);
      const docs = data.docs || [];
      const simplified = docs.map((d, idx) => ({
        key: d.key || d.cover_edition_key || `${d.title}_${idx}`,
        title: d.title || "Unknown title",
        author_name: d.author_name || [],
        first_publish_year: d.first_publish_year,
        publisher: d.publisher && d.publisher.length ? d.publisher[0] : "",
        cover_i: d.cover_i
      }));
      setBooks(prev => (append ? [...prev, ...simplified] : simplified));
    } catch (e) {
      setError("Failed to fetch books.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    setPage(1);
    fetchBooks(query, 1, false);
  }

  function loadMore() {
    const next = page + 1;
    setPage(next);
    fetchBooks(query, next, true);
  }

  // Sorting logic
  let displayedBooks = [...books];
  if (sortBy === "title") {
    displayedBooks.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortBy === "year") {
    displayedBooks.sort(
      (a, b) => (a.first_publish_year || 0) - (b.first_publish_year || 0)
    );
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Book Finder</h1>
        <p className="tagline">Search books by title</p>

        {/* Dark Mode Toggle */}
        <button
          type="button"
          onClick={() => document.body.classList.toggle("dark")}
          className="dark-toggle"
        >
          Toggle Dark Mode
        </button>
      </header>

      <main className="main">
        <form className="search-form" onSubmit={handleSubmit}>
          <input
            ref={searchRef}
            className="search-input"
            placeholder="Search by book title"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="search-button" type="submit" disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>

          {/* Clear Button */}
          <button
            type="button"
            className="clear-button"
            onClick={() => {
              setQuery("");
              setBooks([]);
              setNumFound(0);
            }}
          >
            Clear
          </button>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="title">Sort by Title</option>
            <option value="year">Sort by Year</option>
          </select>
        </form>

        {error && <div className="error">{error}</div>}
        {numFound > 0 && <div className="summary">{numFound} results</div>}

        <section className="results-grid">
          {displayedBooks.map((b) => (
            <BookCard key={b.key} book={b} />
          ))}
        </section>

        {books.length > 0 && books.length < numFound && (
          <div className="more-row">
            <button className="load-more" onClick={loadMore} disabled={loading}>
              {loading ? "Loading..." : "Load more"}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
