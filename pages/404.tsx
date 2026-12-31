import Head from "next/head";

export default function NotFoundPage() {
  return (
    <>
      <Head>
        <title>Page not found | Srinivas Jewellery &amp; Works · Wanaparthy</title>
        <meta name="robots" content="noindex" />
      </Head>
      <main className="empty">
        <small>404</small>
        <h1>Page not found</h1>
        <p>
          This page or design could not be found. ఈ పేజీ లేదా నమూనా అందుబాటులో
          లేదు.
        </p>
        <div className="actions" style={{ justifyContent: "center" }}>
          <a className="btn" href="/en">
            Go to Home
          </a>
          <a className="lineLink" href="/en/catalogue">
            Browse Catalogue
          </a>
          <a className="lineLink" href="/te">
            తెలుగు ముఖపుట
          </a>
        </div>
      </main>
    </>
  );
}
