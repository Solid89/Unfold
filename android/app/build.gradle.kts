plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// The app packs the whole ../game folder at every build, the same way the iPhone app does. The game is plain web files and needs nothing else.
val packGame = tasks.register<Copy>("packGame") {
    from(rootProject.file("../game")) { exclude("tools/**", "README.md", "sw.js") }
    into(layout.buildDirectory.dir("packed/game"))
}

android {
    namespace = "app.unfold.game"
    compileSdk = 35
    defaultConfig {
        applicationId = "app.unfold.game"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "0.1"
    }
    sourceSets["main"].assets.srcDir(layout.buildDirectory.dir("packed"))
    buildTypes { release { isMinifyEnabled = false } }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
    androidResources { noCompress += listOf("webp", "mp3", "ogg", "wav") }
}

tasks.matching { it.name.startsWith("merge") && it.name.endsWith("Assets") }.configureEach { dependsOn(packGame) }

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.11.0")
}
