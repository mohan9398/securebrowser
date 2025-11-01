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
    // 🧠 check if window exists, else create one
    let win = if let Some(existing) = app.get_webview_window(label) {
        existing
    } else {
        // recreate a fresh Stage window
        tauri::WebviewWindowBuilder::new(&app, label, WebviewUrl::External(parsed.clone()))
            .title("Stage")
            .decorations(true)
            .resizable(true)
            .visible(true)
            .build()
            .map_err(|e| e.to_string())?
    };

    win.show().ok();
    win.set_focus().ok();
    win.navigate(parsed).map_err(|e| e.to_string())?;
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

#[tauri::command]
fn stage_set_fullscreen(app: tauri::AppHandle, full: bool) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("stage") {
        if full {
            let _ = win.set_decorations(false);
            win.set_fullscreen(true).map_err(|e| e.to_string())
        } else {
            win.set_fullscreen(false).map_err(|e| e.to_string())?;
            let _ = win.set_decorations(true);
            Ok(())
        }
    } else {
        Err("Stage not open".into())
    }
}

fn main() {
    tauri::Builder::default()
        .setup(|_app| {
            println!("Secure Exam Browser ready.");
            Ok(())
        })
        .on_window_event(|_window, e| {
            if let WindowEvent::CloseRequested { api, .. } = e {
                if !cfg!(debug_assertions) {
                    api.prevent_close();
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            stage_nav_to,
            stage_back,
            stage_forward,
            stage_reload,
            stage_set_fullscreen
        ])
        .run(tauri::generate_context!())
        .expect("error running app");
}
