# Build an upload ZIP without repository metadata, archives, or maintenance tools.
$ErrorActionPreference = 'Stop'
$repositoryPath = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$archivePath = Join-Path $repositoryPath ('legacy/upload-motive-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.zip')
$manifestPath = Join-Path $repositoryPath 'legacy/upload-manifest.txt'
$files = @(Get-ChildItem -LiteralPath $repositoryPath -Force -File | Where-Object {
    $_.Name -eq '.htaccess' -or $_.Name -in @('robots.txt','llms.txt','sitemap.xml','site.webmanifest','favicon.ico') -or
    $_.Extension -in @('.html','.css','.js')
})
foreach ($directory in @('data','fonts','images')) {
    $files += @(Get-ChildItem -LiteralPath (Join-Path $repositoryPath $directory) -Recurse -File)
}
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$stream = [IO.File]::Open($archivePath, [IO.FileMode]::CreateNew)
$zip = New-Object IO.Compression.ZipArchive($stream, [IO.Compression.ZipArchiveMode]::Create)
$entries = @()
try {
    foreach ($file in $files) {
        if (!$file.FullName.StartsWith($repositoryPath + [IO.Path]::DirectorySeparatorChar)) { throw 'File outside repository refused' }
        $relativePath = $file.FullName.Substring($repositoryPath.Length + 1).Replace('\','/')
        if ($relativePath -match '(?i)(^|/)(legacy|\.git|\.github|scripts|tests|node_modules)(/|$)' -or $relativePath -match '(?i)\.(ps1|mjs|cjs|log|md|bak|zip)$') { throw "Nonpublic file refused: $relativePath" }
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$file.FullName,$relativePath,[IO.Compression.CompressionLevel]::Optimal) | Out-Null
        $entries += $relativePath
    }
} finally { $zip.Dispose(); $stream.Dispose() }
$entries | Sort-Object | Set-Content -LiteralPath $manifestPath
$verify = [IO.Compression.ZipFile]::OpenRead($archivePath)
try {
    if ($verify.Entries.Count -ne $entries.Count -or '.htaccess' -notin $verify.Entries.FullName) { throw 'Upload archive verification failed' }
    Write-Output "Verified $($verify.Entries.Count) files; .htaccess included; no legacy or Git files."
} finally { $verify.Dispose() }
Write-Output $archivePath
