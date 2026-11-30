param(
    [ValidateSet('debug', 'qa', 'bundle', 'device')][string]$Target = 'debug',
    [ValidatePattern('^(arm64-v8a|armeabi-v7a|x86_64|x86)(,(arm64-v8a|armeabi-v7a|x86_64|x86))*$')]
    [string]$Architectures = 'arm64-v8a',
    [switch]$RunLint
)
$ErrorActionPreference = 'Stop'
$projectPath = Split-Path -Parent $PSScriptRoot
$javaPath = 'C:\Program Files\Eclipse Adoptium\jdk-17.0.21.9-hotspot'
$sdkPath = 'C:\Android\Sdk'
if (!(Test-Path -LiteralPath (Join-Path $javaPath 'bin\java.exe'))) { throw 'Approved Java 17 installation is missing.' }
if (!(Test-Path -LiteralPath $sdkPath)) { throw 'Approved Android SDK is missing.' }
if ($Target -eq 'bundle' -and !$PSBoundParameters.ContainsKey('Architectures')) { $Architectures = 'arm64-v8a,armeabi-v7a' }
$buildTask = @{ debug = 'assembleDebug'; qa = 'assembleQaRelease'; bundle = 'bundleRelease'; device = 'assembleDeviceTest' }[$Target]
$buildTasks=@($buildTask)
if($Target -eq 'device'){$buildTasks+='assembleDeviceTestAndroidTest'}
if($RunLint){$buildTasks+=':app:lintRelease'}
$priorJava = $env:JAVA_HOME
$priorSdk = $env:ANDROID_HOME
$priorGradle = $env:GRADLE_USER_HOME
$priorParallel = $env:CMAKE_BUILD_PARALLEL_LEVEL
Push-Location -LiteralPath $projectPath
try {
    $env:JAVA_HOME = $javaPath
    $env:ANDROID_HOME = $sdkPath
    $env:GRADLE_USER_HOME = Join-Path $projectPath '.tooling\gradle'
    $env:CMAKE_BUILD_PARALLEL_LEVEL = '2'
    # Windows PowerShell wraps native stderr (including javac warnings) as
    # NativeCommandError. Preserve diagnostics; only Gradle's exit code decides.
    $ErrorActionPreference = 'Continue'
    & .\android\gradlew.bat -p android @buildTasks "-PreactNativeArchitectures=$Architectures" '-Pandroid.builder.sdkDownload=false' --max-workers=2 --console=plain
    $buildExit = $LASTEXITCODE
    $ErrorActionPreference = 'Stop'
} finally {
    $env:JAVA_HOME = $priorJava
    $env:ANDROID_HOME = $priorSdk
    $env:GRADLE_USER_HOME = $priorGradle
    $env:CMAKE_BUILD_PARALLEL_LEVEL = $priorParallel
    Pop-Location
}
exit $buildExit
