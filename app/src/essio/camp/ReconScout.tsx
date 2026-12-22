// The "scouting the other side" recon reticle — shared by EnemyCamp (before the
// wall opens) and EnemyScan (the no-battlefield path). Visual only, no logic.
export function ReconScout() {
  return (
    <div className="recon">
      <div className="recon-scope">
        <span className="recon-ring" />
        <span className="recon-cross recon-cross-h" />
        <span className="recon-cross recon-cross-v" />
        <span className="recon-center" />
        <span className="recon-beam" />
      </div>
      <p className="recon-text">
        scouting the other side<span className="blink">_</span>
      </p>
    </div>
  );
}
