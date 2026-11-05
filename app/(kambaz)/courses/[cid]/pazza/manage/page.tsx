// P1. Manage Class Screen (MCS). The tabs come from manage/layout.tsx.
import Link from "next/link";

export default async function ManageClassPage({ params }: { params: Promise<{ cid: string }> }) {
  const { cid } = await params;
  return (
    <div id="wd-pazza-manage-class">
      <h2 className="mb-2 text-2xl font-semibold">Manage Class</h2>
      <p>
        Choose a tab above. To add, rename or delete folders, open{" "}
        <Link href={`/courses/${cid}/pazza/manage/folders`} className="text-[#3e6d9c] underline">
          Manage Folders
        </Link>
        .
      </p>
    </div>
  );
}
