$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'RandomChess.cs'
$out = Join-Path $PSScriptRoot 'RandomChess.exe'
$framework = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path $framework)) { $framework = Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe' }
if (-not (Test-Path $framework)) { throw 'Windows .NET Framework C# compiler not found.' }
& $framework /nologo /target:winexe /platform:anycpu /optimize+ /reference:System.Windows.Forms.dll "/out:$out" $source
if ($LASTEXITCODE -ne 0 -or -not (Test-Path $out)) { throw 'Desktop launcher build failed.' }
Write-Host "Created: $out"
