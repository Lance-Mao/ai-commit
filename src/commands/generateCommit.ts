import * as vscode from 'vscode';
import { GitService } from '../services/gitService';
import { AIServiceFactory } from '../services/aiService';
import { getConfig } from '../utils/config';

export async function generateCommitMessageCommand() {
  try {
    // Get Git extension
    const gitExtension = vscode.extensions.getExtension('vscode.git');
    if (!gitExtension) {
      throw new Error('Git extension not found');
    }

    const git = gitExtension.isActive
      ? gitExtension.exports
      : await gitExtension.activate();

    // Get Git API
    const api = git.getAPI(1);
    if (api.repositories.length === 0) {
      vscode.window.showErrorMessage('No Git repository found');
      return;
    }

    // Use the first repository
    const repository = api.repositories[0];

    // Check if there are staged changes
    const stagedChanges = repository.state.indexChanges;
    if (stagedChanges.length === 0) {
      vscode.window.showWarningMessage('No staged changes found. Please stage files first.');
      return;
    }

    // Show progress
    await vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: 'Generating commit message...',
      cancellable: false
    }, async (progress) => {
      try {
        // Get staged diff
        const gitService = new GitService();
        const repoRoot = repository.rootUri.fsPath;

        progress.report({ increment: 20, message: 'Reading staged changes...' });

        const diff = await gitService.getStagedDiff(repoRoot);
        const summary = await gitService.getStagedFilesSummary(repoRoot);

        // Check diff size
        const config = getConfig();
        const maxSize = config.maxDiffSize || 50000;

        if (diff.length > maxSize) {
          const action = await vscode.window.showWarningMessage(
            `Diff size (${diff.length} chars) exceeds limit (${maxSize} chars). This may result in high API costs.`,
            'Continue Anyway',
            'Cancel'
          );
          if (action !== 'Continue Anyway') {
            return;
          }
        }

        progress.report({ increment: 30, message: 'Analyzing changes with AI...' });

        // Call AI service
        const aiService = AIServiceFactory.create();
        const commitMessage = await aiService.generateCommitMessage(diff, {
          files: summary.files,
          additions: summary.stats.additions,
          deletions: summary.stats.deletions
        });

        progress.report({ increment: 40, message: 'Filling commit message...' });

        // Fill into SCM input box
        repository.inputBox.value = commitMessage;

        progress.report({ increment: 10, message: 'Done!' });

        vscode.window.showInformationMessage('Commit message generated successfully!');
      } catch (error: any) {
        throw error;
      }
    });

  } catch (error: any) {
    vscode.window.showErrorMessage(`Failed to generate commit message: ${error.message}`);
  }
}
