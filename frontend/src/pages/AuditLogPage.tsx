import { auditEvents } from "../data/mock";

export function AuditLogPage() {
  return (
    <section className="panel">
      <div className="section-head">
        <h3>Audit log</h3>
        <p>Track workflow events for case traceability and portfolio-quality domain modelling.</p>
      </div>

      <div className="timeline">
        {auditEvents.map((event) => (
          <div className="timeline-item" key={event}>
            <div className="timeline-dot" />
            <p>{event}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
