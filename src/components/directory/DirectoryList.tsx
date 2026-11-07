import Link from "next/link";
import type { DirectoryEntry } from "@/lib/types";

const SIGN_IN_HREF = "/signin?next=/directory";

interface DirectoryListProps {
  entries: DirectoryEntry[];
  signedIn: boolean;
  /** Numbers by entry id. Only ever present for a signed-in student. */
  phones: Record<string, string> | null;
}

function Name({ entry }: { entry: DirectoryEntry }) {
  return entry.facultySlug ? (
    <Link href={`/faculty/${entry.facultySlug}`} className="font-bold text-ink hover:text-accent-ink">
      {entry.name}
    </Link>
  ) : (
    <span className="font-bold text-ink">{entry.name}</span>
  );
}

function Email({ email }: { email: string | null }) {
  if (!email) return <span className="text-ink-3">Not available</span>;

  return (
    <a href={`mailto:${email}`} className="link break-all font-normal">
      {email}
    </a>
  );
}

function Phone({ id, signedIn, phones }: { id: string; signedIn: boolean; phones: DirectoryListProps["phones"] }) {
  if (!signedIn) {
    return (
      <Link href={SIGN_IN_HREF} className="link font-normal">
        Sign in to view
      </Link>
    );
  }

  const numbers = (phones?.[id] ?? "")
    .split(",")
    .map((number) => number.trim())
    .filter(Boolean);
  if (numbers.length === 0) return <span className="text-ink-3">Not available</span>;

  return (
    <>
      {numbers.map((number) => (
        <a key={number} href={`tel:${number.replace(/\s/g, "")}`} className="link block font-normal">
          {number}
        </a>
      ))}
    </>
  );
}

export function DirectoryList({ entries, signedIn, phones }: DirectoryListProps) {
  const cell = "border-t border-line px-3 py-2 align-top";

  return (
    <>
      <div className="panel mt-4 hidden md:block">
        <table className="w-full text-sm">
          <caption className="sr-only">Faculty contact details</caption>
          <thead>
            <tr className="text-left text-ink-2">
              <th scope="col" className="px-3 py-2">Name</th>
              <th scope="col" className="px-3 py-2">Department</th>
              <th scope="col" className="px-3 py-2">Phone</th>
              <th scope="col" className="px-3 py-2">Email</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td className={cell}><Name entry={entry} /></td>
                <td className={`${cell} text-ink-2`}>{entry.department}</td>
                <td className={cell}><Phone id={entry.id} signedIn={signedIn} phones={phones} /></td>
                <td className={cell}><Email email={entry.email} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="mt-4 space-y-2 md:hidden">
        {entries.map((entry) => (
          <li key={entry.id} className="panel p-3 text-sm">
            <Name entry={entry} />
            <p className="text-ink-3">{entry.department}</p>
            <div className="mt-2">
              <Phone id={entry.id} signedIn={signedIn} phones={phones} />
            </div>
            <div className="mt-1">
              <Email email={entry.email} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
