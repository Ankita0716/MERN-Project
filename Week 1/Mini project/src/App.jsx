import { useState } from "react";
import postsData from "./data/posts.json";
import Header from "./components/Header";
import Hero from "./components/Hero";
import SearchBar from "./components/SearchBar";
import CategoryFilter from "./components/CategoryFilter";
import BlogList from "./components/BlogList";
import ArticleModal from "./components/ArticleModal";
import Footer from "./components/Footer";
import "./App.css";

const CATEGORIES = [
  "All",
  "Technology",
  "Lifestyle",
  "Education",
  "Programming",
  "Design",
];

function App() {
  // Search and category states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Optional lightweight reader modal state
  const [selectedPost, setSelectedPost] = useState(null);

  // Featured post pulled dynamically from JSON data
  const featuredPost = postsData.find((post) => post.featured) || postsData[0];

  // Calculate article count per category from posts.json
  const categoryCounts = CATEGORIES.reduce((counts, category) => {
    counts[category] =
      category === "All"
        ? postsData.length
        : postsData.filter((post) => post.category === category).length;
    return counts;
  }, {});

  // Combine category filter and case-insensitive search (title, author, excerpt)
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredPosts = postsData.filter((post) => {
    const matchesCategory =
      selectedCategory === "All" || post.category === selectedCategory;

    const matchesSearch =
      !normalizedQuery ||
      post.title.toLowerCase().includes(normalizedQuery) ||
      post.author.toLowerCase().includes(normalizedQuery) ||
      post.excerpt.toLowerCase().includes(normalizedQuery);

    return matchesCategory && matchesSearch;
  });

  const scrollToArticles = (force = false) => {
    const articlesEl = document.getElementById("articles");
    if (!articlesEl) return;
    const rect = articlesEl.getBoundingClientRect();
    if (force || rect.top > 220 || rect.top < -120) {
      articlesEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleQuickSearchChange = (value) => {
    const isStartingSearch = !searchQuery.trim() && value.trim().length > 0;
    setSearchQuery(value);
    if (isStartingSearch) {
      scrollToArticles(false);
    }
  };

  const handleQuickSearchSubmit = () => {
    scrollToArticles(true);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
  };

  const handleSelectAllArticles = () => {
    setSelectedCategory("All");
  };

  return (
    <div className="blog-app">
      <Header
        searchQuery={searchQuery}
        onSearchChange={handleQuickSearchChange}
        onSearchSubmit={handleQuickSearchSubmit}
        onClearSearch={handleClearSearch}
        onSelectAllArticles={handleSelectAllArticles}
      />

      <main>
        <Hero
          featuredPost={featuredPost}
          onReadPost={setSelectedPost}
          totalCount={postsData.length}
        />

        <section id="articles" className="articles-section" aria-labelledby="articles-heading">
          <div className="container">
            <div className="articles-header">
              <div>
                <span className="section-label">Latest Archive</span>
                <h2 id="articles-heading" className="section-heading">
                  Explore Articles
                </h2>
              </div>

              <SearchBar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onClearSearch={handleClearSearch}
              />
            </div>

            <CategoryFilter
              categories={CATEGORIES}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              categoryCounts={categoryCounts}
            />

            <BlogList
              posts={filteredPosts}
              totalCount={postsData.length}
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              onResetFilters={handleResetFilters}
              onReadMore={setSelectedPost}
            />
          </div>
        </section>
      </main>

      <Footer
        categories={CATEGORIES}
        onSelectCategory={setSelectedCategory}
      />

      <ArticleModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
      />
    </div>
  );
}

export default App;
