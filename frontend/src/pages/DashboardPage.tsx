import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { caseApi, getApiErrorMessage } from "../api/client";
import type { ScreeningCase } from "../api/types";
import { useAuth } from "../auth/AuthContext";

function formatValue(value: string) {
  return value.replaceAll("_", " ");
}

export function DashboardPage() {
  const { user } = useAuth();
  const [cases, setCases] = useState<ScreeningCase[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCases = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await caseApi.list();
      setCases(response.content);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to load cases."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    caseApi
      .list()
      .then((response) => {
        if (active) {
          setCases(response.content);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError, "Unable to load cases."));
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const metrics = useMemo(
    () => [
      { label: "Total cases", value: cases.length },
      { label: "Draft", value: cases.filter((item) => item.status === "DRAFT").length },
      {
        label: "Awaiting review",
        value: cases.filter((item) => item.status === "AWAITING_MEDICAL_REVIEW").length
      },
      {
        label: "Under review",
        value: cases.filter((item) => item.status === "UNDER_MEDICAL_REVIEW").length
      },
      {
        label: "Escalated",
        value: cases.filter((item) => item.status === "ESCALATED").length
      }
    ],
    [cases]
  );

  return (
    <div className="page-stack">
      <section className="panel hero-panel">
        <div>
          <p className="eyebrow">Welcome back</p>
          <h3>{user?.displayName}</h3>
          <p className="section-copy">
            This dashboard is connected to the Spring Boot API. AI review and medical queues will
            appear here as their backend phases are implemented.
          </p>
        </div>
      </section>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
          <button className="text-button" onClick={() => void loadCases()} type="button">
            Try again
          </button>
        </div>
      )}

      <section className="metric-grid" aria-label="Case metrics">
        {metrics.map((metric) => (
          <article className="metric-card" key={metric.label}>
            <span>{metric.label}</span>
            <strong>{isLoading ? "—" : metric.value}</strong>
          </article>
        ))}
      </section>

      <section className="panel">
        <div className="section-head section-head-row">
          <div>
            <h3>Screening cases</h3>
            <p>Cases currently visible to your role.</p>
          </div>
          <button
            aria-label="Refresh cases"
            className="secondary-button icon-button"
            disabled={isLoading}
            onClick={() => void loadCases()}
            type="button"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="empty-state" aria-live="polite">
            <div className="loading-spinner" />
            <p>Loading cases…</p>
          </div>
        ) : cases.length === 0 ? (
          <div className="empty-state">
            <h4>No cases yet</h4>
            <p>Clinic Staff can create the first synthetic patient and draft screening case.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Patient</th>
                  <th>Status</th>
                  <th>Required sign-off</th>
                  <th>Reviewer</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.caseCode}</strong></td>
                    <td>{item.patient.patientCode}</td>
                    <td><span className="status-pill">{formatValue(item.status)}</span></td>
                    <td>{formatValue(item.requiredSignoffRank)}</td>
                    <td>{item.currentReviewer?.displayName ?? "Unassigned"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
