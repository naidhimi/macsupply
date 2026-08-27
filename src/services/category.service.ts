import api from "./api";

export interface Category {
  id: string;
  name: string;
  groupCodes: string[];
  icon?: string;
}

/**
 * Fetch categories dari backend
 * Categories dynamically dari database berdasarkan process groups di mastermcn
 */
export async function getCategories(): Promise<Category[]> {
  try {
    const response = await api.get("/api/categories");
    return response.data.data || [];
  } catch (error) {
    console.error("Error fetching categories:", error);
    // Fallback ke default categories jika error
    return [
      { id: "building", name: "Building", groupCodes: ["RTB"], icon: "🏭" },
      { id: "curing", name: "Curing", groupCodes: ["RTC"], icon: "🔥" },
      { id: "material1", name: "Material 1", groupCodes: ["RTE", "RTL"], icon: "📦" },
      { id: "material2", name: "Material 2", groupCodes: ["RBG", "RBF", "RSC"], icon: "📊" },
    ];
  }
}
