"use client";

import { cn } from "./cn";
import Link from "next/link";
import React, { useContext, useState } from "react";
import { IconInbox, IconListCheck, IconMenu2, IconTerminal2, IconUsers } from "@tabler/icons-react";

import { AuthContext, LogoContext } from "@/app/providers";
import Button from "@/components/ui/button";
import Footer from "@/components/footer";
import { siteConfig } from "@/config/site";
import NavbarNotifications from "./navbar-notifications";
import User from "./navbar-user";

type NavKey = "tasks" | "submissions" | "classes" | "admin" | "about" | "help" | "changelog";

interface LayoutProps {
  children: React.ReactNode;
  active?: NavKey;
  wide?: boolean;
  background?: "white";
  readingWidth?: boolean;
}

const navItems: { key: NavKey; href: string; label: string; icon: React.ElementType; adminOnly?: boolean; teacherOnly?: boolean }[] = [
  { key: "tasks", href: "/tasks", label: "Uzdevumi", icon: IconListCheck },
  { key: "submissions", href: "/submissions", label: "Iesūtījumi", icon: IconInbox },
  { key: "classes", href: "/classes", label: "Klases", icon: IconUsers, teacherOnly: true },
  { key: "admin", href: "/admin", label: "Admin", icon: IconTerminal2, adminOnly: true },
];

const pageInner = "mx-auto flex h-12 w-full max-w-(--page-max) items-center gap-4 px-4";

const MobileNavigationModal = ({
  isOpen,
  onClose,
  items,
}: {
  isOpen: boolean;
  onClose: () => void;
  items: typeof navItems;
}) => (
  !isOpen ? null : (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 md:hidden print:hidden"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-md bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-divider px-4 py-3">
          <h2 className="text-base font-semibold">Navigācijas izvēlne</h2>
          <button
            className="rounded-md px-2 py-1 text-sm text-default-700 hover:bg-gray-100"
            onClick={onClose}
            type="button"
          >
            Aizvērt
          </button>
        </div>
        <div className="flex flex-col gap-6 px-8 py-6">
          {items.map((item) => (
            <Link
              key={item.key}
              className="flex items-center gap-2"
              href={item.href}
              onClick={onClose}
            >
              {React.createElement(item.icon, { size: 20, "aria-hidden": true })}
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
);

function Header({
  active,
  items,
  onMobileMenuOpen,
  readingWidth,
}: {
  active?: NavKey;
  items: typeof navItems;
  onMobileMenuOpen: () => void;
  readingWidth?: boolean;
}) {
  const logo = useContext(LogoContext);

  return (
    <header className="border-b-small border-divider bg-white print:hidden">
      <div className={cn(pageInner, readingWidth && "max-w-[calc(75ch+2rem)]")}>
        <Button
          aria-label="Izvēlne"
          className="md:hidden"
          icon={<IconMenu2 size={22} aria-hidden />}
          size="sm"
          variant="ghost"
          onClick={onMobileMenuOpen}
        />
        <Link
          aria-label={siteConfig.name}
          className="-ml-2 hidden h-full shrink-0 items-center px-2 md:flex"
          href="/tasks"
        >
          {logo}
        </Link>
        <nav className="hidden h-12 min-w-0 flex-1 items-stretch gap-5 md:flex">
          {items.map((item) => (
            <Link
              key={item.key}
              className={cn(
                "inline-flex items-center gap-1.5 border-b-[3px] text-sm",
                active === item.key
                  ? "border-[#0f62fe] font-medium text-default-900"
                  : "border-transparent text-default-600 hover:text-default-900",
              )}
              href={item.href}
            >
              {React.createElement(item.icon, { size: 18, "aria-hidden": true })}
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex min-w-0 items-center gap-1">
          <NavbarNotifications />
          <User />
        </div>
      </div>
    </header>
  );
}

const Layout: React.FC<LayoutProps> = ({ children, active, wide = false, background, readingWidth }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useContext(AuthContext);
  const userIsAdmin = user?.username === "admin";
  const items = navItems.filter(
    (item) =>
      (!item.adminOnly || userIsAdmin) &&
      (!item.teacherOnly || user?.is_teacher === true),
  );

  return (
    <>
      <MobileNavigationModal
        isOpen={isMobileMenuOpen}
        items={items}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      <div className={cn("flex min-h-screen flex-col print:min-h-0", background === "white" && "bg-white")}>
        <Header
          active={active}
          items={items}
          readingWidth={readingWidth}
          onMobileMenuOpen={() => setIsMobileMenuOpen(true)}
        />

        {wide ? (
          <div className="flex h-[calc(100vh-3rem)] min-h-0 flex-col overflow-hidden">
            {children}
          </div>
        ) : (
          <>
            <main className="mx-auto w-full max-w-(--page-max) flex-1 px-4 pb-8 min-h-[calc(100vh-3rem)] print:min-h-0 print:pb-0">
              {children}
            </main>
            <Footer readingWidth={readingWidth} />
          </>
        )}
      </div>
    </>
  );
};

export default Layout;
