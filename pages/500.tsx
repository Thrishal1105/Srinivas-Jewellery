import Head from "next/head";

export default function ErrorPage() {
  return (
    <>
      <Head>
        <title>Something went wrong | Srinivas Jewellery &amp; Works</title>
        <meta name="robots" content="noindex" />
      </Head>
      <main className="empty">
        <h1>We couldn’t load this page</h1>
        <p>దయచేసి మళ్లీ ప్రయత్నించండి.</p>
        <div className="actions" style={{ justifyContent: "center" }}>
          <button className="btn" onClick={() => location.reload()}>
            Try again
          </button>
          <a className="lineLink" href="/en">
            Go to Home
          </a>
        </div>
      </main>
    </>
  );
}
