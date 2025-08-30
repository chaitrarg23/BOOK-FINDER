import React from "react";

function getCoverUrl(cover_i) {
  if (!cover_i) return null;
  return `https://covers.openlibrary.org/b/id/${cover_i}-M.jpg`;
}

export default function BookCard({ book }) {
  const cover = getCoverUrl(book.cover_i);
  return (
    <article className="book-card">
      <div className="cover-wrap">
        {cover ? (
          <img src={cover} alt={book.title} className="cover-img" />
        ) : (
          <div className="cover-placeholder">No cover</div>
        )}
      </div>
      <div className="book-info">
        <h3 className="book-title">{book.title}</h3>
        <p className="book-authors">
          {book.author_name.length ? book.author_name.join(", ") : "Unknown author"}
        </p>
        <p className="book-meta">
          {book.first_publish_year || ""} {book.publisher || ""}
        </p>
      </div>
    </article>
  );
}