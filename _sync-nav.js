const fs = require("fs");
const path = require("path");

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (entry.name.endsWith(".html")) acc.push(full);
  }
  return acc;
}

function activeFor(file) {
  const rel = path.relative(__dirname, file).replace(/\\/g, "/");
  if (rel === "index.html") return "/";
  if (rel.startsWith("products") || rel.startsWith("logvey") || rel.startsWith("pressiq") || rel.startsWith("datagrave") || rel.startsWith("nova")) {
    return "/products/";
  }
  if (rel.startsWith("software")) return "/software/";
  if (rel.startsWith("garments")) return "/garments/";
  if (rel.startsWith("about")) return "/about/";
  if (rel.startsWith("contact")) return "/contact/";
  return "";
}

function navHtml(active) {
  const items = [
    ["/", "Home"],
    ["/products/", "Products"],
    ["/software/", "Software"],
    ["/garments/", "Garments"],
    ["/about/", "About"],
    ["/contact/", "Contact"],
  ];
  return items
    .map(([href, label]) => {
      const cls = href === active ? ' class="is-active"' : "";
      return `        <a href="${href}"${cls}>${label}</a>`;
    })
    .join("\n");
}

const footer = `          <li><a href="/products/">Products</a></li>
          <li><a href="/software/">Software</a></li>
          <li><a href="/garments/">Garments</a></li>
          <li><a href="/about/">About</a></li>
          <li><a href="/contact/">Contact</a></li>
          <li><a href="https://thepersonalstudio.co.uk">Garments site</a></li>`;

const contactFooter = `          <li><a href="mailto:info@thepersonalstudio.com">info@thepersonalstudio.com</a></li>
          <li><a href="mailto:hello@logvey.co.uk">hello@logvey.co.uk</a></li>
          <li><a href="mailto:hello@datagrave.co.uk">hello@datagrave.co.uk</a></li>`;

const files = walk(__dirname);
let count = 0;
for (const file of files) {
  let html = fs.readFileSync(file, "utf8");
  const before = html;
  const active = activeFor(file);

  html = html.replace(
    /<nav class="site-nav" id="primary-nav" aria-label="Primary navigation">[\s\S]*?<a class="button button--primary site-nav__cta"/,
    `<nav class="site-nav" id="primary-nav" aria-label="Primary navigation">\n${navHtml(active)}\n        <a class="button button--primary site-nav__cta"`
  );

  html = html.replace(
    /<h3>Navigation<\/h3>\s*<ul class="footer-links">[\s\S]*?<\/ul>/,
    `<h3>Navigation</h3>\n        <ul class="footer-links">\n${footer}\n        </ul>`
  );

  html = html.replace(
    /<h3>Contact<\/h3>\s*<ul class="footer-links">[\s\S]*?<\/ul>/,
    `<h3>Contact</h3>\n        <ul class="footer-links">\n${contactFooter}\n        </ul>`
  );

  html = html.replace(
    /Company website for software systems, digital products, and UK-facing garments coordination\./g,
    "UK software company. Products for regulated operations, custom systems, and UK-facing garments coordination."
  );

  if (html !== before) {
    fs.writeFileSync(file, html);
    count += 1;
    console.log("updated", path.relative(__dirname, file));
  }
}
console.log("nav files changed", count);

const mirrors = [
  "about",
  "contact",
  "cookie-policy",
  "garments",
  "privacy-policy",
  "products",
  "services",
  "software",
  "terms-of-service",
  "thank-you",
  "pagedrop",
  "pagedrop-preview",
  "pagedrop-start",
  "logvey",
  "pressiq",
  "datagrave",
  "nova",
];

for (const name of mirrors) {
  const src = path.join(__dirname, `${name}.html`);
  if (!fs.existsSync(src)) {
    console.log("skip missing", name);
    continue;
  }
  const destDir = path.join(__dirname, name);
  fs.mkdirSync(destDir, { recursive: true });
  fs.copyFileSync(src, path.join(destDir, "index.html"));
  console.log("mirrored", name);
}
