// The shared indicator in PageContent stays mounted as loading passes between sections.
export default function LoadingState({ children = "Loading…" }) {
  return <span data-page-loading="" role="status" className="sr-only">{children}</span>;
}
