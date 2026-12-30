use std::fs;
use std::path::PathBuf;

use serde_json::Value;

/** Returns the repo-local directory used for ignored development workspaces. */
fn workspace_data_directory() -> Result<PathBuf, String> {
    let current_directory =
        std::env::current_dir().map_err(|error| error.to_string())?;
    Ok(current_directory.join(".workspace-data"))
}

/** Loads the saved workspace JSON, if one exists. */
#[tauri::command]
fn load_workspace() -> Result<Option<Value>, String> {
    let workspace_path = workspace_data_directory()?.join("workspace.json");

    if !workspace_path.exists() {
        return Ok(None);
    }

    let contents = fs::read_to_string(workspace_path).map_err(|error| error.to_string())?;
    serde_json::from_str(&contents)
        .map(Some)
        .map_err(|error| error.to_string())
}

/** Writes the workspace JSON into the ignored repo-local data directory. */
#[tauri::command]
fn save_workspace(workspace: Value) -> Result<(), String> {
    let directory = workspace_data_directory()?;
    fs::create_dir_all(&directory).map_err(|error| error.to_string())?;

    let temporary_path = directory.join("workspace.json.tmp");
    let workspace_path = directory.join("workspace.json");
    let contents = serde_json::to_string_pretty(&workspace).map_err(|error| error.to_string())?;

    fs::write(&temporary_path, format!("{contents}\n")).map_err(|error| error.to_string())?;
    fs::rename(temporary_path, workspace_path).map_err(|error| error.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![load_workspace, save_workspace])
        .run(tauri::generate_context!())
        .expect("error while running Personal Finance");
}
