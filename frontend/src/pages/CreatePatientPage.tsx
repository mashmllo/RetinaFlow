export function CreatePatientPage() {
  return (
    <section className="panel">
      <div className="section-head">
        <h3>Create synthetic patient</h3>
        <p>Clinic staff can register a safe demo record before opening a screening case.</p>
      </div>

      <form className="form-grid two-column">
        <label>
          <span>Patient code</span>
          <input defaultValue="P-0004" type="text" />
        </label>
        <label>
          <span>Age</span>
          <input defaultValue="52" type="number" />
        </label>
        <label>
          <span>Sex</span>
          <select defaultValue="F">
            <option value="F">F</option>
            <option value="M">M</option>
          </select>
        </label>
        <label>
          <span>Notes</span>
          <textarea placeholder="Optional synthetic patient notes" rows={5} />
        </label>
        <button className="primary-button" type="button">
          Create patient
        </button>
      </form>
    </section>
  );
}
