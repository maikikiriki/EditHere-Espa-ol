#requires -Version 5.1
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
if ($env:OS -ne 'Windows_NT' -or ![Environment]::Is64BitProcess) {
    throw 'Abre PowerShell de 64 bits en Windows 11.'
}
$root = $PSScriptRoot
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss-fff'
$tools = Join-Path $root '.tools'
$log = Join-Path $tools "compilacion-$stamp.log"
$oldPath = $env:PATH
$oldArtifacts = $env:H2D_TEST_ARTIFACTS
$oldEncoding = $env:PYTHONUTF8
$started = $false
function Invoke-BuildTool([string]$Tool, [string[]]$Arguments) {
    Write-Host ">> $Tool $Arguments"
    & $Tool @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Tool ha devuelto el código $LASTEXITCODE." }
}
function Install-BuildDependency([string]$Id) {
    if (!(Get-Command winget.exe -ErrorAction SilentlyContinue)) {
        throw "Falta $Id. Instala el Instalador de aplicación de Microsoft para usar winget."
    }
    Write-Warning "Falta $Id. Se instalará con winget. Windows puede solicitar permisos de administrador."
    Invoke-BuildTool winget.exe @('install','--exact','--id',$Id,'--source','winget')
    $env:PATH = "$env:PATH;" + [Environment]::GetEnvironmentVariable('Path','Machine') + ';' +
        [Environment]::GetEnvironmentVariable('Path','User')
}
function Find-Python {
    foreach ($candidate in @('python.exe','python3.exe')) {
        $command = Get-Command $candidate -ErrorAction SilentlyContinue
        if ($command -and $command.Source -notlike '*\Microsoft\WindowsApps\*') {
            try { $exe = & $command.Source -c 'import sys; print(sys.executable if (3,10) <= sys.version_info[:2] <= (3,13) and sys.maxsize > 2**32 else str())' } catch { continue }
            if ($LASTEXITCODE -eq 0 -and $exe -and (Test-Path -LiteralPath $exe)) { return $exe }
        }
    }
    $installed = Join-Path $env:LOCALAPPDATA 'Programs\Python\Python312\python.exe'
    if (Test-Path $installed) { return $installed }
}
function Find-Nsis {
    $cmd = Get-Command makensis.exe -ErrorAction SilentlyContinue
    foreach ($candidate in @($cmd.Source, "${env:ProgramFiles(x86)}\NSIS\makensis.exe", "$env:ProgramFiles\NSIS\makensis.exe")) {
        if ($candidate -and (Test-Path $candidate) -and ((& $candidate /VERSION) -match '^v?3\.')) { return $candidate }
    }
}
Push-Location $root
try {
    New-Item -ItemType Directory -Force $tools | Out-Null
    Start-Transcript -Path $log -NoClobber | Out-Null
    $started = $true
    $env:PYTHONUTF8 = '1'
    $python = Find-Python
    if (!$python) {
        Install-BuildDependency 'Python.Python.3.12'
        $python = Find-Python
        if (!$python) { throw 'No se encontró Python de 64 bits. Vuelve a abrir PowerShell.' }
    }
    if (!(Get-Command node.exe -ErrorAction SilentlyContinue)) {
        Install-BuildDependency 'OpenJS.NodeJS.22'
    }
    if ((& node.exe -p 'process.versions.node.split(".")[0]') -ne '22') {
        throw 'Activa Node.js 22 x64 antes de continuar. Se ha conservado la versión existente.'
    }
    $nsis = Find-Nsis
    if (!$nsis) {
        Install-BuildDependency 'NSIS.NSIS'
        $nsis = Find-Nsis
        if (!$nsis) { throw 'No se encuentra makensis.exe de NSIS 3.' }
    }
    $venv = Join-Path $tools 'python-es'
    $bin = Join-Path $venv 'Scripts'
    if (!(Test-Path "$bin/python.exe")) { Invoke-BuildTool $python @('-m','venv',$venv) }
    $env:PATH = "$bin;$env:PATH"
    $packages = @('jsonschema==4.26.0')
    if (!(Get-Command ninja.exe -ErrorAction SilentlyContinue)) { $packages += 'ninja==1.13.0' }
    if (!(Get-Command cmake.exe -ErrorAction SilentlyContinue) -or
        [version]((& cmake.exe --version)[0].Split(' ')[2]) -lt [version]'3.24.0') { $packages += 'cmake==3.31.6' }
    $sdk = Join-Path $tools 'qt'
    $qt = Join-Path $sdk '6.8.3/mingw_64'
    $mingw = Join-Path $sdk 'Tools/mingw1310_64/bin'
    if (!(Test-Path "$qt/bin/qmake.exe") -or !(Test-Path "$mingw/g++.exe")) { $packages += 'aqtinstall==3.3.0' }
    if (!(Test-Path "$qt/bin/lupdate.exe")) { $packages += 'PySide6-Essentials==6.8.3' }
    Invoke-BuildTool "$bin/python.exe" (@('-m','pip','install','--disable-pip-version-check') + $packages)
    if (!(Test-Path "$qt/bin/qmake.exe")) {
        Invoke-BuildTool "$bin/python.exe" @('-m','aqt','install-qt','windows','desktop','6.8.3','win64_mingw','--modules','qtimageformats','qtmultimedia','--archives','qtbase','qtsvg','qtimageformats','qtmultimedia','qttranslations','--outputdir',$sdk)
    }
    if (!(Test-Path "$mingw/g++.exe")) {
        Invoke-BuildTool "$bin/python.exe" @('-m','aqt','install-tool','windows','desktop','tools_mingw1310','qt.tools.win64_mingw1310','--outputdir',$sdk)
    }
    if ((& "$qt/bin/qmake.exe" -query QT_VERSION) -ne '6.8.3' -or (& "$mingw/g++.exe" -dumpfullversion) -notlike '13.1.*') {
        throw 'Comprueba la instalación de Qt 6.8.3 y MinGW 13.1 en .tools/qt.'
    }
    $linguist = "$qt/bin"
    if (!(Test-Path "$linguist/lupdate.exe")) { $linguist = "$venv/Lib/site-packages/PySide6" }
    Invoke-BuildTool node.exe @('--version')
    Invoke-BuildTool cmake.exe @('--version')
    Invoke-BuildTool ninja.exe @('--version')
    Invoke-BuildTool $nsis @('/VERSION')
    Invoke-BuildTool "$bin/python.exe" @('scripts/check-spanish.py')
    Invoke-BuildTool "$bin/python.exe" @('scripts/check-translations.py','--lupdate',"$linguist/lupdate.exe")
    Invoke-BuildTool "$bin/python.exe" @('scripts/check-packaging.py')

    $wv = '1.0.3537.50'
    $archive = Join-Path $tools "webview2-$wv.zip"
    if (!(Test-Path $archive)) {
        Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$wv/microsoft.web.webview2.$wv.nupkg" -UseBasicParsing -OutFile "$archive.part"
        Move-Item "$archive.part" $archive
    }
    if ((Get-FileHash $archive -Algorithm SHA256).Hash -ne '5ea526bbd728adda0da4d31219267e96460494a427e4894c4e09d9f320f4b9aa') {
        throw "El paquete WebView2 no supera la comprobación SHA-256. Revisa $archive."
    }
    $wvRoot = Join-Path $tools "sdk-$wv"
    Expand-Archive -LiteralPath $archive -DestinationPath $wvRoot -Force
    New-Item -ItemType Directory -Force build | Out-Null
    Copy-Item "$wvRoot/build/native/x64/WebView2Loader.dll" build/
    Copy-Item "$wvRoot/LICENSE.txt" build/WebView2-LICENSE.txt
    Copy-Item "$wvRoot/NOTICE.txt" build/WebView2-NOTICE.txt

    Push-Location frontend
    try {
        $lock = (Get-FileHash package-lock.json).Hash
        $cache = Join-Path $tools 'frontend-lock.sha256'
        if (!(Test-Path node_modules/.bin/vite.cmd) -or !(Test-Path $cache) -or (Get-Content $cache) -ne $lock) {
            Invoke-BuildTool npm.cmd @('ci','--no-fund','--no-audit')
            Set-Content $cache $lock
        }
        Invoke-BuildTool npm.cmd @('run','build')
        Invoke-BuildTool node.exe @('--test','tests/loupePlacement.test.cjs')
    } finally { Pop-Location }

    & "$root/scripts/build-windows.ps1" -QtRoot $qt -Compiler "$mingw/g++.exe" -Ninja (Get-Command ninja.exe).Source -SkipTests
    $env:H2D_TEST_ARTIFACTS = Join-Path $tools "exportaciones-$stamp"
    New-Item -ItemType Directory $env:H2D_TEST_ARTIFACTS | Out-Null
    Invoke-BuildTool ctest.exe @('--test-dir','build','--output-on-failure','--no-tests=error','-R','^(i18n|settings|core|layout|image-set|video-project|ai-feedback|canvas-feedback|updates|update-signatures)$')
    Invoke-BuildTool "$bin/python.exe" @('scripts/validate-exports.py')
    $version = (Get-Content build/version.txt -Raw).Trim()
    $output = "dist/es-$stamp"
    $base = "$output/EditHere-$version-win-x64"
    & "$root/scripts/package-windows.ps1" -QtRoot $qt -CompilerBin $mingw -OutputDirectory $base
    Invoke-BuildTool "$bin/python.exe" @('scripts/check-packaging.py','--package',"$base.zip")
    & "$root/scripts/package-installer.ps1" -PackageDirectory $base -OutputDirectory $output -NsisCompiler $nsis
    foreach ($file in @("$base.zip","$base-setup.exe")) {
        if (!(Test-Path $file) -or (Get-Item $file).Length -eq 0) { throw "Falta $file" }
        $hash = (Get-FileHash $file -Algorithm SHA256).Hash
        "$hash  $(Split-Path $file -Leaf)" | Add-Content "$output/SHA256SUMS.txt" -Encoding ASCII
        Write-Host "$(Resolve-Path $file)  SHA-256 $hash"
    }
    Write-Host "Compilación finalizada. Registro en $log"
} catch {
    if ($env:GITHUB_ACTIONS -eq 'true') {
        Write-Host "::error title=Compilación local::$($_.Exception.Message) $($_.ScriptStackTrace -replace '[\r\n]+',' ')"
    }
    Write-Host "Error durante la compilación. Consulta $log. $_" -ForegroundColor Red
    throw
} finally {
    $env:PATH = $oldPath
    $env:H2D_TEST_ARTIFACTS = $oldArtifacts
    $env:PYTHONUTF8 = $oldEncoding
    if ($started) { Stop-Transcript | Out-Null }
    Pop-Location
}
