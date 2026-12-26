export default function PageHeader({ title, summary, action }) {
  return (
    <div className="page-header">
      <div className="page-header-copy">
        <h1>{title}</h1>
        {summary && <p className="page-summary">{summary}</p>}
      </div>
      {action && <div className="page-header-actions">{action}</div>}
    </div>
  );
}
