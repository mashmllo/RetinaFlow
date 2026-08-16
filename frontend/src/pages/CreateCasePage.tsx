import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { caseApi, getApiErrorMessage, patientApi } from "../api/client";
import type { Patient, ScreeningCase } from "../api/types";

export function CreateCasePage() {
  const [searchParams] = useSearchParams();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState(searchParams.get("patientId") ?? "");
  const [createdCase, setCreatedCase] = useState<ScreeningCase | null>(null);
  const [isLoadingPatients, setIsLoadingPatients] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    patientApi
      .list()
      .then((response) => {
        if (!active) return;
        setPatients(response.content);
        setSelectedPatientId((current) => current || response.content[0]?.id || "");
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError, "Unable to load patients."));
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingPatients(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedPatientId) return;
    setIsSubmitting(true);
    setError(null);
    setCreatedCase(null);
    try {
      const screeningCase = await caseApi.create(selectedPatientId);
      setCreatedCase(screeningCase);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to create the screening case."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="panel">
      <div className="section-head">
        <h3>Create glaucoma screening case</h3>
        <p>Create a backend-persisted draft linked to an existing synthetic patient.</p>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {createdCase && (
        <div className="alert alert-success" role="status">
          <div>
            <strong>{createdCase.caseCode} created</strong>
            <span>
              Status: {createdCase.status}. Minimum sign-off: {createdCase.requiredSignoffRank.replaceAll("_", " ")}.
            </span>
          </div>
          <Link className="inline-link" to="/dashboard">View dashboard</Link>
        </div>
      )}

      {isLoadingPatients ? (
        <div className="empty-state" aria-live="polite">
          <div className="loading-spinner" />
          <p>Loading patients…</p>
        </div>
      ) : patients.length === 0 ? (
        <div className="empty-state">
          <h4>Create a patient first</h4>
          <p>A screening case must be linked to a synthetic patient.</p>
          <Link className="primary-button button-link" to="/patients/new">Create patient</Link>
        </div>
      ) : (
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>Patient</span>
            <select
              onChange={(event) => setSelectedPatientId(event.target.value)}
              required
              value={selectedPatientId}
            >
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.patientCode} — {patient.syntheticName}
                </option>
              ))}
            </select>
          </label>

          <div className="info-strip">
            The new case starts in <strong>DRAFT</strong> with a minimum sign-off rank of
            <strong> CONSULTANT</strong>. Asset upload and submission are the next integration phase.
          </div>

          <button className="primary-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Creating…" : "Create draft case"}
          </button>
        </form>
      )}
    </section>
  );
}
