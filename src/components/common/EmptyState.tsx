import React from "react";
import "./styles/EmptyState.css";

interface EmptyStateProps {
  hasCategory?: boolean;
  hasSearch?: boolean;
  categoryName?: string;
  searchQuery?: string;
}

/**
 * EmptyState Component
 * 
 * Displays appropriate messaging when no machines are found.
 * Shows contextual messages based on active filters.
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  hasCategory = false,
  hasSearch = false,
  categoryName = "",
  searchQuery = "",
}) => {
  let title = "No machines found";
  let description = "";

  if (hasCategory && hasSearch) {
    title = "No machines found";
    description = `No machines match the category "${categoryName}" and search "${searchQuery}". Try clearing your filters.`;
  } else if (hasCategory) {
    title = `No machines in ${categoryName}`;
    description = `There are no machines in the ${categoryName} category at this time.`;
  } else if (hasSearch) {
    title = "No machines found";
    description = `No machines match your search for "${searchQuery}". Try different keywords.`;
  }

  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="64"
          height="64"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
          <path d="M12 6v4m0 4v4" />
        </svg>
      </div>

      <h2 className="empty-state-title">{title}</h2>

      {description && (
        <p className="empty-state-description">{description}</p>
      )}

      <div className="empty-state-actions">
        <p className="empty-state-hint">
          Try adjusting your filters or search terms
        </p>
      </div>
    </div>
  );
};

export default EmptyState;
