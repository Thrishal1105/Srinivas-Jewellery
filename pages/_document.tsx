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
        <Head />
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
