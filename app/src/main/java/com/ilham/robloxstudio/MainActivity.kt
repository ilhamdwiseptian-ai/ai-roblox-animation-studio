package com.ilham.robloxstudio

import android.annotation.SuppressLint
import android.app.Activity
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import com.google.ai.edge.litertlm.Engine
import com.google.ai.edge.litertlm.EngineConfig
import kotlinx.coroutines.*
import java.io.File

class MainActivity : Activity() {
    private lateinit var web: WebView
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private var engine: Engine? = null
    private var modelReady = false
    private val modelFile get() = File(filesDir, "models/gemma3-1b-it-int4.litertlm")
    private fun provisionBundledModel(): File {
        val target = modelFile
        if (target.exists() && target.length() > 500_000_000L) return target
        target.parentFile?.mkdirs()
        assets.open("gemma3-1b-it-int4.litertlm").use { input -> target.outputStream().use { output -> input.copyTo(output) } }
        return target
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = true
            webChromeClient = WebChromeClient()
            webViewClient = WebViewClient()
            addJavascriptInterface(LocalAI(), "AndroidLocalAI")
            loadUrl("https://ilhamdwiseptian-ai.github.io/ai-roblox-animation-studio/")
        }
        setContentView(web)
        initializeLocalModel()
    }

    private fun initializeLocalModel() {
        scope.launch(Dispatchers.IO) {
            try {
                val packagedModel = provisionBundledModel()
                val e = Engine(EngineConfig(modelPath = packagedModel.absolutePath))
                e.initialize()
                engine = e
                modelReady = true
            } catch (t: Throwable) {
                modelReady = false
            }
        }
    }

    inner class LocalAI {
        @JavascriptInterface fun isAvailable(): Boolean = modelReady

        @JavascriptInterface fun generateStory(requestJson: String): String {
            if (!modelReady) throw IllegalStateException("LLM lokal belum siap atau model belum tersedia.")
            return runBlocking {
                withContext(Dispatchers.IO) {
                    val conversation = engine!!.createConversation()
                    try {
                        val prompt = """
                            Kamu adalah penulis storyboard animasi Roblox edukatif.
                            Kembalikan JSON valid dengan properti story yang berisi title, logline, scenes.
                            Setiap scene wajib memiliki title, seconds, action, assets, dialogue, sfx, camera, motion, visual.
                            Gerakan aktor harus konkret dan bisa dianimasikan. Tema harus tetap persis sesuai permintaan.
                            Permintaan pengguna: $requestJson
                        """.trimIndent()
                        val output = StringBuilder()
                        conversation.sendMessageStream(prompt).collect { output.append(it) }
                        val raw = output.toString().trim().removePrefix("```json").removePrefix("```").removeSuffix("```").trim()
                        """{"story":$raw,"model":"Gemma 3 1B IT (local)"}"""
                    } finally {
                        conversation.close()
                    }
                }
            }
        }
    }

    override fun onDestroy() {
        scope.cancel()
        engine?.close()
        web.destroy()
        super.onDestroy()
    }
}
