type TimelineItem = {
  id: string;
  title: string;
  meta: string;
  description?: string;
};

type TimelineProps = {
  items: TimelineItem[];
};

export function Timeline({ items }: TimelineProps) {
  return (
    <ol className="grid gap-0">
      {items.map((item, index) => (
        <li key={item.id} className="relative grid grid-cols-[1.5rem_1fr] gap-3">
          <div className="relative flex justify-center">
            <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-accent" />
            {index < items.length - 1 ? <span className="absolute top-5 h-full w-px bg-border" /> : null}
          </div>
          <div className="pb-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-sm font-semibold text-text">{item.title}</span>
              <span className="text-xs text-text-soft">{item.meta}</span>
            </div>
            {item.description ? <p className="mt-1 text-sm text-text-muted">{item.description}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

