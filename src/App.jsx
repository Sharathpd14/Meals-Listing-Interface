import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "https://api.freeapi.app/api/v1/public/meals?page=1&limit=12";

export default function App() {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");

  const fetchMeals = async (search = "") => {
    setLoading(true);
    setError("");
    try {
      const url = search
        ? `https://api.freeapi.app/api/v1/public/meals?page=1&limit=12&query=${encodeURIComponent(search)}`
        : API_URL;

      const response = await fetch(url, {
        headers: { accept: "application/json" },
      });

      const data = await response.json();

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Failed to fetch meals");
      }

      setMeals(data?.data?.data || []);
    } catch (err) {
      setError(err.message || "Fetch failed");
      setMeals([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeals();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchMeals(searchText);
  };

  return (
    <main className="app">
      <div className="container">
        <header className="hero">
          <div>
            <p className="hero-kicker">Meals API</p>
            <h1 className="hero-title">Meals Listing</h1>
            <p className="hero-subtitle">
              Browse meals in a clean card layout with search support.
            </p>
          </div>

          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search meal..."
              className="search-input"
            />
            <button type="submit" className="search-btn">Search</button>
          </form>
        </header>

        {!loading && !error && (
          <div className="results-meta">
            <p>
              Showing <strong>{meals.length}</strong> meal{meals.length !== 1 ? "s" : ""}
              {searchText.trim() ? (
                <>
                  {" "}
                  for <span className="query-pill">{searchText.trim()}</span>
                </>
              ) : null}
            </p>
          </div>
        )}

        {loading && (
          <div className="state-card">
            <div className="spinner" />
            <p>Loading delicious meals...</p>
          </div>
        )}

        {error && !loading && <div className="state-card error">❌ {error}</div>}

        {!loading && !error && meals.length === 0 && (
          <div className="state-card">🍽️ No meals found. Try another search.</div>
        )}

        {!loading && meals.length > 0 && (
          <section className="meal-grid">
            {meals.map((meal) => {
              const ingredients = getIngredients(meal);
              const visibleIngredients = ingredients.slice(0, 4);

              return (
                <article key={meal.idMeal || meal.id} className="meal-card">
                  <img src={meal.strMealThumb} alt={meal.strMeal} className="meal-image" />
                  <div className="meal-body">
                    <div className="badges">
                      {meal.strCategory && <span className="badge badge-category">{meal.strCategory}</span>}
                      {meal.strArea && <span className="badge badge-area">{meal.strArea}</span>}
                    </div>

                    <h2 className="meal-title">{meal.strMeal}</h2>
                    <p className="meal-text">{meal.strInstructions}</p>

                    <p className="section-title">Ingredients</p>
                    <ul className="ingredients">
                      {visibleIngredients.map((item, index) => (
                        <li key={index}>• {item}</li>
                      ))}
                      {ingredients.length > 4 && <li>• +{ingredients.length - 4} more</li>}
                    </ul>

                    <div className="card-actions">
                      {meal.strYoutube ? (
                        <a
                          href={meal.strYoutube}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-link primary"
                        >
                          Watch Video
                        </a>
                      ) : (
                        <span />
                      )}

                      {meal.strSource && (
                        <a
                          href={meal.strSource}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-link"
                        >
                          Full Recipe
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}

function getIngredients(meal) {
  const items = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredient && ingredient.trim()) {
      items.push(`${measure && measure.trim() ? measure.trim() + " " : ""}${ingredient.trim()}`);
    }
  }
  return items;
}