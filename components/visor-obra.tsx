import { cn } from "@/lib/utils";

/** Marco tipo visor de obra: esquinas marcadas y franjas de precaución. */
export function VisorObra({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[20px] border border-white/10 bg-asfalto",
        className,
      )}
    >
      {children}
      <span className="visor__esquina visor__esquina--tl" aria-hidden />
      <span className="visor__esquina visor__esquina--tr" aria-hidden />
      <span className="visor__esquina visor__esquina--bl" aria-hidden />
      <span className="visor__esquina visor__esquina--br" aria-hidden />
      <span className="hazard absolute inset-x-0 top-0 h-1.5" aria-hidden />
      <span className="hazard absolute inset-x-0 bottom-0 h-1.5" aria-hidden />
    </div>
  );
}
