import Food from "./components/Food";
import "./App.css";

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>🍽️ Food Explorer</h1>
          <p>Discover amazing dishes from around the world</p>
        </div>
      </header>
      <main className="app-main">
        <Food />
      </main>
      <footer className="app-footer">
        <p>© 2024 Food Explorer. Built with React & Infinity Scroll.</p>
      </footer>
    </div>
  );
}

export default App;
