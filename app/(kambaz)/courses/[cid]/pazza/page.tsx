// P1. Q&A screen (default Pazza screen).
// key={cid} makes switching courses start from a clean state.
import QandA from "./QandA";

export default async function PazzaPage({ params }: { params: Promise<{ cid: string }> }) {
  const { cid } = await params;
  return <QandA key={cid} cid={cid} />;
}
