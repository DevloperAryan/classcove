"use client";

import * as React from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface SearchBarProps {
  id?: string;
  name?: string;
  value: string;
  onValueChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  onFilterClick?: () => void;
  filterActive?: boolean;
  filterLabel?: string;
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Pill search bar with accessible clear and optional filter trigger buttons.
 */
export function SearchBar({
  id,
  name = "q",
  value,
  onValueChange,
  onSubmit,
  onFilterClick,
  filterActive = false,
  filterLabel = "Filter results",
  placeholder = "Search...",
  ariaLabel = "Search",
  disabled = false,
  className,
}: SearchBarProps) {
  const reactId = React.useId();
  const inputId = id ?? reactId;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.(value);
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        "flex min-h-12 w-full items-center gap-1 rounded-full border border-outline/60 bg-surface pr-1.5 pl-4 text-on-surface shadow-card transition-shadow duration-[var(--duration-state-change)] focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/25",
        disabled && "pointer-events-none bg-surface-subtle opacity-60",
        className
      )}
    >
      <Search
        className="size-5 shrink-0 text-on-surface-muted"
        aria-hidden="true"
      />
      <input
        id={inputId}
        name={name}
        type="search"
        value={value}
        disabled={disabled}
        aria-label={ariaLabel}
        placeholder={placeholder}
        onChange={(event) => onValueChange(event.target.value)}
        className="min-h-11 w-full min-w-0 bg-transparent px-2 text-base text-on-surface outline-none placeholder:text-on-surface-muted disabled:cursor-not-allowed md:text-body-md [&::-webkit-search-cancel-button]:hidden"
      />

      {value.length > 0 && !disabled && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onValueChange("")}
          aria-label="Clear search"
          className="text-on-surface-muted hover:text-on-surface"
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      )}

      {onFilterClick && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          onClick={onFilterClick}
          aria-label={filterLabel}
          className={cn(
            "relative text-on-surface-muted hover:text-on-surface",
            filterActive && "bg-surface-subtle text-on-surface"
          )}
        >
          <SlidersHorizontal className="size-5" aria-hidden="true" />
          {filterActive && (
            <span
              aria-hidden="true"
              className="absolute top-2.5 right-2.5 size-2 rounded-full bg-progress-mint ring-2 ring-surface"
            />
          )}
        </Button>
      )}
    </form>
  );
}
