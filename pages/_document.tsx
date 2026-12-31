import {
  Html,
  Head,
  Main,
  NextScript,
  DocumentContext,
  default as Document,
} from "next/document";
export default class Doc extends Document<{ lang: string }> {
  static async getInitialProps(ctx: DocumentContext) {
    return {
      ...(await Document.getInitialProps(ctx)),
      lang: /^\/te(\/|\?|$)/.test(ctx.req?.url || "") ? "te" : "en",
    };
  }
  render() {
    return (
      <Html lang={this.props.lang}>
        <Head>
          <link rel="icon" href="/favicon.ico" sizes="any" />
          <link
            rel="icon"
            type="image/png"
            sizes="32x32"
            href="/favicon-32x32.png"
          />
          <link
            rel="icon"
            type="image/png"
            sizes="16x16"
            href="/favicon-16x16.png"
          />
          <link
            rel="apple-touch-icon"
            sizes="180x180"
            href="/apple-touch-icon.png"
          />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
