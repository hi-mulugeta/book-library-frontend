// client/src/components/BookList.js - WITH PAGINATION
import React, { useEffect, useState } from "react";
import { useBooks } from "../context/BookContext";

const BookList = () => {
  // Get everything we need from context
  const { books, loading, error, fetchBooks, updateBook, deleteBook } =
    useBooks();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6); // Show 6 books per page

  // Load books on component mount
  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  // Calculate pagination values
  const indexOfLastBook = currentPage * itemsPerPage;
  const indexOfFirstBook = indexOfLastBook - itemsPerPage;
  const currentBooks = books.slice(indexOfFirstBook, indexOfLastBook);
  const totalPages = Math.ceil(books.length / itemsPerPage);

  // Handle status toggle
  const handleStatusChange = async (book) => {
    const newStatus = book.status === "available" ? "borrowed" : "available";
    await updateBook(book._id, { status: newStatus });
  };

  // Handle delete
  const handleDelete = async (id, title) => {
    if (
      window.confirm(
        `Are you sure you want to remove "${title}" from the library?`,
      )
    ) {
      await deleteBook(id);
    }
  };

  // Handle page change
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    // Scroll to top of book list for better UX
    const bookListElement = document.querySelector(".book-list");
    if (bookListElement) {
      bookListElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Handle items per page change
  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(parseInt(value));
    setCurrentPage(1); // Reset to first page
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5; // Show at most 5 page numbers

    if (totalPages <= maxVisiblePages) {
      // Show all pages if less than maxVisiblePages
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      // Show limited pages with ellipsis
      if (currentPage <= 3) {
        // Near the start
        for (let i = 1; i <= 4; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push("...");
        pageNumbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        // Near the end
        pageNumbers.push(1);
        pageNumbers.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        // In the middle
        pageNumbers.push(1);
        pageNumbers.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push("...");
        pageNumbers.push(totalPages);
      }
    }

    return pageNumbers;
  };

  // Loading state
  if (loading && books.length === 0) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>📚 Loading library catalog...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="error">
        <h3>❌ Error Loading Books</h3>
        <p>{error}</p>
        <button onClick={fetchBooks} className="retry-btn">
          Try Again
        </button>
      </div>
    );
  }

  // Empty state
  if (books.length === 0 && !loading) {
    return (
      <div className="empty-library">
        <h3>📖 Library is Empty</h3>
        <p>Add some books to get started!</p>
        <button onClick={fetchBooks} className="refresh-btn">
          Refresh
        </button>
      </div>
    );
  }

  return (
    <div className="book-list">
      <div className="list-header">
        <div>
          <h2>📚 Library Catalog</h2>
          <p className="book-count">
            Showing {currentBooks.length} of {books.length} books
          </p>
        </div>
        <div className="header-controls">
          <div className="items-per-page-selector">
            <label htmlFor="itemsPerPage">Books per page:</label>
            <select
              id="itemsPerPage"
              value={itemsPerPage}
              onChange={(e) => handleItemsPerPageChange(e.target.value)}
              className="items-select"
            >
              <option value="3">3</option>
              <option value="6">6</option>
              <option value="9">9</option>
              <option value="12">12</option>
            </select>
          </div>
          <button onClick={fetchBooks} className="refresh-btn">
            🔄 Refresh
          </button>
        </div>
      </div>

      <div className="books-grid">
        {currentBooks.map((book) => (
          <div key={book._id} className="book-card">
            <div className="book-header">
              <h3>{book.title}</h3>
              <span className={`status-badge ${book.status}`}>
                {book.status === "available" ? "✅ Available" : "📖 Borrowed"}
              </span>
            </div>

            <div className="book-details">
              <p className="author">
                <strong>✍️ Author:</strong> {book.author}
              </p>

              {book.pages && (
                <p className="pages">
                  <strong>📄 Pages:</strong> {book.pages}
                </p>
              )}

              {book.genre && (
                <p className="genre">
                  <strong>🏷️ Genre:</strong> {book.genre}
                </p>
              )}

              {book.addedDate && (
                <p className="added-date">
                  <small>
                    Added: {new Date(book.addedDate).toLocaleDateString()}
                  </small>
                </p>
              )}
            </div>

            <div className="book-actions">
              <button
                onClick={() => handleStatusChange(book)}
                className={`action-btn ${book.status === "available" ? "borrow" : "return"}`}
              >
                {book.status === "available" ? "Borrow Book" : "Return Book"}
              </button>

              <button
                onClick={() => handleDelete(book._id, book.title)}
                className="action-btn delete"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Controls */}
      {books.length > itemsPerPage && (
        <div className="pagination-container">
          <div className="pagination-info">
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <span className="books-count">
              ({indexOfFirstBook + 1}-{Math.min(indexOfLastBook, books.length)}{" "}
              of {books.length} books)
            </span>
          </div>

          <div className="pagination-controls">
            {/* First Page Button */}
            <button
              onClick={() => handlePageChange(1)}
              disabled={currentPage === 1}
              className="pagination-btn first"
              title="First Page"
            >
              ≪
            </button>

            {/* Previous Page Button */}
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="pagination-btn prev"
              title="Previous Page"
            >
              ◀
            </button>

            {/* Page Number Buttons */}
            {getPageNumbers().map((pageNumber, index) =>
              pageNumber === "..." ? (
                <span key={`ellipsis-${index}`} className="pagination-ellipsis">
                  ...
                </span>
              ) : (
                <button
                  key={pageNumber}
                  onClick={() => handlePageChange(pageNumber)}
                  className={`pagination-btn ${currentPage === pageNumber ? "active" : ""}`}
                >
                  {pageNumber}
                </button>
              ),
            )}

            {/* Next Page Button */}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="pagination-btn next"
              title="Next Page"
            >
              ▶
            </button>

            {/* Last Page Button */}
            <button
              onClick={() => handlePageChange(totalPages)}
              disabled={currentPage === totalPages}
              className="pagination-btn last"
              title="Last Page"
            >
              ≫
            </button>
          </div>

          {/* Quick Jump */}
          <div className="page-jump">
            <label htmlFor="jumpToPage">Go to page:</label>
            <input
              id="jumpToPage"
              type="number"
              min="1"
              max={totalPages}
              value={currentPage}
              onChange={(e) => {
                const page = parseInt(e.target.value);
                if (page >= 1 && page <= totalPages) {
                  handlePageChange(page);
                }
              }}
              className="page-input"
            />
            <span> of {totalPages}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookList;
