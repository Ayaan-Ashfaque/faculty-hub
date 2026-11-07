import Form from "next/form";
import { SearchIcon } from "@/components/ui/icons";

export function SearchBox() {
  return (
    <Form action="/faculty" role="search" className="flex w-full">
      <label htmlFor="site-search" className="sr-only">
        Search faculty by name or department
      </label>
      <input
        id="site-search"
        name="q"
        type="search"
        placeholder="Search faculty by name or department"
        className="input min-w-0 flex-1 rounded-r-none border-r-0"
      />
      <button type="submit" aria-label="Search" className="btn btn-primary rounded-l-none px-4">
        <SearchIcon />
      </button>
    </Form>
  );
}
