// client/src/components/BookStats.js - UPDATED
import React from "react";
import { useBooks } from "../context/BookContext";

const BookStats = () => {
  // Get stats and filter from context
  const { stats, filter, setFilter } = useBooks();

  // Filter options
  const filters = [
    { value: "all", label: "All Books" },
    { value: "available", label: "Available" },
    { value: "borrowed", label: "Borrowed" },
  ];

  return (
    <div className="book-stats">
      <h2>📊 Library Statistics</h2>

      <div className="stats-grid">
        <div className="stat-card total">
          <h3>Total Books</h3>
          <p className="stat-number">{stats.total || 0}</p>
        </div>

        <div className="stat-card available">
          <h3>Available</h3>
          <p className="stat-number">{stats.available || 0}</p>
        </div>

        <div className="stat-card borrowed">
          <h3>Borrowed</h3>
          <p className="stat-number">{stats.borrowed || 0}</p>
        </div>
      </div>

      <div className="filter-section">
        <h3>Filter Books:</h3>
        <div className="filter-buttons">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`filter-btn ${filter === f.value ? "active" : ""}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BookStats;
