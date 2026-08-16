import { useState } from "react";
import { Link } from "react-router-dom";
import { getApiErrorMessage, patientApi } from "../api/client";
import type { Patient } from "../api/types";

export function CreatePatientPage() {
  const [syntheticName, setSyntheticName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [sex, setSex] = useState("");
  const [notes, setNotes] = useState("");
  const [createdPatient, setCreatedPatient] = useState<Patient | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setCreatedPatient(null);
    try {
      const patient = await patientApi.create({
        syntheticName: syntheticName.trim(),
        dateOfBirth: dateOfBirth || null,
        sex: sex || null,
        notes: notes.trim() || null
      });
      setCreatedPatient(patient);
      setSyntheticName("");
      setDateOfBirth("");
      setSex("");
      setNotes("");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to create the patient."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="panel">
      <div className="section-head">
        <h3>Create synthetic patient</h3>
        <p>The backend generates the patient code and records the authenticated creator.</p>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {createdPatient && (
        <div className="alert alert-success" role="status">
          <div>
            <strong>{createdPatient.patientCode} created</strong>
            <span>{createdPatient.syntheticName} is ready for a screening case.</span>
          </div>
          <Link
            className="inline-link"
            to={`/cases/new?patientId=${encodeURIComponent(createdPatient.id)}`}
          >
            Create case
          </Link>
        </div>
      )}

      <form className="form-grid two-column" onSubmit={handleSubmit}>
        <label>
          <span>Synthetic patient name</span>
          <input
            maxLength={120}
            onChange={(event) => setSyntheticName(event.target.value)}
            placeholder="e.g. Demo Patient 04"
            required
            type="text"
            value={syntheticName}
          />
        </label>
        <label>
          <span>Date of birth</span>
          <input
            max={new Date().toISOString().slice(0, 10)}
            onChange={(event) => setDateOfBirth(event.target.value)}
            type="date"
            value={dateOfBirth}
          />
        </label>
        <label>
          <span>Sex</span>
          <select onChange={(event) => setSex(event.target.value)} value={sex}>
            <option value="">Not specified</option>
            <option value="FEMALE">Female</option>
            <option value="MALE">Male</option>
            <option value="OTHER">Other</option>
            <option value="UNKNOWN">Unknown</option>
          </select>
        </label>
        <label className="full-width-field">
          <span>Notes</span>
          <textarea
            maxLength={4000}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Optional synthetic patient notes"
            rows={5}
            value={notes}
          />
        </label>
        <button className="primary-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Creating…" : "Create patient"}
        </button>
      </form>
    </section>
  );
}
