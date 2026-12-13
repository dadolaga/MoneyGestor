[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [ValidateSet('Rebuild', 'Query', 'Explain', 'Path', 'Affected', 'Status', 'Open')]
    [string] $Action = 'Rebuild',
    [switch] $Offline,
    [switch] $Open,
    [Parameter(Position = 1, ValueFromRemainingArguments = $true)]
    [string[]] $Arguments
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$repoRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$stateRoot = Join-Path $repoRoot '.graphify'
$python = Join-Path $stateRoot 'venv/Scripts/python.exe'
$cli = Join-Path $stateRoot 'venv/Scripts/graphify.exe'
$output = Join-Path $stateRoot 'output'
$entryPage = Join-Path $output 'index.html'
$exitCode = 0
$savedEnvironment = @{}
$runStarted = [DateTime]::UtcNow.ToString('o')

function Invoke-Checked {
    param([string] $Executable, [string[]] $CommandArguments)
    # Windows PowerShell 5 turns redirected native stderr into ErrorRecords.
    # Graphify/uv write ordinary progress and warnings there; use the exit code.
    $ErrorActionPreference = 'Continue'
    & $Executable @CommandArguments
    if ($LASTEXITCODE -ne 0) {
        throw "Command failed with exit code ${LASTEXITCODE}: $Executable $($CommandArguments -join ' ')"
    }
}

# Handles the >= and < clauses used by Graphify's requires_python.
function Test-PythonRequirement {
    param([string] $Specifier)
    $current = [version] (& $python -c "import platform; print(platform.python_version())")
    foreach ($clause in $Specifier -split ',') {
        if ($clause -match '^\s*>=\s*(\d+(\.\d+)+)' -and $current -lt [version] $Matches[1]) { return $false }
        if ($clause -match '^\s*<\s*(\d+(\.\d+)+)' -and $current -ge [version] $Matches[1]) { return $false }
    }
    return $true
}

function Write-LastRun {
    param([hashtable] $Record)
    $Record | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $stateRoot 'last-run.json') -Encoding UTF8
}

# Assistants often run several commands at once; only one of them may rebuild.
function Lock-Build {
    $deadline = [DateTime]::UtcNow.AddMinutes(3)
    while ($true) {
        try {
            return [IO.File]::Open((Join-Path $stateRoot 'build.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
        } catch [IO.IOException] {
            if ([DateTime]::UtcNow -gt $deadline) { throw 'Another Graphify build is still running.' }
            Start-Sleep -Milliseconds 500
        }
    }
}

# Queries must describe the current sources. Build output is hidden to keep answers short.
function Update-StaleGraph {
    $ErrorActionPreference = 'Continue'
    $build = Join-Path $PSScriptRoot 'build.py'
    $lock = Lock-Build
    try {
        $null = & $python $build --root $repoRoot --status 2>&1
        if ($LASTEXITCODE -eq 0) { return }
        $started = [DateTime]::UtcNow.ToString('o')
        $log = & $python $build --root $repoRoot --offline 2>&1
        $succeeded = $LASTEXITCODE -eq 0
        Write-LastRun @{ status = $(if ($succeeded) { 'succeeded' } else { 'failed' }); startedAtUtc = $started; finishedAtUtc = [DateTime]::UtcNow.ToString('o') }
        if ($succeeded) {
            [Console]::Error.WriteLine('Graphify: graph refreshed from current sources.')
        } else {
            [Console]::Error.WriteLine('Graphify: WARNING, refresh failed; any answer below comes from a STALE graph.')
            $log | Select-Object -Last 5 | ForEach-Object { [Console]::Error.WriteLine("$_") }
        }
    } finally {
        $lock.Dispose()
    }
}

try {
    if ((Test-Path -LiteralPath $stateRoot) -and ((Get-Item -LiteralPath $stateRoot).Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw 'The .graphify directory must be a real local project directory, not a junction or symbolic link.'
    }
    if ($Action -eq 'Open') {
        if (-not (Test-Path -LiteralPath $entryPage)) { throw 'No graph found. Run .\graphify.ps1 first.' }
        Invoke-Item -LiteralPath $entryPage
    } else {
        foreach ($name in @('UV_CACHE_DIR', 'UV_PYTHON_INSTALL_DIR', 'UV_SYSTEM_CERTS', 'PYTHONUTF8', 'PYTHONIOENCODING')) {
            $savedEnvironment[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
        }
        $env:UV_CACHE_DIR = Join-Path $stateRoot 'cache'
        $env:UV_PYTHON_INSTALL_DIR = Join-Path $stateRoot 'python'
        $env:UV_SYSTEM_CERTS = 'true'
        $env:PYTHONUTF8 = '1'
        $env:PYTHONIOENCODING = 'utf-8'

        if ($Action -eq 'Rebuild') {
            New-Item -ItemType Directory -Path $stateRoot -Force | Out-Null
            $buildLock = Lock-Build
            Write-LastRun @{ status = 'running'; startedAtUtc = $runStarted }
            if (-not $Offline) {
                $uv = Join-Path $stateRoot 'bootstrap/uv.exe'
                if (-not (Test-Path -LiteralPath $uv)) {
                    $installedUv = Get-Command uv -ErrorAction SilentlyContinue
                    if ($installedUv) {
                        $uv = $installedUv.Source
                    } else {
                        if ([Runtime.InteropServices.RuntimeInformation]::OSArchitecture -ne 'X64') {
                            throw 'Automatic uv bootstrap requires Windows x64. Install uv and rerun this command.'
                        }
                        Write-Host '[1/4] Downloading uv from the official Astral release...'
                        $bootstrap = Join-Path $stateRoot 'bootstrap'
                        New-Item -ItemType Directory -Path $bootstrap -Force | Out-Null
                        $archive = Join-Path $bootstrap 'uv.zip'
                        [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
                        Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/astral-sh/uv/releases/latest/download/uv-x86_64-pc-windows-msvc.zip' -OutFile $archive
                        Expand-Archive -LiteralPath $archive -DestinationPath $bootstrap -Force
                        Remove-Item -LiteralPath $archive
                    }
                }
                # The latest release decides which Python the local environment needs.
                [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
                $requiredPython = (Invoke-RestMethod -Uri 'https://pypi.org/pypi/graphifyy/json').info.requires_python
                $venv = Join-Path $stateRoot 'venv'
                if ((Test-Path -LiteralPath $python) -and -not (Test-PythonRequirement $requiredPython)) {
                    Write-Host "[1/4] Recreating the local environment: Graphify requires Python $requiredPython"
                    Remove-Item -LiteralPath $venv -Recurse -Force
                }
                if (-not (Test-Path -LiteralPath $python)) {
                    Invoke-Checked $uv @('venv', '--python', $requiredPython, $venv)
                }
                Write-Host '[1/4] Updating Graphify to the latest stable PyPI release...'
                Invoke-Checked $uv @('pip', 'install', '--python', $python, '--upgrade', '--refresh', '--prerelease', 'disallow', '--index-url', 'https://pypi.org/simple', 'graphifyy')
            }
            if (-not (Test-Path -LiteralPath $cli)) { throw 'Graphify is not installed. Run .\graphify.ps1 without -Offline first.' }
            $buildArguments = @((Join-Path $PSScriptRoot 'build.py'), '--root', $repoRoot)
            if ($Offline) { $buildArguments += '--offline' }
            Invoke-Checked $python $buildArguments
            Write-LastRun @{ status = 'succeeded'; startedAtUtc = $runStarted; finishedAtUtc = [DateTime]::UtcNow.ToString('o') }
            $buildLock.Dispose()
            if ($Open) { Invoke-Item -LiteralPath $entryPage }
        } else {
            if (-not (Test-Path -LiteralPath $cli)) { throw 'Graphify is not installed. Run .\graphify.ps1 first.' }
            if ($Action -eq 'Status') {
                $ErrorActionPreference = 'Continue'
                & $python (Join-Path $PSScriptRoot 'build.py') --root $repoRoot --status
                $exitCode = $LASTEXITCODE
                $ErrorActionPreference = 'Stop'
            } else {
                Update-StaleGraph
                $graph = Join-Path $output 'graph.json'
                if (-not (Test-Path -LiteralPath $graph)) { throw 'No graph found. Run .\graphify.ps1 first.' }
                $ErrorActionPreference = 'Continue'
                & $cli $Action.ToLowerInvariant() @Arguments --graph $graph
                $exitCode = $LASTEXITCODE
                $ErrorActionPreference = 'Stop'
            }
        }
    }
} catch {
    if ($Action -eq 'Rebuild' -and (Test-Path -LiteralPath $stateRoot) -and -not ((Get-Item -LiteralPath $stateRoot).Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        Write-LastRun @{ status = 'failed'; startedAtUtc = $runStarted; finishedAtUtc = [DateTime]::UtcNow.ToString('o') }
    }
    Write-Error -Message $_ -ErrorAction Continue
    $exitCode = 1
} finally {
    if (Test-Path -LiteralPath variable:buildLock) { $buildLock.Dispose() }
    foreach ($name in $savedEnvironment.Keys) {
        [Environment]::SetEnvironmentVariable($name, $savedEnvironment[$name], 'Process')
    }
}
exit $exitCode
