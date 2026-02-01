// client/src/App.js
import React from "react";
import "./App.css";
import { BookProvider } from "./context/BookContext";
import BookList from "./components/BookList";
import AddBook from "./components/AddBook";
import BookStats from "./components/BookStats";

function App() {
  return (
    // Wrap entire app with BookProvider - making catalog available everywhere
    <BookProvider>
      <div className="App">
        <header className="App-header">
          <h1>🏛️ Community Library</h1>
          <p>Managed with React Context API</p>
        </header>

        <main className="main-content">
          <div className="left-panel">
            <AddBook />
            <BookStats />
          </div>

          <div className="right-panel">
            <BookList />
          </div>
        </main>

        <footer className="App-footer">
          <p>📚 Built with React Context, useReducer, and Custom Hooks</p>
          <p className="lesson-note">
            <strong>Learning Point:</strong> The entire app shares state through
            Context without prop drilling!
          </p>
        </footer>
      </div>
    </BookProvider>
  );
}

export default App;
