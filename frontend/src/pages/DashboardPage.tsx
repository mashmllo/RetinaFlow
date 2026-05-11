import { dashboardMetrics, caseQueue } from "../data/mock";

export function DashboardPage() {
  return (
    <div className="page-stack">
      <section className="panel hero-panel">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h3>Monitor screening operations at a glance</h3>
          <p className="section-copy">
            This page is the operational landing view for admins and reviewers. Hook the cards to
            `/api/dashboard/*` as those endpoints expand.
          </p>
        </div>
      </section>

      <section className="metric-grid">
        {dashboardMetrics.map((metric) => (
          <article className="metric-card" key={metric.label}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
          </article>
        ))}
      </section>

      <section className="panel">
        <div className="section-head">
          <h3>Reviewer queue</h3>
          <p>Submitted and in-progress cases.</p>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Case</th>
                <th>Patient</th>
                <th>Status</th>
                <th>Reviewer</th>
                <th>AI signal</th>
              </tr>
            </thead>
            <tbody>
              {caseQueue.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.patientCode}</td>
                  <td>{item.status}</td>
                  <td>{item.reviewer}</td>
                  <td>{item.aiSignal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
