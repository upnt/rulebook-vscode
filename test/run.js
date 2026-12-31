const path = require("path");
const { runTests } = require("@vscode/test-electron");
runTests({
  vscodeExecutablePath: process.env.VSCODE,
  extensionDevelopmentPath: path.resolve(__dirname, ".."),
  extensionTestsPath: path.resolve(__dirname, "suite.js"),
  launchArgs: [process.argv[2], "--disable-extensions", "--no-sandbox", "--disable-gpu", "--user-data-dir", process.argv[3]],
}).catch((e) => { console.error(e); process.exit(1); });
