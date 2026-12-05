import type { LucideIcon } from "lucide-react";

function PageHeading({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <div className="flex items-center gap-3 bg-white p-5 text-3xl font-medium text-principal">
      <Icon size={40} aria-hidden="true" className="shrink-0" />
      <h1>{title}</h1>
    </div>
  );
}

export default PageHeading;
