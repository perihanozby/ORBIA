param(
  [Parameter(Mandatory=$true)][ValidateSet('Create','Build','ExportRecovery')][string]$Action,
  [string]$RecoveryDestination
)
$ErrorActionPreference='Stop'
$projectPath=Split-Path -Parent $PSScriptRoot
$signingPath=Join-Path ([Environment]::GetFolderPath('UserProfile')) '.android\orbia-signing'
$keyPath=Join-Path $signingPath 'orbia-upload.jks'
$secretPath=Join-Path $signingPath 'password.dpapi'
$javaPath='C:\Program Files\Eclipse Adoptium\jdk-17.0.21.9-hotspot\bin'
$aliasName='orbia-upload'
function PlainText([Security.SecureString]$value){
  $pointer=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($value)
  try {[Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)}
  finally {[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)}
}
function Keytool([string[]]$Arguments){
  & (Join-Path $javaPath 'keytool.exe') @Arguments
  if($LASTEXITCODE -ne 0){throw 'Keytool failed; no overwrite or deletion recovery will be attempted.'}
}
$saved=@{}
foreach($name in @('ORBIA_UPLOAD_STORE_FILE','ORBIA_UPLOAD_STORE_PASSWORD','ORBIA_UPLOAD_KEY_ALIAS','ORBIA_UPLOAD_KEY_PASSWORD','ORBIA_RECOVERY_PASSWORD')){
  $saved[$name]=[Environment]::GetEnvironmentVariable($name,'Process')
}
try {
  if($Action -eq 'Create'){
    # Creation is intentionally fail-closed: never reuse or overwrite a directory.
    if(Test-Path -LiteralPath $signingPath){throw 'ORBIA signing directory already exists. Inspect it; do not overwrite existing credentials.'}
    [IO.Directory]::CreateDirectory($signingPath)|Out-Null
    $identity=[Security.Principal.WindowsIdentity]::GetCurrent().User
    $acl=New-Object Security.AccessControl.DirectorySecurity
    $acl.SetAccessRuleProtection($true,$false)
    $acl.SetOwner($identity)
    $rule=New-Object Security.AccessControl.FileSystemAccessRule($identity,'FullControl','ContainerInherit,ObjectInherit','None','Allow')
    $acl.AddAccessRule($rule)
    $system=New-Object Security.Principal.SecurityIdentifier('S-1-5-18')
    $acl.AddAccessRule((New-Object Security.AccessControl.FileSystemAccessRule($system,'FullControl','ContainerInherit,ObjectInherit','None','Allow')))
    Set-Acl -LiteralPath $signingPath -AclObject $acl
    $bytes=New-Object byte[] 48
    $rng=[Security.Cryptography.RandomNumberGenerator]::Create()
    try {$rng.GetBytes($bytes)} finally {$rng.Dispose()}
    $password=[Convert]::ToBase64String($bytes)
    [Array]::Clear($bytes,0,$bytes.Length)
    $secure=ConvertTo-SecureString -String $password -AsPlainText -Force
    [IO.File]::WriteAllText($secretPath,($secure|ConvertFrom-SecureString),[Text.Encoding]::ASCII)
    $env:ORBIA_UPLOAD_STORE_PASSWORD=$password
    $env:ORBIA_UPLOAD_KEY_PASSWORD=$password
    Keytool -Arguments @('-genkeypair','-keystore',$keyPath,'-storetype','PKCS12','-alias',$aliasName,'-keyalg','RSA','-keysize','3072','-sigalg','SHA256withRSA','-validity','10000','-dname','CN=ORBIA Upload, OU=Android, O=asteriagod, C=TR','-storepass:env','ORBIA_UPLOAD_STORE_PASSWORD','-keypass:env','ORBIA_UPLOAD_KEY_PASSWORD','-noprompt')
    Write-Output 'Separate ORBIA upload key created. Password is DPAPI encrypted; no password is printed. Create a portable recovery copy before release.'
  } else {
    if(!(Test-Path -LiteralPath $keyPath) -or !(Test-Path -LiteralPath $secretPath)){throw 'ORBIA signing material is missing; no automatic replacement key will be generated.'}
    $secure=Get-Content -LiteralPath $secretPath -Raw | ConvertTo-SecureString
    $env:ORBIA_UPLOAD_STORE_PASSWORD=PlainText $secure
    $env:ORBIA_UPLOAD_KEY_PASSWORD=$env:ORBIA_UPLOAD_STORE_PASSWORD
  }
  $env:ORBIA_UPLOAD_STORE_FILE=$keyPath
  $env:ORBIA_UPLOAD_KEY_ALIAS=$aliasName
  if($Action -eq 'Build'){
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'build-android.ps1') -Target bundle -RunLint
    if($LASTEXITCODE -ne 0){throw 'Signed AAB build failed.'}
    $artifactDir=Join-Path $projectPath 'release\artifacts'
    [IO.Directory]::CreateDirectory($artifactDir)|Out-Null
    $bundle=Join-Path $projectPath 'android\app\build\outputs\bundle\release\app-release.aab'
    $finalBundle=Join-Path $artifactDir 'ORBIA-1.0.0-code2.aab'
    # Standard jarsigner output puts META-INF/MANIFEST.MF first, avoiding the
    # Gradle ZIP ordering warning for streaming JAR signature verification.
    & (Join-Path $javaPath 'jarsigner.exe') -keystore $keyPath -storetype PKCS12 -storepass:env ORBIA_UPLOAD_STORE_PASSWORD -keypass:env ORBIA_UPLOAD_KEY_PASSWORD -sigalg SHA256withRSA -digestalg SHA-256 -signedjar $finalBundle $bundle $aliasName
    if($LASTEXITCODE -ne 0){throw 'Final AAB signing failed.'}
    & (Join-Path $javaPath 'java.exe') (Join-Path $PSScriptRoot 'VerifyBundle.java') $finalBundle '8B73415CA8343DBB1B03D784E1C863A4710184ED95086A016916C2F8C6673BF8'
    if($LASTEXITCODE -ne 0){throw 'Final AAB payload signature verification failed.'}
  } elseif($Action -eq 'ExportRecovery'){
    if(!$RecoveryDestination){throw 'Provide a new .p12 path on secure backup storage.'}
    $destination=[IO.Path]::GetFullPath($RecoveryDestination)
    $projectPrefix=$projectPath.TrimEnd('\')+'\'
    if($destination.StartsWith($projectPrefix,[StringComparison]::OrdinalIgnoreCase) -or (Test-Path -LiteralPath $destination)){throw 'Recovery destination must be a new file outside the repository.'}
    if([IO.Path]::GetExtension($destination) -ne '.p12'){throw 'Use a .p12 recovery file.'}
    $recovery=Read-Host 'Choose a strong recovery password and save it in a password manager' -AsSecureString
    $confirm=Read-Host 'Confirm recovery password' -AsSecureString
    $recoveryText=PlainText $recovery
    if($recoveryText.Length -lt 20 -or $recoveryText -cne (PlainText $confirm)){throw 'Recovery passwords must match and contain at least 20 characters.'}
    $env:ORBIA_RECOVERY_PASSWORD=$recoveryText
    Keytool -Arguments @('-importkeystore','-srckeystore',$keyPath,'-srcstoretype','PKCS12','-srcstorepass:env','ORBIA_UPLOAD_STORE_PASSWORD','-srcalias',$aliasName,'-destkeystore',$destination,'-deststoretype','PKCS12','-deststorepass:env','ORBIA_RECOVERY_PASSWORD','-destkeypass:env','ORBIA_RECOVERY_PASSWORD','-destalias',$aliasName,'-noprompt')
    Keytool -Arguments @('-list','-keystore',$destination,'-storepass:env','ORBIA_RECOVERY_PASSWORD','-alias',$aliasName)
    Write-Output 'Portable password-protected recovery keystore exported. Store its password separately; no password was printed.'
  }
  Keytool -Arguments @('-list','-keystore',$keyPath,'-storepass:env','ORBIA_UPLOAD_STORE_PASSWORD','-alias',$aliasName)
} finally {
  foreach($name in $saved.Keys){[Environment]::SetEnvironmentVariable($name,$saved[$name],'Process')}
  $password=$null;$recoveryText=$null
  if($secure){$secure.Dispose()}
}
