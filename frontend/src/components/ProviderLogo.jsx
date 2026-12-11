export default function ProviderLogo({ provider }) {
  const name = (provider || "").toLowerCase();

  if (name === "uber") {
    return (
      <div className="provider-logo uber" title="Uber">
        <span>Uber</span>
      </div>
    );
  }

  if (name === "ola") {
    return (
      <div className="provider-logo ola" title="Ola">
        <span className="ola-dot" />
        <span>OLA</span>
      </div>
    );
  }

  return (
    <div className="provider-logo rapido" title="Rapido">
      <span>Rapido</span>
    </div>
  );
}
