type Props = {
  score: number;
};

function getScoreColor(score: number): string {
  if (score >= 80) return "bg-success";
  if (score >= 60) return "bg-info";
  return "bg-warning";
}

export function MatchScoreBar({ score }: Props) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1 w-24 overflow-hidden rounded-full bg-border">
        <div
          className={`h-full rounded-full ${getScoreColor(score)}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="text-sm font-medium text-text-primary">{score}%</span>
    </div>
  );
}
