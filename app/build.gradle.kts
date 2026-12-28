plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "com.ilham.robloxstudio"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.ilham.robloxstudio"
        minSdk = 26
        targetSdk = 35
        versionCode = 10
        versionName = "9.0.0-hybrid-gemma"
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    androidResources { noCompress += "litertlm" }
}
dependencies {
    implementation("androidx.webkit:webkit:1.14.0")
    implementation("com.google.ai.edge.litertlm:litertlm-android:latest.release")
}
