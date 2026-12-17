const SORT_OPTIONS = [
  { value: "deadline", label: "마감임박순" },
  { value: "recent", label: "최신등록순" },
] as const;

export type GiftSortBy = (typeof SORT_OPTIONS)[number]["value"];

interface FilterBarProps {
  categories: string[];
  activeCategory: string;
  onCategoryChange?: (category: string) => void;
  sortBy: GiftSortBy;
  onSortChange?: (sort: GiftSortBy) => void;
}

export function FilterBar({
  categories = [],
  activeCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
}: FilterBarProps) {
  return (
    <div className="filter-bar">
      {categories.map((c) => (
        <span
          key={c}
          className={`filter-chip${c === activeCategory ? " active" : ""}`}
          onClick={() => onCategoryChange?.(c)}
        >
          {c}
        </span>
      ))}
      <select
        className="sort-select"
        value={sortBy}
        onChange={(e) => onSortChange?.(e.target.value as GiftSortBy)}
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
