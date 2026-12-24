"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { SearchBar } from "@/components/search-bar";

/**
 * Compact header search bar that navigates to the Students directory with `?q=`.
 */
export function DashboardSearchForm({ className }: { className?: string }) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");

  const handleSubmit = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      router.push("/tutor/students");
      return;
    }
    router.push(`/tutor/students?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <SearchBar
      value={query}
      onValueChange={setQuery}
      onSubmit={handleSubmit}
      placeholder="Search students, batches..."
      ariaLabel="Search students and batches"
      className={className}
    />
  );
}
