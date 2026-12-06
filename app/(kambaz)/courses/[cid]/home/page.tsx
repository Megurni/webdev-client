import ModuleList from "../modules/ModuleList";


export default async function Home({ params }: { params: Promise<{ cid: string }> }) {
  const { cid } = await params;
  return (
    <div id="wd-home" className="flex gap-4">
      <div className="min-w-0 flex-1"><ModuleList cid={cid} /></div>

    </div>
  );
}
