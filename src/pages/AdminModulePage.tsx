export default function AdminModulePage({ title }: { title: string }) {
  return <section aria-label={title} className="w-full max-w-3xl rounded-3xl border border-[#e8cdb0] bg-[#fffcf8] p-6 text-[#351715] shadow-sm">
    <h1 className="text-2xl font-extrabold text-[#650910]">{title}</h1>
    <p className="mt-2">Este módulo está en preparación.</p>
  </section>
}
