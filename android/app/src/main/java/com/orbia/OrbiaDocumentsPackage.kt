package com.orbia

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class OrbiaDocumentsPackage : ReactPackage {
  @Deprecated("Legacy ReactPackage entry point required by the Android SAF module")
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> = listOf(OrbiaDocumentsModule(reactContext))
  override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> = emptyList()
}
