import Image from "next/image";

export function Preview({ path, title }: { path: string; title: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-foreground/5 p-1.5 sm:p-3">
      {["", "-dark"].map((suffix) => (
        <Image
          key={suffix}
          src={`/img/landing/${path}${suffix}.webp`}
          width={1920}
          height={1040}
          unoptimized
          alt={title}
          className={
            suffix
              ? "hidden w-full rounded-xl dark:block"
              : "w-full rounded-xl dark:hidden"
          }
        />
      ))}
    </div>
  );
}
