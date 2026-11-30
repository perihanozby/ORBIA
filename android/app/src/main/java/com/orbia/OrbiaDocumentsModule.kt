package com.orbia

import android.app.Activity
import android.content.Intent
import com.facebook.react.bridge.*
import java.io.ByteArrayOutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.Executors

/** Android Storage Access Framework: only user-selected documents, no storage permission. */
class OrbiaDocumentsModule(private val context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  private val executor = Executors.newSingleThreadExecutor()
  @Volatile private var pending: Promise? = null
  @Volatile private var exportText: String? = null
  private val documentRequestCode = 4701
  private val listener = object : BaseActivityEventListener() {
    override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
      if (requestCode != documentRequestCode) return
      val promise = pending ?: return
      val content = exportText
      pending = null
      exportText = null
      val uri = data?.data
      if (resultCode != Activity.RESULT_OK || uri == null) {
        if (content != null) promise.resolve(false) else promise.resolve(null)
        return
      }
      try { executor.execute {
        try {
          if (content != null) {
            val bytes = content.toByteArray(Charsets.UTF_8)
            require(bytes.size <= 10_000_000)
            val stream = context.contentResolver.openOutputStream(uri, "wt") ?: error("No output stream")
            stream.use { it.write(bytes); it.flush() }
            promise.resolve(true)
          } else {
            val stream = context.contentResolver.openInputStream(uri) ?: error("No input stream")
            val output = ByteArrayOutputStream()
            stream.use {
              val buffer = ByteArray(8192)
              while (true) {
                val count = it.read(buffer)
                if (count < 0) break
                require(output.size() + count <= 10_000_000)
                output.write(buffer, 0, count)
              }
            }
            promise.resolve(output.toString("UTF-8"))
          }
        } catch (_: Exception) {
          promise.reject("DOCUMENT_ERROR", "The selected backup document could not be processed.")
        }
      } } catch (_: java.util.concurrent.RejectedExecutionException) { promise.reject("DOCUMENT_CLOSED", "The app was closed during document selection.") }
    }
  }
  init { context.addActivityEventListener(listener) }
  override fun getName() = "OrbiaDocuments"
  private fun open(intent: Intent, content: String?, promise: Promise) {
    if (pending != null) { promise.reject("DOCUMENT_BUSY", "A document operation is already open."); return }
    val activity = context.currentActivity
    if (activity == null) { promise.reject("DOCUMENT_ACTIVITY", "The app must be in the foreground."); return }
    pending = promise
    exportText = content
    activity.runOnUiThread {
      try { activity.startActivityForResult(intent, documentRequestCode) }
      catch (_: Exception) { pending = null; exportText = null; promise.reject("DOCUMENT_UNAVAILABLE", "No document picker is available.") }
    }
  }
  @ReactMethod
  fun createBackup(content: String, promise: Promise) {
    if (content.toByteArray(Charsets.UTF_8).size > 10_000_000) { promise.reject("DOCUMENT_SIZE", "Backup exceeds the size limit."); return }
    val name = "ORBIA-" + SimpleDateFormat("yyyyMMdd-HHmmss", Locale.ROOT).format(Date()) + ".json"
    val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
      addCategory(Intent.CATEGORY_OPENABLE)
      type = "application/json"
      putExtra(Intent.EXTRA_TITLE, name)
    }
    open(intent, content, promise)
  }
  @ReactMethod
  fun openBackup(promise: Promise) {
    val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
      addCategory(Intent.CATEGORY_OPENABLE)
      type = "*/*"
      putExtra(Intent.EXTRA_MIME_TYPES, arrayOf("application/json", "text/plain", "application/octet-stream"))
    }
    open(intent, null, promise)
  }
  override fun invalidate() {
    context.removeActivityEventListener(listener)
    pending?.reject("DOCUMENT_CLOSED", "The app was closed during document selection.")
    pending = null
    executor.shutdown()
    super.invalidate()
  }
}
