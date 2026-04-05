import React, { useState, useEffect } from "react";
import "./Food.css";

const Food = () => {
  const [foodList, updateFoodList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedFood, setSelectedFood] = useState(null);
  const [mealDetails, setMealDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("");
  const [cuisines, setCuisines] = useState([]);
  const windowOffset = 300;
  const itemsPerPage = 20;

  // Create a cache to store fetched data
  const cacheRef = React.useRef({});
  const debounceTimer = React.useRef(null);

  // Fetch available cuisines on component mount
  useEffect(() => {
    const fetchCuisines = async () => {
      try {
        const response = await fetch(
          "https://www.themealdb.com/api/json/v1/1/list.php?c=list"
        );
        const data = await response.json();
        if (data.meals) {
          const cuisineList = data.meals.map(item => item.strCategory);
          setCuisines(cuisineList);
        }
      } catch (error) {
        console.error("Error fetching cuisines:", error);
      }
    };
    fetchCuisines();
  }, []);

  // Transform meal data to standard format
  const transformMealForDisplay = (meal) => {
    return {
      id: meal.idMeal,
      name: meal.strMeal,
      category: meal.strCategory || meal.strArea || "Food",
      image: meal.strMealThumb,
      isDirect: true
    };
  };

  useEffect(() => {
    if (!isLoading) return;
    
    const fetchFood = async () => {
      try {
        let meals = [];

        // If search query is active
        if (searchQuery.trim()) {
          const response = await fetch(
            `https://www.themealdb.com/api/json/v1/1/search.php?s=${searchQuery}`
          );
          const data = await response.json();
          meals = (data.meals || []).map(transformMealForDisplay);
        } 
        // If cuisine filter is selected
        else if (selectedCuisine) {
          const response = await fetch(
            `https://www.themealdb.com/api/json/v1/1/filter.php?c=${selectedCuisine}`
          );
          const data = await response.json();
          meals = (data.meals || []).map(transformMealForDisplay);
        }
        // Default: Use letters a-z for infinite scroll
        else {
          const letters = 'abcdefghijklmnopqrstuvwxyz';
          const startLetter = letters[(page - 1) % letters.length];
          
          if (!cacheRef.current[startLetter]) {
            const response = await fetch(
              `https://www.themealdb.com/api/json/v1/1/search.php?f=${startLetter}`
            );
            const data = await response.json();
            cacheRef.current[startLetter] = (data.meals || []).map(transformMealForDisplay);
          }
          meals = cacheRef.current[startLetter];
        }

        // Don't throw error for empty results - just show empty state
        // Only throw actual API errors
        if (!meals || meals.length === 0) {
          // For search/filter, show empty list. For infinite scroll, stop loading
          if (searchQuery || selectedCuisine) {
            updateFoodList([]);
            setIsLoading(false);
            return;
          }
          // For infinite scroll, we've reached end of data
          setIsLoading(false);
          return;
        }

        // Calculate pagination
        const startIdx = searchQuery || selectedCuisine ? 0 : ((page - 1) % meals.length);
        const endIdx = startIdx + itemsPerPage;
        const newMeals = meals.slice(startIdx, endIdx);

        updateFoodList((prevList) => {
          // For search/filter, replace list. For infinite scroll, append
          if (searchQuery || selectedCuisine) {
            return newMeals;
          }
          return [...prevList, ...newMeals];
        });

        setIsLoading(false);
        if (!searchQuery && !selectedCuisine) {
          setPage(prev => prev + 1);
        }
      } catch (error) {
        setIsLoading(false);
        // Only set error for actual API/network errors, not for empty results
        if (error.message && !error.message.includes("No meals found")) {
          setHasError(error.message);
        }
      }
    };
    
    fetchFood();
  }, [isLoading, page, searchQuery, selectedCuisine]);

  // Debounced search handler
  useEffect(() => {
    // Clear previous timeout
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // If search is cleared, don't trigger search
    if (!searchQuery.trim() && selectedCuisine === "") {
      return;
    }

    // Set new timeout for debounced search
    debounceTimer.current = setTimeout(() => {
      if (searchQuery.trim()) {
        updateFoodList([]);
        setPage(1);
        setIsLoading(true);
      }
    }, 500); // 500ms debounce delay

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [searchQuery, selectedCuisine]);

  // Clear debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  // Handle cuisine filter change
  const handleCuisineChange = (e) => {
    const cuisine = e.target.value;
    setSelectedCuisine(cuisine);
    setSearchQuery(""); // Clear search when filtering by cuisine
    updateFoodList([]);
    setPage(1);
    setIsLoading(true);
  };

  // Clear filters
  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCuisine("");
    updateFoodList([]);
    setPage(1);
    setIsLoading(true);
  };

  // Handle food item click
  const handleFoodClick = async (food) => {
    setSelectedFood(food);
    setDetailsLoading(true);
    try {
      const response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${food.id}`
      );
      const data = await response.json();
      if (data.meals) {
        setMealDetails(data.meals[0]);
      }
    } catch (error) {
      console.error("Error fetching meal details:", error);
    }
    setDetailsLoading(false);
  };

  // Extract ingredients from meal details
  const getIngredients = (meal) => {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ingredient) {
        ingredients.push({
          ingredient,
          measure: measure || ""
        });
      }
    }
    return ingredients;
  };

  // Keyboard shortcuts and back-to-top
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === "Escape" && selectedFood) {
        setSelectedFood(null);
      }
      if (e.key === "/" && !selectedFood) {
        e.preventDefault();
        const searchInput = document.querySelector(".search-input");
        if (searchInput) searchInput.focus();
      }
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [selectedFood]);

  // Infinite scroll
  useEffect(() => {
    const handleScroll = () => {
      if (
        !isLoading &&
        !hasError &&
        window.innerHeight + document.documentElement.scrollTop >=
          document.documentElement.offsetHeight - windowOffset
      ) {
        setIsLoading(true);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isLoading, hasError]);

  // Back to top functionality
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRetry = () => {
    setHasError(false);
    setIsLoading(true);
  };

  const closeError = () => {
    setHasError(false);
  };

  // Show empty state if search/filter has no results
  const showEmptyState = (searchQuery || selectedCuisine) && foodList.length === 0 && !isLoading;

  return (
    <div className="food-container">
      {/* Search and Filter Section */}
      <div className="search-filter-section">
        <input
          type="text"
          placeholder="Search for recipes... (Press / to focus, or just type)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
          aria-label="Search for recipes"
        />

        <select 
          value={selectedCuisine} 
          onChange={handleCuisineChange}
          className="cuisine-select"
          aria-label="Filter by cuisine"
        >
          <option value="">All Cuisines</option>
          {cuisines.map((cuisine) => (
            <option key={cuisine} value={cuisine}>
              {cuisine}
            </option>
          ))}
        </select>

        <button 
          onClick={clearFilters} 
          className="clear-btn"
          aria-label="Clear all filters"
          disabled={!searchQuery.trim() && selectedCuisine === ""}
        >
          ✕ Clear Filters
        </button>
      </div>

      {/* Results info */}
      {(searchQuery || selectedCuisine) && (
        <div className="filter-info">
          {searchQuery 
            ? `📍 Search results for: "${searchQuery}" (${foodList.length} found)`
            : `🍽️ Showing ${selectedCuisine} cuisine (${foodList.length} found)`
          }
        </div>
      )}

      {/* Error Bar */}
      {hasError && (
        <div className="error-bar">
          <span>⚠️ {hasError}</span>
          <div className="error-bar-actions">
            <button onClick={handleRetry} className="error-bar-retry">Retry</button>
            <button onClick={closeError} className="error-bar-close" aria-label="Close error">✕</button>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Hint */}
      {foodList.length > 0 && (
        <div className="keyboard-hints">
          <small>💡 Tip: Just type to search (real-time with 500ms delay), <kbd>/</kbd> to focus, <kbd>Esc</kbd> to close modal</small>
        </div>
      )}

      <div className="food-grid">
        {/* Show skeletons while loading */}
        {isLoading && foodList.length === 0 && (
          Array.from({ length: itemsPerPage }).map((_, idx) => (
            <div key={`skeleton-${idx}`} className="food-card skeleton-card">
              <div className="food-image skeleton-image"></div>
              <div className="food-info">
                <div className="skeleton-title"></div>
                <div className="skeleton-category"></div>
              </div>
            </div>
          ))
        )}

        {/* Show actual food cards */}
        {foodList.map((food) => (
          <div 
            key={food.id} 
            className="food-card"
            onClick={() => handleFoodClick(food)}
            role="button"
            tabIndex={0}
            onKeyPress={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                handleFoodClick(food);
              }
            }}
          >
            <div className="food-image">
              {food.isDirect ? (
                <img src={food.image} alt={food.name} />
              ) : (
                food.image
              )}
            </div>
            <div className="food-info">
              <h3>{food.name}</h3>
              <p className="category">{food.category}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {showEmptyState && (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <h3>No recipes found</h3>
          <p>
            {searchQuery 
              ? `No recipes found for "${searchQuery}". Try another search!`
              : `No recipes found for ${selectedCuisine} cuisine. Try a different cuisine!`
            }
          </p>
          <button onClick={clearFilters} className="search-btn">
            Clear Filters & Browse All
          </button>
        </div>
      )}

      {/* Modal */}
      {selectedFood && (
        <div className="modal-overlay" onClick={() => setSelectedFood(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button 
              className="modal-close"
              onClick={() => setSelectedFood(null)}
              aria-label="Close recipe details"
              title="Close (Press Esc)"
            >
              ✕
            </button>
            <div className="modal-image">
              {selectedFood.isDirect ? (
                <>
                  <img 
                    src={selectedFood.image} 
                    alt={selectedFood.name}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      const placeholder = e.target.parentElement?.querySelector('.error-placeholder');
                      if (placeholder) placeholder.style.display = 'flex';
                    }}
                  />
                  <div 
                    className="error-placeholder"
                    style={{ display: 'none' }}
                  >
                    🍽️
                  </div>
                </>
              ) : (
                <div style={{ fontSize: "100px" }}>{selectedFood.image}</div>
              )}
            </div>
            <div className="modal-details">
              <h2>{selectedFood.name}</h2>
              <p className="modal-category">
                <span className="badge">{selectedFood.category}</span>
              </p>

              {detailsLoading ? (
                <p style={{ textAlign: "center", color: "#667eea" }}>⏳ Loading recipe details...</p>
              ) : mealDetails ? (
                <>
                  {/* Area & Cuisine */}
                  <div className="meal-info-section">
                    <h4>🌍 Origin</h4>
                    <p>{mealDetails.strArea || "Unknown"}</p>
                  </div>

                  {/* Tags */}
                  {mealDetails.strTags && (
                    <div className="meal-info-section">
                      <h4>🏷️ Tags</h4>
                      <div className="tags">
                        {mealDetails.strTags.split(",").map((tag, idx) => (
                          <span key={idx} className="tag">
                            {tag.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Ingredients */}
                  <div className="meal-info-section">
                    <h4>📝 Ingredients</h4>
                    <div className="ingredients-list">
                      {getIngredients(mealDetails).length > 0 ? (
                        getIngredients(mealDetails).map((item, idx) => (
                          <div key={idx} className="ingredient-item">
                            <span className="ingredient-name">
                              {item.ingredient}
                            </span>
                            <span className="ingredient-measure">
                              {item.measure || "as needed"}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p style={{ color: "#999" }}>No ingredients information available</p>
                      )}
                    </div>
                  </div>

                  {/* Instructions */}
                  <div className="meal-info-section">
                    <h4>👨‍🍳 Instructions</h4>
                    <p className="instructions-text">
                      {mealDetails.strInstructions || "No instructions available"}
                    </p>
                  </div>

                  {/* Video & Source */}
                  <div className="meal-links">
                    {mealDetails.strYoutube && (
                      <a 
                        href={mealDetails.strYoutube} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="link-btn"
                      >
                        🎥 Watch Recipe Video
                      </a>
                    )}
                    {mealDetails.strSource && (
                      <a 
                        href={mealDetails.strSource} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="link-btn"
                      >
                        🔗 View Source
                      </a>
                    )}
                  </div>
                </>
              ) : (
                <div style={{ padding: "20px", backgroundColor: "#ffe0e0", borderRadius: "8px", color: "#d32f2f", textAlign: "center" }}>
                  <p>❌ Unable to load recipe details. Please try again.</p>
                  <button 
                    onClick={() => {
                      if (selectedFood) handleFoodClick(selectedFood);
                    }}
                    style={{
                      marginTop: "10px",
                      padding: "8px 16px",
                      backgroundColor: "#667eea",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    Retry
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>
            {foodList.length === 0 
              ? "🌍 Discovering delicious recipes..."
              : "📚 Loading more recipes..."}
          </p>
        </div>
      )}

      {hasError && foodList.length > 0 && (
        <div className="error-message">
          <p>⚠️ {hasError}</p>
        </div>
      )}

      {/* Back to Top Button */}
      {foodList.length > 0 && (
        <button 
          className="back-to-top" 
          onClick={scrollToTop}
          title="Back to top (press Ctrl+Home)"
        >
          ↑
        </button>
      )}
    </div>
  );
};

export default Food;
