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
  const windowOffset = 300;
  const itemsPerPage = 20;

  // Create a cache to store fetched data
  const cacheRef = React.useRef({});

  useEffect(() => {
    if (!isLoading) return;
    
    const fetchFood = async () => {
      try {
        // Use letters a-z to fetch different meals from TheMealDB
        // This gives us access to a large dataset
        const letters = 'abcdefghijklmnopqrstuvwxyz';
        const startLetter = letters[(page - 1) % letters.length];
        
        // Check if we've already fetched this letter
        if (!cacheRef.current[startLetter]) {
          const response = await fetch(
            `https://www.themealdb.com/api/json/v1/1/search.php?f=${startLetter}`
          );
          
          if (!response.ok) {
            throw new Error("Failed to fetch meals from API");
          }
          
          const data = await response.json();
          cacheRef.current[startLetter] = data.meals || [];
        }

        const meals = cacheRef.current[startLetter];
        
        if (!meals || meals.length === 0) {
          throw new Error("No more meals available");
        }

        // Calculate pagination
        const startIdx = ((page - 1) % meals.length);
        const newMeals = [];
        
        for (let i = 0; i < itemsPerPage && startIdx + i < meals.length; i++) {
          const meal = meals[startIdx + i];
          newMeals.push({
            id: meal.idMeal,
            name: meal.strMeal,
            category: meal.strCategory || "Food",
            image: meal.strMealThumb,
            isDirect: true // Flag to show this is direct meal data
          });
        }

        if (newMeals.length === 0) {
          throw new Error("No more items to load");
        }

        updateFoodList((prevList) => [...prevList, ...newMeals]);
        setIsLoading(false);
        setPage(prev => prev + 1);
      } catch (error) {
        setIsLoading(false);
        setHasError(error.message);
      }
    };
    
    fetchFood();
  }, [isLoading, page]);

  // Fetch detailed meal information when a meal is selected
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

  const handleRetry = () => {
    setHasError(false);
    setIsLoading(true);
  };

  if (foodList.length === 0 && hasError && !isLoading) {
    return (
      <div className="error-container">
        <div className="error-content">
          <h2>⚠️ Oops! Something went wrong</h2>
          <p>{hasError}</p>
          <button className="retry-btn" onClick={handleRetry}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="food-container">
      <div className="food-grid">
        {foodList.map((food) => (
          <div 
            key={food.id} 
            className="food-card"
            onClick={() => handleFoodClick(food)}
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

      {/* Modal */}
      {selectedFood && (
        <div className="modal-overlay" onClick={() => setSelectedFood(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button 
              className="modal-close"
              onClick={() => setSelectedFood(null)}
            >
              ✕
            </button>
            <div className="modal-image">
              {selectedFood.isDirect ? (
                <img src={selectedFood.image} alt={selectedFood.name} />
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
                <p style={{ textAlign: "center", color: "#667eea" }}>Loading details...</p>
              ) : mealDetails ? (
                <>
                  {/* Area & Cuisine */}
                  <div className="meal-info-section">
                    <h4>🌍 Origin</h4>
                    <p>{mealDetails.strArea}</p>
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
                      {getIngredients(mealDetails).map((item, idx) => (
                        <div key={idx} className="ingredient-item">
                          <span className="ingredient-name">
                            {item.ingredient}
                          </span>
                          <span className="ingredient-measure">
                            {item.measure}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Instructions */}
                  <div className="meal-info-section">
                    <h4>👨‍🍳 Instructions</h4>
                    <p className="instructions-text">
                      {mealDetails.strInstructions}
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
                <p>Unable to load details</p>
              )}
            </div>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading delicious food items...</p>
        </div>
      )}

      {hasError && foodList.length > 0 && (
        <div className="error-message">
          <p>{hasError}</p>
        </div>
      )}
    </div>
  );
};

export default Food;
