$ErrorActionPreference="Stop"
$jdk=$env:JAVA_HOME
$env:JAVA_HOME=$jdk
$env:Path="$jdk\bin;$env:Path"
$t=Join-Path $env:ANDROID_HOME 'build-tools/35.0.0'
$lib=Join-Path $env:ANDROID_HOME 'platforms/android-35/android.jar'
function Invoke-BuildStep($exe,[string[]]$argv){ & $exe @argv; if($LASTEXITCODE){throw "$exe failed"} }
New-Item -Force -ItemType Directory .dev/classes,.dev/res/drawable-nodpi,.dev/dex | Out-Null
Copy-Item ../docs/icon.png .dev/res/drawable-nodpi/icon.png
Invoke-BuildStep javac @('-source','8','-target','8','-classpath',$lib,'-d','.dev/classes','MainActivity.java')
$classes=(Get-ChildItem .dev/classes -Recurse -Filter '*.class').FullName
Invoke-BuildStep "$t/d8.bat" (@('--lib',$lib,'--min-api','26','--output','.dev/dex')+$classes)
Invoke-BuildStep "$t/aapt.exe" @('package','-f','-M','AndroidManifest.xml','-I',$lib,'-A','../docs','-S','.dev/res','-F','.dev/base.apk')
Push-Location .dev/dex
try { Invoke-BuildStep "$t/aapt.exe" @('add','../base.apk','classes.dex') } finally { Pop-Location }
Invoke-BuildStep "$t/zipalign.exe" @('-f','4','.dev/base.apk','.dev/aligned.apk')
if(!(Test-Path .dev/local.jks)){Invoke-BuildStep keytool @('-genkeypair','-keystore','.dev/local.jks','-alias','local','-storepass','android','-keypass','android','-keyalg','RSA','-keysize','2048','-validity','3650','-dname','CN=Local Android Test')}
Invoke-BuildStep "$t/apksigner.bat" @('sign','--ks','.dev/local.jks','--ks-pass','pass:android','--out','TakeOrTrap.apk','.dev/aligned.apk')
Invoke-BuildStep "$t/apksigner.bat" @('verify','--verbose','TakeOrTrap.apk')
Compress-Archive -Path app/* -DestinationPath TakeOrTrap-Web.zip -Force
