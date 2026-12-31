# rulebook for VS Code

VS Code support for [rulebook](https://github.com/upnt/rulebook): one language server that runs the
servers the project declares (`rulebook.toml`), for what is correct, and the servers you declare once
for all projects, for comfort.

This extension only starts `rulebook lsp`.

## Requirements

`rulebook` in `PATH` (`go install github.com/upnt/rulebook/cmd/rulebook@latest`). Another path can be
set with `rulebook.path`.

## Use

Diagnostics follow the document as you type. To fix and format on save:

```json
"editor.codeActionsOnSave": { "source.fixAll.rulebook": "explicit" },
"editor.formatOnSave": true
```

## Development

```sh
npm ci
npm run compile
```

`test/run.js` runs `test/suite.js` inside VS Code. The extension is not published yet.
