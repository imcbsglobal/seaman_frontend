function Container() {
  return (
    <g strokeLinejoin="round">
      <path fill="#c5e0f1" d="M26 33 91 9l38 15-65 26Z" />
      <path fill="#548bb6" d="m26 33 38 17v47L26 79Z" />
      <path fill="#8ebcdf" d="m64 50 65-26v46L64 97Z" />
      <path fill="none" stroke="#ddecf7" strokeWidth="2" d="m26 33 38 17 65-26M64 50v47" />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`translate(${69 + 5 * i}, ${52 - 2 * i})`}>
          <path stroke="#5081a9" strokeWidth="2.5" d="M0 0v38"/>
          <path stroke="#d2e6f8" d="M1.5 0v38"/>
        </g>
      ))}
      <g transform="matrix(1 .46 0 1 29 38)">
        <rect width="31" height="38" fill="#34638e" stroke="#b7dcf7" />
        <path stroke="#719dc1" strokeWidth="3" d="M4 3v32M12 3v32M19 3v32M27 3v32" />
        <path stroke="#cde6f9" strokeWidth="1.5" d="M8 0v38M23 0v38M16 0v38M4 24h8m7 0h8" />
      </g>
      <path fill="#f8cf78" d="m107 66 15-6v6l-15 6Z" />
    </g>
  );
}

function Document({ invoice }) {
  return (
    <g strokeLinejoin="round">
      <g transform="matrix(1 -.19 0 1 46 20)">
        <rect x="-8" y="4" width="59" height="76" rx="5" fill="currentColor" opacity=".22"/>
        <path d="M4 0h38l17 17v55q0 4-4 4H4q-4 0-4-4V4q0-4 4-4Z" fill="white" stroke="currentColor" strokeWidth="2"/>
        <path d="M42 0v14q0 3 3 3h14Z" fill="currentColor" />
        <path d="M11 17h19" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/>
        <path d="M11 31h36M11 40h36M11 49h25M11 62h15" stroke="currentColor" opacity=".45" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      {invoice ? (
        <g>
          <circle cx="104" cy="72" r="21" fill="#11635e" />
          <circle cx="104" cy="69" r="21" fill="currentColor" stroke="white" strokeWidth="2" />
          <path d="m94 69 7 7 13-14" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" />
        </g>
      ) : (
        <g transform="translate(117 26) rotate(37)">
          <rect width="14" height="59" rx="3" fill="currentColor" />
          <path d="M0 59h14L7 74Z" fill="#ffc98b"/>
          <path d="M4 68h6l-3 6Z" fill="#492338"/>
          <path d="M0 9h14" stroke="white" strokeWidth="4"/>
          <path d="M3 12v47" stroke="white" opacity=".4" strokeWidth="3"/>
          <path d="M12 12v47" stroke="#79141d" opacity=".6" strokeWidth="4"/>
        </g>
      )}
    </g>
  );
}

export default function MetricIllustration({ type }) {
  return (
    <svg className="dash-art" viewBox="0 0 158 110" aria-hidden="true">
      <ellipse cx="80" cy="93" rx="52" ry="7" fill="currentColor" opacity=".12" />
      <path d="M15 61h10m-5-5v10M134 40h8m-4-4v8M118 87h6m-3-3v6" stroke="currentColor" opacity=".55" strokeWidth="2" strokeLinecap="round" />
      {type === "booking" ? <Container /> : <Document invoice={type === "invoice"} />}
    </svg>
  );
}
