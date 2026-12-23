import brandLogo from '../assests/ui-rpg/elucchi-logo.webp';
import bramblePortrait from '../assests/avatars/bramble/portrait.webp';

export function StartupScreen({ onRetry, exiting = false }: { onRetry: () => void; exiting?: boolean }) {
  return (
    <div className={`startup-screen${exiting ? ' is-exiting' : ''}`} role="status" aria-live="polite">
      <div className="startup-card">
        <img className="startup-logo" src={brandLogo} alt="எழுச்சி" fetchPriority="high" decoding="async" />
        <img className="startup-companion" src={bramblePortrait} alt="Bramble the fox companion" fetchPriority="high" decoding="async" />
        <p className="startup-message">Preparing your little world...</p>
        <div className="startup-progress" aria-label="Loading" role="progressbar">
          <span />
        </div>
        <button className="startup-retry" type="button" onClick={onRetry}>Reload Elucchi</button>
      </div>
    </div>
  );
}
