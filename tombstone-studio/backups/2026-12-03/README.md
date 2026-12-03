# Tombstone Studio workspace backup — December 3, 2026

This is the workspace snapshot supplied on December 3, 2026. It contains 251 saved tombstones, 263 company entries with logos, and the other workspace settings in the uploaded backup.

This folder is in a **public GitHub repository**. Anyone can access these files. It is a point-in-time backup; changes made on the website later are not automatically sent to GitHub.

The backup is split into 30 pieces because GitHub limits the size of individual files. To reconstruct it on Windows:

1. Download the repository as a ZIP (GitHub: Code → Download ZIP), then extract the ZIP.
2. Open this folder and open PowerShell in it.
3. Run: `powershell -ExecutionPolicy Bypass -File .\restore-backup.ps1`
4. The script verifies the pieces and creates `tombstone-studio-backup-restored.json` in this folder.
5. Open Tombstone Studio and use **Restore** to select that JSON file. Restore replaces the current workspace; download a fresh backup first if needed.

Original JSON SHA-256: b8804d473c4dd6052e079ac743a0df9d72a3a61150b548b703fb40cac1056812
Compressed archive SHA-256: 97a8f958a9721f5c6d07c2d5228ed361109de28cd86eaf8c624cebb4b73c98c8
