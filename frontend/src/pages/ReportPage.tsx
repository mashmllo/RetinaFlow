import { reportFields } from "../data/mock";

export function ReportPage() {
  return (
    <section className="panel">
      <div className="section-head">
        <h3>Screening report</h3>
        <p>Start with an HTML report view first. Add PDF export later.</p>
      </div>

      <div className="report-card">
        {reportFields.map(([label, value]) => (
          <div className="report-row" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
