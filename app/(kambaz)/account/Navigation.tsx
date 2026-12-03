"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "../kambaz.css";
import { useAccountContext } from "./AccountContext";

const LABELS: Record<string, string> = {
  signin: "Signin",
  signup: "Signup",
  profile: "Profile",
};

export default function AccountNavigation() {
  const pathname = usePathname() ?? "";
  const { currentUser } = useAccountContext();
  const links = currentUser ? ["profile"] : ["signin", "signup"];
  return (
    <div id="wd-account-navigation" className="wd list-group rounded-none text-lg">
      {links.map((link) => {
        const href = `/account/${link}`;
        return (
          <Link
            key={link}
            href={href}
            id={`wd-account-${link}-link`}
            className={
              pathname === href
                ? "list-group-item active border-0"
                : "list-group-item border-0 text-red-600"
            }
          >
            {LABELS[link]}
          </Link>
        );
      })}
      {currentUser && currentUser.role === "ADMIN" && (
        <>
          <Link
            href="/account/users"
            id="wd-account-users-link"
            className={
              pathname.endsWith("users")
                ? "list-group-item border-0 font-semibold text-black"
                : "list-group-item border-0 text-red-600"
            }
          >
            Users
          </Link>
          <br />
        </>
      )}
    </div>
  );
}
