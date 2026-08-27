import React from "react";
import type { CategoryConfig } from "../types/inventory";
import "./styles/CategoryNavigation.css";

interface CategoryNavigationProps {
  categories: CategoryConfig[];
  activeCategory: CategoryConfig | null;
  onCategoryChange: (category: CategoryConfig | null) => void;
}

/**
 * CategoryNavigation Component
 * 
 * Horizontal tab navigation for filtering machines by category.
 * Displays tabs for "All Machines" and each category.
 * Active tab is highlighted with styling.
 */
export const CategoryNavigation: React.FC<CategoryNavigationProps> = ({
  categories,
  activeCategory,
  onCategoryChange,
}) => {
  return (
    <div className="category-navigation">
      <div className="category-tabs">
        {/* "All Machines" tab */}
        <button
          className={`category-tab ${activeCategory === null ? "active" : ""}`}
          onClick={() => onCategoryChange(null)}
          title="Show all machines from all categories"
        >
          All Machines
        </button>

        {/* Category tabs */}
        {categories.map((category) => (
          <button
            key={category.id}
            className={`category-tab ${
              activeCategory?.id === category.id ? "active" : ""
            }`}
            onClick={() => onCategoryChange(category)}
            title={`Show machines in ${category.name} category (${category.groupCodes.join(", ")})`}
          >
            {category.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryNavigation;
