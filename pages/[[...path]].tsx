import { deliveryBase } from "../cloud-media";
import Head from "next/head";
import type { GetServerSideProps } from "next";
import {
  brand,
  materials,
  categories,
  translate,
  Data,
  Product,
} from "../model";
import { origin, live, local, owner, read } from "../server";
import Storefront from "../components/Storefront";
import Admin from "../Admin";
import fs from "node:fs";
const routes = ["", "catalogue", "about", "services", "contact"];
type Props = {
  lang: string;
  path: string;
  base: string;
  index: boolean;
  media: string;
  wa: string;
  data: Data;
  rev: number;
  admin: boolean;
  fixture: boolean;
};
export const getServerSideProps: GetServerSideProps = async ({
  params,
  res,
  req,
}) => {
  res.setHeader("Cache-Control", "private, no-store");
  let parts = (params?.path || []) as string[],
    [lang, ...rest] = parts,
    path = rest.join("/"),
    admin = lang === "admin";
  if (!live || admin) res.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (!lang) return { redirect: { destination: "/en", permanent: false } };
  if (local && lang === "media" && /^[a-f0-9-]+-(480|1600)\.webp$/.test(path)) {
    try {
      let b = fs.readFileSync(".media/" + path);
      res.setHeader("Content-Type", "image/webp");
      res.end(b);
      return { props: {} };
    } catch {
      return { notFound: true };
    }
  }
  if (lang === "robots.txt") {
    res.setHeader("Content-Type", "text/plain");
    res.end(
      "User-agent: *\nDisallow: /" +
        (live
          ? "admin\nDisallow: /api/\nSitemap: " + origin + "/sitemap.xml"
          : ""),
    );
    return { props: {} };
  }
  if ((admin && path) || !["en", "te", "admin", "sitemap.xml"].includes(lang))
    return { notFound: true };
  let allowed = admin && (await owner(req.cookies.owner));
  let row =
    admin && !allowed
      ? { rev: 0, data: null }
      : await read(allowed ? req.cookies.owner : undefined);
  if (lang === "sitemap.xml") {
    res.setHeader("Content-Type", "application/xml");
    res.end(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        ["en", "te"]
          .flatMap((l) =>
            [...routes, ...row.data!.products.map((p) => "design/" + p.id)].map(
              (p) =>
                "<url><loc>" +
                origin +
                "/" +
                l +
                (p ? "/" + p : "") +
                "</loc></url>",
            ),
          )
          .join("") +
        "</urlset>",
    );
    return { props: {} };
  }
  if (
    !admin &&
    !routes.includes(path) &&
    !row.data?.products.some((p) => "design/" + p.id === path)
  )
    return { notFound: true };
  if (!admin && row.data) {
    delete row.data.library;
    row.data.garbage = [];
  }
  let e = process.env;
  return {
    props: {
      ...row,
      lang,
      path,
      admin,
      base: origin,
      index: live,
      fixture: local,
      media: local ? "" : deliveryBase(),
      wa: e.WHATSAPP || "919603842224",
    },
  };
};
export default function Page(props: Props) {
  let { lang, path, admin, data, base, index, wa, media } = props;
  if (admin)
    return (
      <>
        <Head>
          <title>Owner · Srinivas</title>
          <meta name="robots" content="noindex" />
        </Head>
        <Admin {...props} />
      </>
    );
  return <Storefront key={lang + path} {...props} />;
}
