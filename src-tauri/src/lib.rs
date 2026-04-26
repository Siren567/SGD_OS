use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Serialize, Deserialize)]
pub struct SaveResult {
    pub project_path: String,
    pub assets_dir: String,
}

fn sanitize(name: &str) -> String {
    name.chars()
        .map(|c| if c.is_alphanumeric() || c == '-' || c == '_' || c == ' ' { c } else { '-' })
        .collect::<String>()
        .trim()
        .to_string()
}

#[tauri::command]
fn save_project_to_folder(
    folder: String,
    business_name: String,
    project_json: String,
) -> Result<SaveResult, String> {
    let safe = sanitize(&business_name);
    let folder_name = if safe.is_empty() { "project".to_string() } else { safe };

    let mut base = PathBuf::from(&folder);
    base.push(&folder_name);
    fs::create_dir_all(&base).map_err(|e| format!("create project dir failed: {e}"))?;

    let mut assets = base.clone();
    assets.push("assets");
    fs::create_dir_all(&assets).map_err(|e| format!("create assets dir failed: {e}"))?;

    let mut json_path = base.clone();
    json_path.push("project.json");
    fs::write(&json_path, project_json).map_err(|e| format!("write project.json failed: {e}"))?;

    Ok(SaveResult {
        project_path: json_path.to_string_lossy().to_string(),
        assets_dir: assets.to_string_lossy().to_string(),
    })
}

#[tauri::command]
fn read_project_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| format!("read failed: {e}"))
}

#[tauri::command]
fn import_image_to_assets(
    source_path: String,
    assets_dir: String,
) -> Result<String, String> {
    let src = PathBuf::from(&source_path);
    let file_name = src
        .file_name()
        .ok_or_else(|| "invalid source filename".to_string())?
        .to_string_lossy()
        .to_string();

    let mut dest = PathBuf::from(&assets_dir);
    fs::create_dir_all(&dest).map_err(|e| format!("create assets dir failed: {e}"))?;
    dest.push(&file_name);

    fs::copy(&src, &dest).map_err(|e| format!("copy failed: {e}"))?;
    Ok(dest.to_string_lossy().to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![
            save_project_to_folder,
            read_project_file,
            import_image_to_assets
        ])
        .run(tauri::generate_context!())
        .expect("error while running SGD OS");
}
