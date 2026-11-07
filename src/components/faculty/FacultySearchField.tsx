"use client";

import { useState, type KeyboardEvent } from "react";
import { useFacultySuggestions, type FacultySuggestion } from "@/lib/use-faculty-suggestions";

interface FacultySearchFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onPick: (faculty: FacultySuggestion) => void;
  placeholder?: string;
  /** Faculty already chosen, left out of the suggestions. */
  excludeSlugs?: readonly string[];
}

/** A text box that suggests faculty as you type. Works by mouse, touch and keyboard. */
export function FacultySearchField({
  id,
  label,
  value,
  onChange,
  onPick,
  placeholder,
  excludeSlugs = [],
}: FacultySearchFieldProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const suggestions = useFacultySuggestions(value).filter(
    (faculty) => !excludeSlugs.includes(faculty.slug),
  );
  const listId = `${id}-suggestions`;
  const showList = open && suggestions.length > 0;

  function pick(faculty: FacultySuggestion) {
    onPick(faculty);
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
    } else if (showList && event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (index + 1) % suggestions.length);
    } else if (showList && event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (index <= 0 ? suggestions.length - 1 : index - 1));
    } else if (showList && event.key === "Enter" && active >= 0) {
      event.preventDefault();
      pick(suggestions[active]);
    }
  }

  return (
    <div className="relative">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && active >= 0 ? `${id}-option-${active}` : undefined}
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className="input"
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label={`${label} suggestions`}
          className="absolute z-20 mt-1 max-h-72 w-full overflow-y-auto rounded border border-line bg-surface shadow-lg"
        >
          {suggestions.map((faculty, index) => (
            <li
              key={faculty.slug}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={index === active}
              // Keeps focus in the text box, so the list is still open when the click lands.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => pick(faculty)}
              className={`cursor-pointer px-3 py-2 ${index === active ? "bg-surface-2" : "hover:bg-surface-2"}`}
            >
              <span className="block truncate text-sm font-bold text-ink">{faculty.name}</span>
              <span className="block truncate text-[13px] text-ink-3">{faculty.department}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
