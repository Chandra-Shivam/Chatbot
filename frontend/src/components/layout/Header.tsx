export default function Header({ title }: { title: string }) {
  return (
    <header className="h-14 flex items-center px-4 border-b border-slate-700 bg-slate-800">
      <h2 className="text-lg font-semibold">{title}</h2>
    </header>
  );
}
