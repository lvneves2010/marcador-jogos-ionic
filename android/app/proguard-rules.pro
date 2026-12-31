# Plugins do Capacitor são descobertos por reflexão.
-keep class com.getcapacitor.** { *; }
-keep class com.capacitorjs.plugins.** { *; }
-keep class com.getcapacitor.community.admob.** { *; }
-keepattributes *Annotation*, JavascriptInterface

# O SDK do AdMob usa WorkManager/Room, criados por reflexão: sem estas regras
# o release fecha ao abrir.
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class * extends androidx.work.ListenableWorker { <init>(...); }
-keep class * extends androidx.work.InputMerger { <init>(); }
