plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.ilham.robloxstudio"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.ilham.robloxstudio"
        minSdk = 26
        targetSdk = 35
        versionCode = 9
        versionName = "8.9.0-hybrid"
    }
}

dependencies {
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
    implementation("com.google.ai.edge.litertlm:litertlm-android:0.16.1")
}
