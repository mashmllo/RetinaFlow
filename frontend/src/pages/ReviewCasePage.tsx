export function ReviewCasePage() {
  return (
    <div className="page-stack">
      <section className="panel split-panel">
        <div>
          <div className="section-head">
            <h3>Patient summary</h3>
            <p>P-0001, 58, F</p>
          </div>
          <ul className="content-list">
            <li>Case ID: C-0001</li>
            <li>Status: UNDER_REVIEW</li>
            <li>Assigned reviewer: reviewer_01</li>
            <li>AI suggestion: High Risk</li>
          </ul>
        </div>

        <div className="image-preview-grid">
          <div className="image-placeholder">Left eye image</div>
          <div className="image-placeholder">Right eye image</div>
        </div>
      </section>

      <section className="panel">
        <div className="section-head">
          <h3>Reviewer grading form</h3>
          <p>Record CDR findings, suspicion, urgency, and notes.</p>
        </div>
        <form className="form-grid two-column">
          <label>
            <span>Left eye CDR</span>
            <input defaultValue="0.42" step="0.01" type="number" />
          </label>
          <label>
            <span>Right eye CDR</span>
            <input defaultValue="0.71" step="0.01" type="number" />
          </label>
          <label>
            <span>Glaucoma suspicion</span>
            <select defaultValue="HIGH">
              <option value="LOW">LOW</option>
              <option value="MODERATE">MODERATE</option>
              <option value="HIGH">HIGH</option>
              <option value="UNGRADABLE">UNGRADABLE</option>
            </select>
          </label>
          <label>
            <span>Referral urgency</span>
            <select defaultValue="URGENT">
              <option value="ROUTINE">ROUTINE</option>
              <option value="SEMI_URGENT">SEMI_URGENT</option>
              <option value="URGENT">URGENT</option>
              <option value="REPEAT_IMAGING">REPEAT_IMAGING</option>
            </select>
          </label>
          <label className="checkbox-row">
            <input defaultChecked type="checkbox" />
            <span>Asymmetry flag</span>
          </label>
          <label>
            <span>Reviewer notes</span>
            <textarea
              defaultValue="Enlarged optic cup in right eye. Specialist review recommended."
              rows={6}
            />
          </label>
          <button className="primary-button" type="button">
            Submit grade
          </button>
        </form>
      </section>
    </div>
  );
}
