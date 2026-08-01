const steps = ["Base resume", "Job details", "Tailor"];

export function Progress({ current }: { current: number }) {
  return (
    <nav className="progress" aria-label="Resume tailoring progress">
      {steps.map((label, index) => {
        const number = index + 1;
        const state = number < current ? "complete" : number === current ? "active" : "";
        return (
          <div className={`progress-step ${state}`} key={label} aria-current={number === current ? "step" : undefined}>
            <span className="progress-number">{number < current ? "✓" : number}</span>
            <span>{label}</span>
            {index < steps.length - 1 && <span className="progress-line" />}
          </div>
        );
      })}
    </nav>
  );
}
