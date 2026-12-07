import Link from "next/link";

// Landing page for graders: team, sections and repo links (final submission).
const TEAM = [
  { name: "Paturi Siva Sathvik", section: "02" },
  { name: "Tejas Shivaprasad", section: "02" },
  { name: "Venkata Sai Teja Dhulipudi", section: "02" },
];

const LINKS = [
  { label: "Frontend GitHub", href: "https://github.com/sivasathvik/kambaz-pazza-next-js", id: "wd-frontend-repo" },
  { label: "Backend GitHub", href: "https://github.com/sivasathvik/kambaz-pazza-server", id: "wd-backend-repo" },
  { label: "Frontend (live)", href: "https://kambaz-pazza-next-js.vercel.app", id: "wd-frontend-live" },
  { label: "Backend (live)", href: "https://kambaz-pazza-server-d5qi.onrender.com", id: "wd-backend-live" },
];

export default function Kambaz() {
  return (
    <div id="wd-landing" className="max-w-2xl">
      <h1 className="mb-1 text-3xl font-semibold">Kambaz Pazza</h1>
      <p className="mb-6 text-neutral-600">CS5610 Web Development · Final Project</p>

      <h2 className="mb-2 text-xl font-semibold">Team</h2>
      <table id="wd-landing-team" className="mb-6 w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="py-2 pr-4">Name</th>
            <th className="py-2">Section</th>
          </tr>
        </thead>
        <tbody>
          {TEAM.map((m) => (
            <tr key={m.name} className="border-b border-neutral-200">
              <td className="py-2 pr-4">{m.name}</td>
              <td className="py-2">{m.section}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="mb-2 text-xl font-semibold">Repositories</h2>
      <ul id="wd-landing-links" className="mb-6 list-disc pl-6">
        {LINKS.map((l) => (
          <li key={l.id}>
            <a id={l.id} href={l.href} target="_blank" rel="noreferrer" className="text-blue-600 underline">
              {l.label}
            </a>
          </li>
        ))}
      </ul>

      <Link
        id="wd-landing-signin"
        href="/account/signin"
        className="inline-block rounded bg-blue-600 px-4 py-2 text-white"
      >
        Sign in to Kambaz
      </Link>
    </div>
  );
}
