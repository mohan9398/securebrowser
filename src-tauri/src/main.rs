#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{Manager, WebviewUrl, WindowEvent};
use url::Url;

fn is_allowed_scheme(u: &Url) -> bool {
    matches!(u.scheme(), "http" | "https")
}

#[tauri::command]
fn stage_nav_to(app: tauri::AppHandle, url: String) -> Result<(), String> {
    let parsed = Url::parse(&url).map_err(|e| e.to_string())?;
    if !is_allowed_scheme(&parsed) {
        return Err("Blocked scheme (only http/https allowed)".into());
    }

    let label = "stage";
    if let Some(win) = app.get_webview_window(label) {
        win.navigate(WebviewUrl::External(parsed))
            .map_err(|e| e.to_string())?;
        win.show().ok();
        win.set_focus().ok();
        return Ok(());
    }

    let win = tauri::WebviewWindowBuilder::new(&app, label, WebviewUrl::External(parsed))
        .title("Stage")
        .fullscreen(true)
        .decorations(false)
        .resizable(false)
        .visible(true)
        .build()
        .map_err(|e| e.to_string())?;

    // Basic hardening inside the Stage
    let _ = win.eval(r#"
    window.addEventListener('contextmenu', e => e.preventDefault());
    window.addEventListener('keydown', e => {
      const k = e.key.toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
      if (k === 'f11' || (ctrl && ['r','l','n','t','w'].includes(k)) || (ctrl && e.shiftKey && ['i','j','c'].includes(k))) {
        e.preventDefault(); e.stopPropagation();
      }
      if (e.altKey && k === 'f4') { e.preventDefault(); e.stopPropagation(); }
    });
    // Force target=_blank/popups into same window
    window.open = function(u){ if(u) location.href = u; return null; };
  "#);

    Ok(())
}

#[tauri::command]
fn stage_back(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("stage") {
        win.eval("history.back();").map_err(|e| e.to_string())?;
        Ok(())
    } else {
        Err("Stage not open".into())
    }
}

#[tauri::command]
fn stage_forward(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("stage") {
        win.eval("history.forward();").map_err(|e| e.to_string())?;
        Ok(())
    } else {
        Err("Stage not open".into())
    }
}

#[tauri::command]
fn stage_reload(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("stage") {
        win.eval("location.reload();").map_err(|e| e.to_string())?;
        Ok(())
    } else {
        Err("Stage not open".into())
    }
}

fn main() {
    tauri::Builder::default()
        .on_window_event(|e| {
            if let WindowEvent::CloseRequested { api, .. } = e.event() {
                // In release, block closing the controller window.
                if !cfg!(debug_assertions) {
                    api.prevent_close();
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            stage_nav_to,
            stage_back,
            stage_forward,
            stage_reload
        ])
        .run(tauri::generate_context!())
        .expect("error running app");
}
