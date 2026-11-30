# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:
-keep class com.orbia.OrbiaDocumentsModule { *; }
-keep class com.orbia.OrbiaDocumentsPackage { *; }

# Notifee's transitive WorkManager/Room database is instantiated reflectively.
# Physical-device R8 QA failed in WorkManagerInitializer without this targeted
# pair. Keep the generated implementation and its reflection-visible base name.
-keep class androidx.work.impl.WorkDatabase { *; }
-keep class androidx.work.impl.WorkDatabase_Impl { *; }
-keep class app.notifee.core.database.NotifeeCoreDatabase { *; }
-keep class app.notifee.core.database.NotifeeCoreDatabase_Impl { *; }
