export function UploadImagesPage() {
  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-head">
          <h3>Upload fundus images</h3>
          <p>Attach left-eye and right-eye images before submitting the case for review.</p>
        </div>

        <div className="upload-grid">
          <div className="upload-card">
            <h4>Left eye</h4>
            <p>Supported formats: JPG, PNG, TIFF</p>
            <button className="secondary-button" type="button">
              Select file
            </button>
          </div>
          <div className="upload-card">
            <h4>Right eye</h4>
            <p>Supported formats: JPG, PNG, TIFF</p>
            <button className="secondary-button" type="button">
              Select file
            </button>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-head">
          <h3>Submission checklist</h3>
        </div>
        <ul className="content-list">
          <li>At least one image uploaded</li>
          <li>Eye side metadata captured</li>
          <li>Case status still in draft</li>
          <li>Ready for submit transition</li>
        </ul>
      </section>
    </div>
  );
}
