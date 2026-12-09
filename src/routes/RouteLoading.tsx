export function RouteLoading() {
  return (
    <p role="status" className="flex items-center gap-2 font-semibold text-[#780909]">
      <span
        aria-hidden="true"
        className="size-4 rounded-full border-2 border-[#e95206]/30 border-t-[#e95206] motion-safe:animate-spin"
      />
      Cargando…
    </p>
  )
}
