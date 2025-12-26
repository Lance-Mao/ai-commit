import { exec } from 'child_process';
import { promisify } from 'util';
import * as vscode from 'vscode';

const execAsync = promisify(exec);

export class GitService {
  /**
   * Get the Git repository root directory
   */
  async getRepositoryRoot(): Promise<string> {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders) {
      throw new Error('No workspace folder open');
    }

    const cwd = workspaceFolders[0].uri.fsPath;
    try {
      const { stdout } = await execAsync('git rev-parse --show-toplevel', { cwd });
      return stdout.trim();
    } catch (error) {
      throw new Error('Not a git repository');
    }
  }

  /**
   * Check if there are staged changes
   */
  async hasStagedChanges(repoRoot: string): Promise<boolean> {
    try {
      const { stdout } = await execAsync('git diff --cached --name-only', {
        cwd: repoRoot
      });
      return stdout.trim().length > 0;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get the diff of staged changes
   */
  async getStagedDiff(repoRoot: string): Promise<string> {
    try {
      const { stdout } = await execAsync(
        'git diff --cached --unified=3',
        {
          cwd: repoRoot,
          maxBuffer: 1024 * 1024 * 10 // 10MB buffer
        }
      );
      return stdout;
    } catch (error: any) {
      throw new Error(`Failed to get staged diff: ${error.message}`);
    }
  }

  /**
   * Get the list of staged files and statistics
   */
  async getStagedFilesSummary(repoRoot: string): Promise<{
    files: string[];
    stats: { additions: number; deletions: number };
  }> {
    try {
      const { stdout } = await execAsync(
        'git diff --cached --numstat',
        { cwd: repoRoot }
      );

      const lines = stdout.trim().split('\n').filter(l => l);
      let additions = 0;
      let deletions = 0;
      const files: string[] = [];

      lines.forEach(line => {
        const [add, del, file] = line.split('\t');
        additions += parseInt(add) || 0;
        deletions += parseInt(del) || 0;
        files.push(file);
      });

      return { files, stats: { additions, deletions } };
    } catch (error: any) {
      throw new Error(`Failed to get staged files summary: ${error.message}`);
    }
  }
}
