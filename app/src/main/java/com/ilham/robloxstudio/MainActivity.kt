package com.ilham.robloxstudio

import android.annotation.SuppressLint
import android.app.Activity
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.webkit.WebViewAssetLoader
import com.google.ai.edge.litertlm.Backend
import com.google.ai.edge.litertlm.Engine
import com.google.ai.edge.litertlm.EngineConfig
import org.json.JSONObject
import java.io.File
import java.util.concurrent.Executors

class MainActivity : Activity() {
    private lateinit var web: WebView
    private val executor = Executors.newSingleThreadExecutor()
    @Volatile private var engine: Engine? = null
    @Volatile private var initError: String? = null
    private val modelName = "gemma3-1b-it-int4.litertlm"
    private val modelFile get() = File(filesDir, "models/$modelName")

    private val assetLoader by lazy {
        WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            webChromeClient = WebChromeClient()
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest) =
                    assetLoader.shouldInterceptRequest(request.url)
            }
            addJavascriptInterface(LocalAI(), "AndroidLocalAI")
        }
        setContentView(web)
        web.loadUrl("https://appassets.androidplatform.net/assets/web/index.html")
        initializeModelInBackground()
    }

    private fun provisionBundledModel(): File {
        val target = modelFile
        if (target.exists() && target.length() > 500_000_000L) return target
        target.parentFile?.mkdirs()
        assets.open(modelName).use { input ->
            target.outputStream().use { output -> input.copyTo(output) }
        }
        check(target.length() > 500_000_000L) { "File model Gemma tidak lengkap." }
        return target
    }

    private fun createEngine(model: File): Engine {
        val gpuEngine = Engine(EngineConfig(
            modelPath = model.absolutePath,
            backend = Backend.GPU(),
            cacheDir = cacheDir.absolutePath
        ))
        return try {
            gpuEngine.initialize()
            gpuEngine
        } catch (gpuError: Throwable) {
            try { gpuEngine.close() } catch (_: Throwable) {}
            Engine(EngineConfig(
                modelPath = model.absolutePath,
                backend = Backend.CPU(),
                cacheDir = cacheDir.absolutePath
            )).also { it.initialize() }
        }
    }

    private fun initializeModelInBackground() {
        executor.execute {
            try {
                engine = createEngine(provisionBundledModel())
                initError = null
                runOnUiThread { web.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('local-ai-status',{detail:{ready:true}}))", null
                ) }
            } catch (t: Throwable) {
                initError = t.message ?: "Gagal memuat model Gemma."
                runOnUiThread { web.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('local-ai-status',{detail:{ready:false}}))", null
                ) }
            }
        }
    }

    inner class LocalAI {
        @JavascriptInterface
        fun status(): String = when {
            engine != null -> "MODEL_READY"
            initError != null -> "MODEL_ERROR: $initError"
            else -> "MODEL_LOADING"
        }

        @JavascriptInterface
        fun isAvailable(): Boolean = engine != null

        @JavascriptInterface
        fun generateStory(requestJson: String): String {
            val activeEngine = engine ?: return JSONObject()
                .put("error", initError ?: "Gemma lokal masih memuat model. Tunggu beberapa saat.")
                .put("code", "LOCAL_MODEL_NOT_READY").toString()
            return try {
                val request = JSONObject(requestJson)
                val theme = request.optString("theme").trim()
                require(theme.isNotEmpty()) { "Tema cerita belum diisi." }
                val genre = request.optString("genre", "Edukasi")
                val duration = request.optInt("duration", 60).coerceIn(30, 180)
                val prompt = """
                    Kamu adalah AI Film Director offline untuk AI Roblox Animation Studio.
                    Buat storyboard berbahasa Indonesia dan tetap setia pada tema persis: "$theme".
                    Genre: $genre. Durasi total: $duration detik. Buat 6 sampai 10 scene kronologis.
                    Jangan mengganti tema menjadi petualangan generik. Setiap scene wajib memiliki aksi fisik aktor yang terlihat, objek yang disentuh/digunakan, lokasi yang relevan, dan gerakan kamera.
                    Untuk edukasi, jangan mengarang dosis pupuk, klaim medis, atau fakta ilmiah khusus. Minta pengguna mengikuti label produk dan sumber tepercaya untuk detail keselamatan.
                    Dialog narator dan aktor harus dibedakan dengan awalan NARATOR: dan AKTOR:. Aksi aktor harus benar-benar memperagakan isi dialog pada scene yang sama.
                    Kembalikan HANYA JSON valid tanpa markdown dengan struktur:
                    {"title":"...","logline":"...","scenes":[{"title":"...","seconds":10,"action":"aksi konkret aktor dan interaksi objek","assets":"properti dan lingkungan yang spesifik","dialogue":"NARATOR: ...\\nAKTOR: ...","sfx":"...","camera":"...","motion":"walk, reach, grasp, use object, point, react","visual":"adegan Roblox 3D penuh warna yang sesuai tema"}]}
                    Jangan sertakan properti yang tidak berkaitan dengan tema.
                """.trimIndent()
                val generated = activeEngine.createConversation().use { conversation ->
                    conversation.sendMessage(prompt).toString()
                }
                val start = generated.indexOf('{')
                val end = generated.lastIndexOf('}')
                require(start >= 0 && end > start) { "Gemma tidak menghasilkan JSON storyboard." }
                val story = JSONObject(generated.substring(start, end + 1))
                require((story.optJSONArray("scenes")?.length() ?: 0) >= 4) {
                    "Storyboard lokal belum memiliki minimal empat scene."
                }
                JSONObject()
                    .put("story", story)
                    .put("engine", "Gemma 3 1B IT · LiteRT-LM · on-device")
                    .put("researchSummary", "Mode offline: riset internet tidak tersedia. Periksa fakta khusus sebelum publikasi.")
                    .toString()
            } catch (t: Throwable) {
                JSONObject().put("error", t.message ?: "Local Gemma gagal membuat cerita.")
                    .put("code", "LOCAL_GEMMA_ERROR").toString()
            }
        }
    }

    override fun onDestroy() {
        try { engine?.close() } catch (_: Throwable) {}
        engine = null
        executor.shutdownNow()
        web.destroy()
        super.onDestroy()
    }
}
