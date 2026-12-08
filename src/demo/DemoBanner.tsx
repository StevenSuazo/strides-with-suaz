/**
 * DemoBanner.tsx: a notice that the app is running on sample data.
 *
 * Says changes aren't saved and offers an Exit demo button. It knows nothing
 * about storage: the parent decides what leaving the demo means (onExit).
 * role="status" makes screen readers announce it politely.
 */
export const DemoBanner = ({ onExit }: { onExit: () => void }) => (
  <div className="demo-banner" role="status">
    <p>{"Demo mode: changes aren't saved"}</p>
    <button type="button" onClick={onExit}>
      Exit demo
    </button>
  </div>
)
