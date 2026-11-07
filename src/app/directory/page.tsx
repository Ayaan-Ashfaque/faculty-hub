import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";
import { LoginBenefits } from "@/components/auth/LoginBenefits";
import { DirectoryList } from "@/components/directory/DirectoryList";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { getCurrentUser } from "@/lib/auth";
import { listDirectory } from "@/lib/data";
import { getDirectoryPhones } from "@/lib/directory-phones";

export const metadata: Metadata = {
  title: "Faculty directory",
  description: "Faculty email addresses and phone numbers for VIT Bhopal students.",
  // Personal contact details must stay out of search engines.
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 50;
const MAX_QUERY_LENGTH = 80;

function firstValue(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

async function DirectoryContent({ searchParams }: Pick<PageProps<"/directory">, "searchParams">) {
  const params = await searchParams;
  const query = firstValue(params.q).trim().slice(0, MAX_QUERY_LENGTH);
  const pageNumber = Number(firstValue(params.page));
  const page = Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;

  const result = await listDirectory(query, page, PAGE_SIZE);
  const user = await getCurrentUser();
  // Read here, per visitor and uncached. Signed-out visitors never receive a number.
  const phones = user ? await getDirectoryPhones(result.items.map((entry) => entry.id)) : null;

  function hrefFor(target: number): string {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (target > 1) next.set("page", String(target));
    const text = next.toString();
    return text ? `/directory?${text}` : "/directory";
  }

  return (
    <>
      <Form action="/directory" role="search" className="mt-4 flex max-w-xl gap-2">
        <label htmlFor="directory-search" className="sr-only">
          Search by name, department or email
        </label>
        <input
          id="directory-search"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Search by name, department or email"
          className="input min-w-0 flex-1"
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </Form>

      <div className="mt-3">
        {user ? (
          <p className="text-sm text-ink-2">Please contact faculty respectfully and during working hours.</p>
        ) : (
          <LoginBenefits next="/directory" />
        )}
      </div>

      {user && phones === null && (
        <p role="alert" className="mt-3 rounded bg-danger-bg px-3 py-2 text-sm font-bold text-danger">
          Phone numbers could not be loaded. Please try again.
        </p>
      )}

      {result.items.length === 0 ? (
        <div className="mt-4">
          <EmptyState title={query ? `No results for "${query}"` : "The directory is empty"}>
            {query ? "Try part of the name, or check the spelling." : "Check back soon."}
          </EmptyState>
        </div>
      ) : (
        <>
          <DirectoryList entries={result.items} signedIn={user !== null} phones={phones} />
          <Pagination page={page} total={result.total} pageSize={PAGE_SIZE} hrefFor={hrefFor} />
        </>
      )}
    </>
  );
}

export default function DirectoryPage({ searchParams }: PageProps<"/directory">) {
  return (
    <div className="wrap py-6">
      <h1 className="text-[28px] font-bold leading-tight text-ink">Faculty directory</h1>
      <p className="mt-2 text-sm text-ink-2">Official email addresses and phone numbers for faculty.</p>
      <Suspense fallback={<p role="status" className="mt-4 text-sm text-ink-2">Loading the directory...</p>}>
        <DirectoryContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
