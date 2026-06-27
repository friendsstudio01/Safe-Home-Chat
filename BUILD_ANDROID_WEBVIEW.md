# 📱 Packaging Safe Home Chat as an Android WebView App

This guide explains how to wrap your deployed **Safe Home Chat** web application into a native Android app using a highly polished, responsive **WebView** wrapper inside Android Studio.

---

## 🛠️ Prerequisites

- **Android Studio** (Koala or newer) installed on your computer.
- A deployed web URL of your application (e.g., your Netlify or Cloud Run link).
- Android SDK configured (Target SDK v34 or newer).

---

## 🚀 Step-by-Step Android Project Creation

### 1. Create a New Project
1. Open Android Studio and select **New Project**.
2. Select **Empty Activity** (Kotlin or Java - this guide utilizes standard modern **Kotlin**).
3. Name your application: `Safe Home Chat`.
4. Package Name: `com.safehomechat.app`.
5. Minimum SDK: Choose **API 26 (Android 8.0 Oreo)** or higher to ensure compatibility with modern Web Crypto APIs.

---

### 2. Configure Manifest Permissions (`AndroidManifest.xml`)
Your app includes simulated VoIP voice/video calls and regional mapping. You must declare these permissions in `/app/src/main/AndroidManifest.xml` inside the `<manifest>` tag:

```xml
<!-- Network Internet Access -->
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

<!-- Camera & Microphone for call simulation -->
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />

<!-- Geolocation for SOS Beacons -->
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
```

Inside the `<application>` tag, ensure hardware acceleration is active to support fluid `motion` animations:
```xml
<application
    android:hardwareAccelerated="true"
    android:usesCleartextTraffic="false"
    ... >
```

---

### 3. Setup Layout Resource (`activity_main.xml`)
Navigate to `/app/src/main/res/layout/activity_main.xml` and replace the default layout with a clean full-screen WebView:

```xml
<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout 
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_match"
    android:layout_height="match_parent"
    android:background="#08090C"> <!-- Match App Cyber-Black Background -->

    <android.webkit.WebView
        android:id="@+id/webView"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintLeft_toLeftOf="parent"
        app:layout_constraintRight_toRightOf="parent"
        app:layout_constraintTop_toTopOf="parent" />

</androidx.constraintlayout.widget.ConstraintLayout>
```

---

### 4. Implement WebView Controller (`MainActivity.kt`)
Navigate to `/app/src/main/java/com/safehomechat/app/MainActivity.kt`. Implement custom settings for cookie management, hardware permission prompts, and navigation control:

```kotlin
package com.safehomechat.app

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private val PERMISSION_REQUEST_CODE = 101

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webView)
        configureWebView()
        requestHardwarePermissions()
        
        // Replace with your production live deployment URL
        webView.loadUrl("https://your-netlify-site.netlify.app")
    }

    private fun configureWebView() {
        val settings = webView.settings
        
        // Critical Settings for Modern SPA Frameworks
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true // Required for local storage & state keys
        settings.databaseEnabled = true
        settings.loadWithOverviewMode = true
        settings.useWideViewPort = true
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE

        // Enable cookies and storage caching
        android.webkit.CookieManager.getInstance().setAcceptCookie(true)
        android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, url: String?): Boolean {
                // Ensure internal routes stay inside the App's Webview
                if (url != null && url.startsWith("https://your-netlify-site.netlify.app")) {
                    view?.loadUrl(url)
                    return true
                }
                return false
            }
        }

        // Handle WebView permission requests (Camera, Mic, GPS) dynamically
        webView.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest?) {
                request?.grant(request.resources)
            }
        }
    }

    private fun requestHardwarePermissions() {
        val permissions = arrayOf(
            Manifest.permission.CAMERA,
            Manifest.permission.RECORD_AUDIO,
            Manifest.permission.ACCESS_FINE_LOCATION
        )
        val missingPermissions = permissions.filter {
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }
        if (missingPermissions.isNotEmpty()) {
            ActivityCompat.requestPermissions(this, missingPermissions.toTypedArray(), PERMISSION_REQUEST_CODE)
        }
    }

    // Handle Android device back button to navigate WebView history rather than closing the app
    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}
```

---

## 🧪 Testing and Deploying

1. Connect your Android device via USB with **USB Debugging** enabled.
2. Click **Run App** (green triangle) in Android Studio.
3. Grant Camera and Mic permissions when prompted.
4. Verify E2E locks, crypto chats, and calling animations render with pristine performance.
