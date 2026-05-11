export function CreateCasePage() {
  return (
    <section className="panel">
      <div className="section-head">
        <h3>Create glaucoma screening case</h3>
        <p>Use this page to start a new draft case linked to an existing synthetic patient.</p>
      </div>

      <form className="form-grid two-column">
        <label>
          <span>Patient</span>
          <select defaultValue="P-0001">
            <option value="P-0001">P-0001</option>
            <option value="P-0002">P-0002</option>
            <option value="P-0003">P-0003</option>
          </select>
        </label>
        <label>
          <span>Assigned reviewer</span>
          <select defaultValue="reviewer_01">
            <option value="reviewer_01">reviewer_01</option>
            <option value="reviewer_02">reviewer_02</option>
          </select>
        </label>
        <label>
          <span>Dataset source</span>
          <select defaultValue="SYNTHETIC">
            <option value="SYNTHETIC">SYNTHETIC</option>
            <option value="PAPILA">PAPILA</option>
            <option value="USER_UPLOAD">USER_UPLOAD</option>
          </select>
        </label>
        <label>
          <span>AI prediction placeholder</span>
          <input defaultValue="Moderate Risk" type="text" />
        </label>
        <label>
          <span>AI confidence</span>
          <input defaultValue="0.78" step="0.01" type="number" />
        </label>
        <label>
          <span>Case notes</span>
          <textarea placeholder="Optional intake notes" rows={5} />
        </label>
        <button className="primary-button" type="button">
          Create draft case
        </button>
      </form>
    </section>
  );
}
