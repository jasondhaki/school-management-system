export function DetailItem({
  label,
  value,
  className,
}: {
  label: string;
  value?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm whitespace-pre-wrap">
        {value || value === 0 ? value : <span className="text-muted-foreground">—</span>}
      </p>
    </div>
  );
}
