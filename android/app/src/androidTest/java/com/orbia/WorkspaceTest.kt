package com.orbia

import android.app.Activity
import android.content.Intent
import android.os.SystemClock
import android.view.View
import android.view.ViewGroup
import android.view.accessibility.AccessibilityNodeInfo
import android.view.inspector.WindowInspector
import android.widget.EditText
import android.widget.TextView
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import androidx.test.filters.SdkSuppress
import androidx.test.runner.lifecycle.ActivityLifecycleMonitorRegistry
import androidx.test.runner.lifecycle.Stage
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith

/** Same-app accessibility actions on an isolated installation. No shell injection,
 * cross-app control, data clearing, user fixtures or security-setting changes. */
@RunWith(AndroidJUnit4::class)
@SdkSuppress(minSdkVersion = 29)
class WorkspaceTest {
  private val instrument = InstrumentationRegistry.getInstrumentation()
  private val target = instrument.targetContext
  private lateinit var activity: Activity
  private var turkish=false
  private fun localized(label: String): String {
    if(!turkish) return label
    val labels=mapOf("Skip" to "Atla", "Tasks" to "Görevler", "Add task" to "Görev ekle", "Save" to "Kaydet", "Goals" to "Hedefler", "Add goal" to "Hedef ekle", "Habits" to "Alışkanlıklar", "Add habit" to "Alışkanlık ekle")
    if(label.startsWith("Done: ")) return label.replaceFirst("Done: ","Tamamla: ")
    if(label.startsWith("Undo: ")) return label.replaceFirst("Undo: ","Geri al: ")
    return labels[label] ?: label
  }

  private fun views(): List<View> {
    val result = mutableListOf<View>()
    instrument.runOnMainSync {
      fun visit(view: View) {
        if (!view.isShown) return
        result.add(view)
        if (view is ViewGroup) for (i in 0 until view.childCount) visit(view.getChildAt(i))
      }
      WindowInspector.getGlobalWindowViews().lastOrNull { it.isShown }?.let { visit(it) }
    }
    return result
  }
  private fun find(label: String): View? {
    val all = views()
    return all.lastOrNull { it.contentDescription?.toString() == label }
      ?: all.lastOrNull { it is TextView && it.text.toString() == label }
  }
  private fun waitFor(label: String): View {
    val translated=localized(label)
    val until = SystemClock.uptimeMillis() + 15000
    while (SystemClock.uptimeMillis() < until) {
      find(translated)?.let { return it }
      SystemClock.sleep(100)
    }
    throw AssertionError("UI missing: $label; visible text: " + views().filterIsInstance<TextView>().map { it.text }.joinToString(" | "))
  }
  private fun click(label: String) {
    val view=waitFor(label)
    instrument.runOnMainSync {
      view.requestRectangleOnScreen(android.graphics.Rect(0,0,view.width,view.height),true)
      assertTrue("No app accessibility click handler: $label", view.performAccessibilityAction(AccessibilityNodeInfo.ACTION_CLICK,null))
    }
    SystemClock.sleep(350)
  }
  private fun type(index: Int, text: String) {
    val fields=views().filterIsInstance<EditText>()
    assertTrue("Missing editor field $index", fields.size > index)
    instrument.runOnMainSync { fields[index].setText(text) }
    SystemClock.sleep(150)
  }
  @Test fun isolatedTaskGoalHabitAndRecreation() {
    assertEquals("Refuse to touch production data", "com.asteriagod.orbia.devicetest", target.packageName)
    // Launch through the same authorized shell API as the normal ADB smoke
    // check. Wait for real lifecycle/UI readiness rather than global queue idle.
    instrument.uiAutomation.executeShellCommand("am start -n ${target.packageName}/com.orbia.MainActivity").use { descriptor ->
      android.os.ParcelFileDescriptor.AutoCloseInputStream(descriptor).use { it.readBytes() }
    }
    var resumed: Activity? = null
    val deadline=SystemClock.uptimeMillis()+15000
    while(resumed == null && SystemClock.uptimeMillis()<deadline) {
      instrument.runOnMainSync { resumed=ActivityLifecycleMonitorRegistry.getInstance().getActivitiesInStage(Stage.RESUMED).firstOrNull() }
      SystemClock.sleep(100)
    }
    activity=resumed ?: throw AssertionError("No resumed test activity")
    val marker="QA " + System.currentTimeMillis()
    // New installs show onboarding; existing isolated runs keep their records.
    SystemClock.sleep(4500)
    turkish=find("Atla") != null || find("Görevler") != null
    if(find("Skip") != null || find("Atla") != null) click("Skip")
    click("Tasks")
    click("Add task")
    type(0,"$marker task")
    type(1,"Isolated native SQLite test")
    click("Save")
    waitFor("$marker task")
    click("Done: $marker task")
    waitFor("Undo: $marker task")
    click("Goals")
    click("Add goal")
    type(0,"$marker goal")
    click("Save")
    waitFor("$marker goal")
    click("Habits")
    click("Add habit")
    type(0,"$marker habit")
    click("Save")
    waitFor("$marker habit")
    // Test a real activity recreation with persistent SQLite records.
    instrument.runOnMainSync { activity.recreate() }
    SystemClock.sleep(4500)
    click("Tasks")
    waitFor("$marker task")
    waitFor("Undo: $marker task")
  }
}
