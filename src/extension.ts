import * as vscode from 'vscode';
import { generateCommitMessageCommand } from './commands/generateCommit';
import { validateConfig } from './utils/config';

export function activate(context: vscode.ExtensionContext) {
  console.log('AI Commit Message Generator is now active');

  // Register the generate commit message command
  const generateCommand = vscode.commands.registerCommand(
    'aiCommit.generate',
    async () => {
      // Validate configuration
      const validation = validateConfig();
      if (!validation.valid) {
        const action = await vscode.window.showErrorMessage(
          validation.error!,
          'Open Settings'
        );
        if (action === 'Open Settings') {
          vscode.commands.executeCommand('workbench.action.openSettings', 'aiCommit');
        }
        return;
      }

      // Execute command
      await generateCommitMessageCommand();
    }
  );

  context.subscriptions.push(generateCommand);

  // Optional: Listen for configuration changes
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration(e => {
      if (e.affectsConfiguration('aiCommit')) {
        console.log('AI Commit configuration changed');
      }
    })
  );
}

export function deactivate() {
  // Cleanup resources
}
