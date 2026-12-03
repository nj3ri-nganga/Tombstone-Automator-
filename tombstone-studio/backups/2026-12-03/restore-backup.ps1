$ErrorActionPreference = 'Stop'
$parts = @(Get-ChildItem -LiteralPath $PSScriptRoot -File | Where-Object { $_.Name -match '^part-\d{3}$' } | Sort-Object Name)
if ($parts.Count -ne 30) { throw "Expected 30 backup pieces; found $($parts.Count). Download all files in this folder." }
$gzPath = Join-Path $PSScriptRoot 'tombstone-backup-joined.tmp.gz'
$jsonPath = Join-Path $PSScriptRoot 'tombstone-studio-backup-restored.json'
if ((Test-Path -LiteralPath $gzPath) -or (Test-Path -LiteralPath $jsonPath)) { throw 'A restore output already exists. Move it elsewhere before running again.' }
$output = [System.IO.File]::Open($gzPath, [System.IO.FileMode]::CreateNew)
try { foreach ($part in $parts) { $inputFile = [System.IO.File]::OpenRead($part.FullName); try { $inputFile.CopyTo($output) } finally { $inputFile.Dispose() } } } finally { $output.Dispose() }
if ((Get-FileHash -LiteralPath $gzPath -Algorithm SHA256).Hash.ToLowerInvariant() -ne '97a8f958a9721f5c6d07c2d5228ed361109de28cd86eaf8c624cebb4b73c98c8') { throw 'Backup pieces failed verification. Download them again.' }
$source = [System.IO.File]::OpenRead($gzPath)
$gzip = [System.IO.Compression.GZipStream]::new($source, [System.IO.Compression.CompressionMode]::Decompress)
$dest = [System.IO.File]::Open($jsonPath, [System.IO.FileMode]::CreateNew)
try { $gzip.CopyTo($dest) } finally { $dest.Dispose(); $gzip.Dispose(); $source.Dispose() }
if ((Get-FileHash -LiteralPath $jsonPath -Algorithm SHA256).Hash.ToLowerInvariant() -ne 'b8804d473c4dd6052e079ac743a0df9d72a3a61150b548b703fb40cac1056812') { throw 'Restored JSON failed verification; do not import it.' }
Remove-Item -LiteralPath $gzPath
Write-Host "Verified backup ready: $jsonPath"
