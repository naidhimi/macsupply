import { useEffect, useState } from "react";
import { getCategories, type Category } from "../services/category.service";
import "../styles/MachineCategory.css";

interface MachineCategoryProps {
  selectedCategory: string | null;
  onCategoryChange: (category: string | null) => void;
}

export default function MachineCategory({
  selectedCategory,
  onCategoryChange,
}: MachineCategoryProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true);
        const data = await getCategories();
        setCategories(data);
      } catch (error) {
        console.error("Failed to load categories:", error);
        // Fallback ke default jika error
        setCategories([
          { id: "building", name: "Building", groupCodes: ["RTB"] },
          { id: "curing", name: "Curing", groupCodes: ["RTC"] },
          { id: "material1", name: "Material 1", groupCodes: ["RTE", "RTL"] },
          { id: "material2", name: "Material 2", groupCodes: ["RBG", "RBF", "RSC"] },
        ]);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  if (loading) {
    return (
      <nav className="machine-category-nav">
        <div className="category-container">
          <div className="loading-categories">Loading categories...</div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="machine-category-nav">
      <div className="category-container">
        <button
          className={`category-item ${selectedCategory === null ? "active" : ""}`}
          onClick={() => onCategoryChange(null)}
        >
          All Machines
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            className={`category-item ${selectedCategory === category.id ? "active" : ""}`}
            onClick={() => onCategoryChange(category.id)}
            title={`Show machines in ${category.name} (${category.groupCodes.join(", ")})`}
          >
            {category.icon && <span className="category-icon">{category.icon}</span>}
            {category.name}
          </button>
        ))}
      </div>
    </nav>
  );
}

