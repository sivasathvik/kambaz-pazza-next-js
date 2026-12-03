"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/labs", id: "wd-home-link", label: "Home", match: (p: string) => p === "/labs" },
  { href: "/labs/lab1", id: "wd-lab1-link", label: "Lab 1", match: (p: string) => p.endsWith("/lab1") || p.includes("/lab1/") },
  { href: "/labs/lab2", id: "wd-lab2-link", label: "Lab 2", match: (p: string) => p.includes("/lab2") },
  { href: "/labs/lab3", id: "wd-lab3-link", label: "Lab 3", match: (p: string) => p.includes("/lab3") },
  { href: "/labs/lab4", id: "wd-lab4-link", label: "Lab 4", match: (p: string) => p.includes("/lab4") },
  { href: "/labs/lab5", id: "wd-lab5-link", label: "Lab 5", match: (p: string) => p.includes("/lab5") },
  { href: "/labs/lab6", id: "wd-lab6-link", label: "Lab 6", match: (p: string) => p.includes("/lab6") },
  { href: "/", id: "wd-kambaz-link", label: "Kambaz", match: () => false },
  { href: "https://kambaz.dev/book/ch3", id: "wd-book-ch3-link", label: "Book Ch3", match: () => false },
  { href: "https://webdev-client.vercel.app/book/ch1#intro", id: "wd-toc-book-link", label: "Chapter 1", match: () => false },
  { href: "https://github.com/sivasathvik", id: "wd-github-link", label: "My GitHub", match: () => false },
  { href: "https://github.com/sivasathvik/kambaz-next-js", id: "wd-github", label: "Kambaz GitHub", match: () => false },
  { href: "https://github.com/sivasathvik/webdev-server", id: "wd-server-github-link", label: "Server GitHub", match: () => false },
  { href: "https://kambaz-server-a6-txq2.onrender.com", id: "wd-render-link", label: "Render API", match: () => false },
] as const;

const baseClass = "inline-block rounded px-2 py-0.5 text-blue-600 hover:underline";
const activeClass = "inline-block rounded px-2 py-0.5 bg-blue-600 text-white no-underline";

export default function TOC() {
  const pathname = usePathname() ?? "";
  return (
    <>
      <div id="wd-toc-signature">
        <b>Paturi Siva Sathvik</b>
        <br />
        <i>Build it, break it, fix it.</i>
      </div>
      <ul id="wd-toc" className="flex flex-col gap-1 list-none p-0">
        {LINKS.map((link) => {
          const active = link.match(pathname);
          return (
            <li key={link.id}>
              <Link
                href={link.href}
                id={link.id}
                className={active ? activeClass : baseClass}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
