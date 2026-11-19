export interface ActivityItem {
  id: string;
  title: string;
  timestamp: string;
  type: "search" | "research";
}

interface RecentActivityProps {
  activities: ActivityItem[];
}

export function RecentActivity({ activities }: RecentActivityProps) {
  const getDotColor = (type: ActivityItem["type"]) =>
    type === "search" ? "bg-info-medium" : "bg-success";

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-xs">
      <h3 className="text-base font-semibold text-text-primary">Recent Activity</h3>
      <div className="relative mt-6 flex-1">
        {activities.length === 0 ? (
          <p className="py-8 text-center text-sm text-text-muted">
            No recent job activity yet.
          </p>
        ) : (
          activities.map((item, index) => {
            const isLast = index === activities.length - 1;
            const dotColor = getDotColor(item.type);

            return (
              <div key={item.id} className="relative flex items-start gap-4 pb-6 last:pb-0">
                {!isLast && (
                  <div
                    className="absolute left-[5px] top-3 bottom-0 w-[1.5px] bg-border-light"
                    aria-hidden="true"
                  />
                )}
                <div
                  className={`relative z-10 mt-1 h-3 w-3 shrink-0 rounded-full ${dotColor} ring-4 ring-surface`}
                  aria-hidden="true"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-text-primary">
                    {item.title}
                  </span>
                  <span className="mt-0.5 text-xs text-text-muted">
                    {item.timestamp}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
