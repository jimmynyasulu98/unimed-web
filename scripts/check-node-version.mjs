const [major, minor, patch] = process.versions.node.split(".").map(Number);
const current = `v${major}.${minor}.${patch}`;

if (major < 20 || (major === 20 && minor < 9)) {
  console.error(
    [
      `Unsupported Node.js ${current}.`,
      "This Next.js project expects Node.js >=20.9.0.",
      "Install/switch to a current Node.js version, then run `npm install` and `npm run dev` again."
    ].join("\n")
  );
  process.exit(1);
}
