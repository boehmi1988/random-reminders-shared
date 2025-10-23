#!/usr/bin/env node

const { spawnSync } = require('child_process');
const readline = require('readline');

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const gitCmd = process.platform === 'win32' ? 'git.exe' : 'git';

const run = (command, args) => {
    const result = spawnSync(command, args, { stdio: 'inherit' });
    if (result.status !== 0) {
        process.exit(result.status ?? 1);
    }
};

const askCommitMessage = () =>
    new Promise((resolve) => {
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
        });

        rl.question('Commit message: ', (answer) => {
            rl.close();
            resolve(answer.trim());
        });
    });

(async () => {
    const message = await askCommitMessage();

    if (!message) {
        console.error('Commit message is required. Aborting.');
        process.exit(1);
    }

    run(npmCmd, ['run', 'build']);
    run(gitCmd, ['add', '.']);
    run(gitCmd, ['commit', '-m', message]);
    run(gitCmd, ['push']);
})().catch((error) => {
    console.error(error);
    process.exit(1);
});
