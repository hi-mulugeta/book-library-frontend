// client/src/context/BookContext.js - UPDATED with useCallback
import React, {
  createContext,
  useReducer,
  useContext,
  useCallback,
} from "react";
import axios from "axios";

export const BookContext = createContext();

const initialState = {
  books: [],
  loading: false,
  error: null,
  filter: "all",
  stats: { total: 0, available: 0, borrowed: 0 },
};

const ActionTypes = {
  FETCH_BOOKS_START: "FETCH_BOOKS_START",
  FETCH_BOOKS_SUCCESS: "FETCH_BOOKS_SUCCESS",
  FETCH_BOOKS_ERROR: "FETCH_BOOKS_ERROR",
  ADD_BOOK_SUCCESS: "ADD_BOOK_SUCCESS",
  UPDATE_BOOK_SUCCESS: "UPDATE_BOOK_SUCCESS",
  DELETE_BOOK_SUCCESS: "DELETE_BOOK_SUCCESS",
  SET_FILTER: "SET_FILTER",
  UPDATE_STATS: "UPDATE_STATS",
};

const bookReducer = (state, action) => {
  console.log("Reducer Action:", action.type);

  switch (action.type) {
    case ActionTypes.FETCH_BOOKS_START:
      return { ...state, loading: true, error: null };

    case ActionTypes.FETCH_BOOKS_SUCCESS:
      const booksData = Array.isArray(action.payload) ? action.payload : [];
      return {
        ...state,
        loading: false,
        books: booksData,
        error: null,
      };

    case ActionTypes.FETCH_BOOKS_ERROR:
      return { ...state, loading: false, error: action.payload };

    case ActionTypes.ADD_BOOK_SUCCESS:
      const newBook = action.payload;
      const updatedBooks = [newBook, ...state.books];
      return {
        ...state,
        books: updatedBooks,
        loading: false,
      };

    case ActionTypes.UPDATE_BOOK_SUCCESS:
      const updatedBook = action.payload;
      return {
        ...state,
        books: state.books.map((book) =>
          book._id === updatedBook._id ? updatedBook : book,
        ),
        loading: false,
      };

    case ActionTypes.DELETE_BOOK_SUCCESS:
      return {
        ...state,
        books: state.books.filter((book) => book._id !== action.payload),
        loading: false,
      };

    case ActionTypes.SET_FILTER:
      return { ...state, filter: action.payload };

    case ActionTypes.UPDATE_STATS:
      return { ...state, stats: action.payload };

    default:
      return state;
  }
};

export const useBooks = () => {
  const context = useContext(BookContext);
  if (!context) {
    throw new Error("useBooks must be used within a BookProvider");
  }
  return context;
};

export const BookProvider = ({ children }) => {
  const [state, dispatch] = useReducer(bookReducer, initialState);

  const API_URL = "http://localhost:4500/api/books";

  // Memoize fetchBooks with useCallback to prevent recreation on every render
  const fetchBooks = useCallback(async () => {
    dispatch({ type: ActionTypes.FETCH_BOOKS_START });
    try {
      console.log("Fetching books...");
      const response = await fetch(API_URL);
      const data = await response.json();

      console.log("Books fetched:", data);

      // Handle both array response and object with data property
      const booksArray = Array.isArray(data) ? data : data.data || [];

      dispatch({
        type: ActionTypes.FETCH_BOOKS_SUCCESS,
        payload: booksArray,
      });
    } catch (error) {
      console.error("Error fetching books:", error);
      dispatch({
        type: ActionTypes.FETCH_BOOKS_ERROR,
        payload: error.message,
      });
    }
  }, []); // Empty dependency array - function never changes

  // Memoize other actions too
  const addBook = useCallback(async (bookData) => {
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookData),
      });
      const data = await response.json();

      // Handle both response formats
      const newBook = data.data || data;
      dispatch({
        type: ActionTypes.ADD_BOOK_SUCCESS,
        payload: newBook,
      });
      return { success: true, book: newBook };
    } catch (error) {
      console.error("Error adding book:", error);
      return { success: false, error: error.message };
    }
  }, []);

  const updateBook = useCallback(async (id, updates) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      });
      const data = await response.json();

      const updatedBook = data.data || data;
      dispatch({
        type: ActionTypes.UPDATE_BOOK_SUCCESS,
        payload: updatedBook,
      });
      return { success: true };
    } catch (error) {
      console.error("Error updating book:", error);
      return { success: false, error: error.message };
    }
  }, []);

  const deleteBook = useCallback(async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      dispatch({
        type: ActionTypes.DELETE_BOOK_SUCCESS,
        payload: id,
      });
      return { success: true };
    } catch (error) {
      console.error("Error deleting book:", error);
      return { success: false, error: error.message };
    }
  }, []);

  const setFilter = useCallback((filter) => {
    dispatch({
      type: ActionTypes.SET_FILTER,
      payload: filter,
    });
  }, []);

  // Calculate stats whenever books change
  React.useEffect(() => {
    const booksArray = Array.isArray(state.books) ? state.books : [];
    const total = booksArray.length;
    const available = booksArray.filter((b) => b.status === "available").length;
    const borrowed = booksArray.filter((b) => b.status === "borrowed").length;

    dispatch({
      type: ActionTypes.UPDATE_STATS,
      payload: { total, available, borrowed },
    });
  }, [state.books]);

  // Get filtered books
  const getFilteredBooks = React.useMemo(() => {
    const booksArray = Array.isArray(state.books) ? state.books : [];
    if (state.filter === "all") return booksArray;
    return booksArray.filter((book) => book.status === state.filter);
  }, [state.books, state.filter]);

  const contextValue = {
    // State
    books: getFilteredBooks,
    allBooks: state.books,
    loading: state.loading,
    error: state.error,
    filter: state.filter,
    stats: state.stats,
    // Actions (all memoized)
    fetchBooks,
    addBook,
    updateBook,
    deleteBook,
    setFilter,
  };

  return (
    <BookContext.Provider value={contextValue}>{children}</BookContext.Provider>
  );
};
