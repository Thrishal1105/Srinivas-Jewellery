export default function ErrorPage() {
  return (
    <main className="empty">
      <h1>We couldn’t load this page</h1>
      <p>దయచేసి మళ్లీ ప్రయత్నించండి.</p>
      <button className="btn" onClick={() => location.reload()}>
        Try again
      </button>
    </main>
  );
}
