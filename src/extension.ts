// The extension only starts `rulebook lsp`: the server reads the project's rulebook.toml and does
// the rest, so VS Code behaves exactly like every other editor that uses the same server.
import * as vscode from "vscode";
import { LanguageClient, LanguageClientOptions, ServerOptions } from "vscode-languageclient/node";

let client: LanguageClient | undefined;

async function start(): Promise<void> {
  const command = vscode.workspace.getConfiguration("rulebook").get<string>("path", "rulebook");
  const serverOptions: ServerOptions = { command, args: ["lsp"] };
  const clientOptions: LanguageClientOptions = {
    // Every file: the rules in rulebook.toml decide which files are checked and formatted.
    documentSelector: [{ scheme: "file", pattern: "**/*" }],
  };
  client = new LanguageClient("rulebook", "rulebook", serverOptions, clientOptions);
  await client.start();
}

async function stop(): Promise<void> {
  await client?.stop();
  client = undefined;
}

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  context.subscriptions.push(
    vscode.commands.registerCommand("rulebook.restart", async () => {
      await stop();
      await start();
    }),
    vscode.workspace.onDidChangeConfiguration(async (e) => {
      if (e.affectsConfiguration("rulebook.path")) {
        await stop();
        await start();
      }
    }),
  );
  await start();
}

export function deactivate(): Promise<void> {
  return stop();
}
