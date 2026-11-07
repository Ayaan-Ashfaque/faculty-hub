import Link from "next/link";
import { Suspense } from "react";
import { PlusIcon } from "@/components/ui/icons";
import { Logo } from "./Logo";
import { MainNav, NavLinks } from "./MainNav";
import { SearchBox } from "./SearchBox";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";

export function SiteHeader() {
  return (
    <header>
      <div className="bg-page">
        <div className="wrap grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 py-3 md:grid-cols-[auto_minmax(0,1fr)_auto]">
          <Logo />
          <div className="col-span-2 row-start-2 mx-auto w-full max-w-2xl md:col-span-1 md:col-start-2 md:row-start-1">
            <SearchBox />
          </div>
          <div className="flex items-center justify-end gap-2 md:col-start-3">
            <Link href="/faculty/new" className="btn btn-primary">
              <PlusIcon />
              <span className="sr-only sm:not-sr-only">Add Faculty</span>
            </Link>
            <Suspense fallback={null}>
              <UserMenu />
            </Suspense>
            <ThemeToggle />
          </div>
        </div>
      </div>
      <nav aria-label="Main" className="bg-surface">
        <div className="wrap scroll-x">
          <Suspense fallback={<NavLinks />}>
            <MainNav />
          </Suspense>
        </div>
      </nav>
    </header>
  );
}
