// Runs inside VS Code (see run.js) on a copy of rulebook's Python example: diagnostics on open and while
// typing, fixing as formatting, and fixing on save through editor.codeActionsOnSave.
const vscode = require("vscode");
const path = require("path");
const assert = require("assert");

function waitFor(pred, ms = 30000) {
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    const tick = () => {
      const v = pred();
      if (v) return resolve(v);
      if (Date.now() - t0 > ms) return reject(new Error("timed out"));
      setTimeout(tick, 200);
    };
    tick();
  });
}

const show = (ds) => ds.map((d) => `${d.range.start.line + 1}:${d.range.start.character + 1} [${d.code}] ${d.message}`);

exports.run = async function () {
  const root = vscode.workspace.workspaceFolders[0].uri.fsPath;
  const uri = vscode.Uri.file(path.join(root, "src", "app.py"));
  const doc = await vscode.workspace.openTextDocument(uri);
  const editor = await vscode.window.showTextDocument(doc);
  const diags = () => vscode.languages.getDiagnostics(uri);

  const onOpen = await waitFor(() => (diags().length >= 4 ? diags() : null));
  console.log("on open:", show(onOpen));
  assert(onOpen.some((d) => d.source === "Ruff" && d.code === "F401"));

  // Diagnostics follow the buffer while typing, without saving.
  await editor.edit((b) => b.insert(new vscode.Position(0, 0), "import sys\n"));
  const typed = await waitFor(() => (diags().some((d) => d.message.includes("`sys` imported but unused")) ? diags() : null));
  console.log("after typing (unsaved):", show(typed));
  assert(doc.isDirty);

  // Formatting comes from the project's formatter (ruff format).
  const edits = await vscode.commands.executeCommand("vscode.executeFormatDocumentProvider", uri, { tabSize: 4, insertSpaces: true });
  assert(edits && edits.length > 0, "formatting edits");
  await editor.edit((b) => edits.forEach((e) => b.replace(e.range, e.newText)));
  assert(doc.getText().includes('return "hello, " + name'));
  console.log("after formatting:", JSON.stringify(doc.getText()));

  // Fixing on save (ruff's fix-all removes the unused imports), then only the type errors are left.
  await vscode.workspace.getConfiguration("editor").update("codeActionsOnSave", { "source.fixAll.rulebook": "explicit" }, vscode.ConfigurationTarget.Workspace);
  await doc.save();
  assert.strictEqual(doc.lineAt(0).text, "def greet(name: str) -> str:", "fixed before saving");
  const saved = await waitFor(() => {
    const d = diags();
    return d.length > 0 && d.every((x) => x.source === "basedpyright") ? d : null;
  });
  console.log("after save:", show(saved));
};
