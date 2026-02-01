// client/src/components/AddBook.js
import React, { useState } from "react";
import { useBooks } from "../context/BookContext";

const AddBook = () => {
  // Local form state - like a librarian's temporary notepad
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    pages: "",
  });

  // Get addBook action from context
  const { addBook } = useBooks();

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    // Update form data - like writing on the notepad
    setFormData((prev) => ({
      ...prev, // Keep existing data
      [name]: value, // Update specific field
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent page refresh

    // Validate form - check if required fields are filled
    if (!formData.title.trim() || !formData.author.trim()) {
      alert("Please fill in title and author");
      return;
    }

    // Prepare book data
    const bookData = {
      title: formData.title,
      author: formData.author,
      pages: formData.pages ? parseInt(formData.pages) : undefined,
    };

    // Add book through context - send to master catalog
    await addBook(bookData);

    // Reset form - clear the notepad
    setFormData({
      title: "",
      author: "",
      pages: "",
    });
  };

  return (
    <div className="add-book">
      <h2>➕ Add New Book</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Book Title:</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter book title"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="author">Author:</label>
          <input
            type="text"
            id="author"
            name="author"
            value={formData.author}
            onChange={handleChange}
            placeholder="Enter author name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="pages">Pages (optional):</label>
          <input
            type="number"
            id="pages"
            name="pages"
            value={formData.pages}
            onChange={handleChange}
            placeholder="Number of pages"
            min="1"
          />
        </div>

        <button type="submit" className="submit-btn">
          Add to Library
        </button>
      </form>
    </div>
  );
};

export default AddBook;
