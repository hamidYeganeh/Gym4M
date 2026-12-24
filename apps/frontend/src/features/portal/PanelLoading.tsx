export default function PanelLoading() {
  return (
    <div
      role="status"
      className="min-h-dvh grid place-content-center justify-items-center gap-4"
    >
      <img
        src="/icon.png"
        alt=""
        width={72}
        height={72}
        className="animate-pulse rounded-2xl"
      />
      <strong className="text-xl">Gym4Me</strong>
      <span className="text-sm">در حال بارگذاری…</span>
    </div>
  );
}
