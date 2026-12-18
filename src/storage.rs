use std::fs;
use std::path::PathBuf;
use std::time::{SystemTime, UNIX_EPOCH};

use crate::model::{AppPrefs, HistoryEntry, SavedSearch, SearchMode, UserState};

pub fn now_unix_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

fn app_data_base() -> PathBuf {
    std::env::var_os("APPDATA")
        .map(PathBuf::from)
        .unwrap_or_else(|| PathBuf::from("."))
}

pub fn state_file_path() -> PathBuf {
    app_data_base().join("GrandDrug").join("state.json")
}

fn legacy_state_file_path() -> PathBuf {
    app_data_base().join("DrugEyePro").join("state.json")
}

pub fn load_state() -> UserState {
    for path in [state_file_path(), legacy_state_file_path()] {
        if let Ok(content) = fs::read_to_string(&path) {
            if let Ok(state) = serde_json::from_str::<UserState>(&content) {
                return state;
            }
        }
    }
    UserState::default()
}

pub fn save_state(state: &UserState) -> Result<(), String> {
    let path = state_file_path();
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Failed to create app data dir: {e}"))?;
    }
    let json = serde_json::to_string_pretty(state)
        .map_err(|e| format!("Failed to serialize state: {e}"))?;
    fs::write(&path, json).map_err(|e| format!("Failed to save state: {e}"))
}

pub fn toggle_favorite(state: &mut UserState, id: u32) -> bool {
    if let Some(pos) = state.favorites.iter().position(|&x| x == id) {
        state.favorites.remove(pos);
        false
    } else {
        state.favorites.insert(0, id);
        if state.favorites.len() > 500 {
            state.favorites.truncate(500);
        }
        true
    }
}

pub fn push_history(state: &mut UserState, entry: HistoryEntry) {
    state.history.retain(|h| h.id != entry.id);
    state.history.insert(0, entry);
    if state.history.len() > 100 {
        state.history.truncate(100);
    }
}

pub fn add_saved_search(
    state: &mut UserState,
    name: String,
    query: String,
    mode: SearchMode,
    market: Option<String>,
    form_category: Option<String>,
    price_min: Option<f32>,
    price_max: Option<f32>,
) -> SavedSearch {
    let ts = now_unix_secs();
    let item = SavedSearch {
        id: format!("ss-{ts}-{}", state.saved_searches.len()),
        name,
        query,
        mode,
        market,
        form_category,
        price_min,
        price_max,
        created_at: ts,
    };
    state.saved_searches.insert(0, item.clone());
    if state.saved_searches.len() > 60 {
        state.saved_searches.truncate(60);
    }
    item
}

pub fn update_prefs(state: &mut UserState, prefs: AppPrefs) {
    state.prefs = prefs;
}
