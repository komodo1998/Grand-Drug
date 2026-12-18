use std::path::{Path, PathBuf};
use std::sync::{Arc, RwLock};

use serde::{Deserialize, Serialize};
use serde_json::{json, Value};

use crate::index::DrugIndex;
use crate::model::{
    AppPrefs, HistoryEntry, SearchMode, SearchQuery, UserState,
};
use crate::storage;
use crate::updater::{self, UpdaterHandle, UPDATE_DB_URL};

pub struct AppState {
    pub index: RwLock<Option<Arc<DrugIndex>>>,
    pub load_error: RwLock<Option<String>>,
    pub user: RwLock<UserState>,
    pub updater: UpdaterHandle,
}

impl AppState {
    pub fn new(db_path: Option<PathBuf>) -> Self {
        let mut user = storage::load_state();
        let resolved = db_path
            .or_else(|| user.prefs.db_path.as_ref().map(PathBuf::from).filter(|p| p.exists()))
            .or_else(discover_default_db);

        let (index, load_error) = match resolved {
            Some(path) => match DrugIndex::load_from_path(&path) {
                Ok(idx) => {
                    user.prefs.db_path = Some(path.to_string_lossy().to_string());
                    (Some(Arc::new(idx)), None)
                }
                Err(err) => (None, Some(err)),
            },
            None => (
                None,
                Some("Could not find dedata\\drugeye-desktop.rar or dedata\\DEB.Dll. Click 'Locate DB' or 'Update Database' to download it.".to_string()),
            ),
        };

        Self {
            index: RwLock::new(index),
            load_error: RwLock::new(load_error),
            user: RwLock::new(user),
            updater: UpdaterHandle::default(),
        }
    }

    pub fn reload_db(&self, path: &Path) -> Result<Value, String> {
        let idx = Arc::new(DrugIndex::load_from_path(path)?);
        let stats = idx.stats.clone();
        {
            let mut guard = self.index.write().unwrap();
            *guard = Some(idx);
        }
        {
            let mut err_guard = self.load_error.write().unwrap();
            *err_guard = None;
        }
        {
            let mut user = self.user.write().unwrap();
            user.prefs.db_path = Some(path.to_string_lossy().to_string());
            let _ = storage::save_state(&user);
        }
        Ok(json!({ "ok": true, "stats": stats }))
    }

    fn current_index(&self) -> Option<Arc<DrugIndex>> {
        self.index.read().unwrap().clone()
    }
}

pub fn discover_default_db() -> Option<PathBuf> {
    let exe_dir = std::env::current_exe()
        .ok()
        .and_then(|p| p.parent().map(PathBuf::from));
    let exe_grand = exe_dir
        .as_ref()
        .and_then(|d| d.parent())
        .and_then(|d| d.parent())
        .map(PathBuf::from);
    let cwd = std::env::current_dir().ok();
    let fallback = Some(PathBuf::from(r"c:\Users\Ahmed\Desktop\drug.eye"));

    let roots = [exe_dir, exe_grand, cwd, fallback];
    // Prefer the cleaner official update stream (`drugeye-desktop.rar`) first, then `DEB.Dll`
    for filename in ["drugeye-desktop.rar", "DEB.Dll"] {
        for root in roots.iter().flatten() {
            let cand = root.join("dedata").join(filename);
            if cand.is_file() {
                return Some(cand);
            }
        }
    }
    None
}

#[derive(Deserialize)]
struct IdReq {
    id: u32,
}

#[derive(Deserialize)]
struct IdsReq {
    ids: Vec<u32>,
}

#[derive(Deserialize)]
struct AutocompleteReq {
    q: String,
    limit: Option<usize>,
}

#[derive(Deserialize)]
struct ListReq {
    #[serde(default)]
    q: String,
    #[serde(default)]
    letter: Option<String>,
    #[serde(default)]
    offset: usize,
    limit: Option<usize>,
}

#[derive(Deserialize)]
struct SaveSearchReq {
    name: String,
    #[serde(default)]
    query: String,
    #[serde(default)]
    mode: SearchMode,
    market: Option<String>,
    form_category: Option<String>,
    price_min: Option<f32>,
    price_max: Option<f32>,
}

#[derive(Deserialize)]
struct DeleteSavedReq {
    id: String,
}

#[derive(Serialize)]
struct IpcError {
    error: String,
}

pub fn handle_command(state: &Arc<AppState>, cmd: &str, body: &[u8]) -> Result<Value, String> {
    match cmd {
        "init" => {
            let user = state.user.read().unwrap().clone();
            let err = state.load_error.read().unwrap().clone();
            let stats = state.current_index().map(|idx| {
                let mut s = idx.stats.clone();
                if let Some(ref p) = user.prefs.db_path {
                    s.db_path = p.clone();
                }
                s
            });
            Ok(json!({
                "ok": true,
                "stats": stats,
                "error": err,
                "user": user,
                "version": env!("CARGO_PKG_VERSION"),
                "update_url": UPDATE_DB_URL,
            }))
        }
        "search" => {
            let idx = state.current_index().ok_or("Database not loaded.")?;
            let q: SearchQuery = serde_json::from_slice(body)
                .map_err(|e| format!("Invalid search payload: {e}"))?;
            let res = idx.search(&q);
            Ok(serde_json::to_value(res).unwrap())
        }
        "autocomplete" => {
            let idx = state.current_index().ok_or("Database not loaded.")?;
            let req: AutocompleteReq = serde_json::from_slice(body)
                .map_err(|e| format!("Invalid autocomplete payload: {e}"))?;
            let items = idx.autocomplete(&req.q, req.limit.unwrap_or(10));
            Ok(json!({ "items": items }))
        }
        "get_detail" => {
            let idx = state.current_index().ok_or("Database not loaded.")?;
            let req: IdReq = serde_json::from_slice(body)
                .map_err(|e| format!("Invalid id payload: {e}"))?;
            let detail = idx.get_detail(req.id).ok_or("Drug not found.")?;
            {
                let mut user = state.user.write().unwrap();
                storage::push_history(
                    &mut user,
                    HistoryEntry {
                        id: detail.drug.id,
                        trade_name: detail.drug.trade_name.clone(),
                        arabic_name: detail.drug.arabic_name.clone(),
                        active_ingredient: detail.drug.active_ingredient.clone(),
                        price: detail.drug.price,
                        viewed_at: storage::now_unix_secs(),
                    },
                );
                let _ = storage::save_state(&user);
            }
            let user_history = state.user.read().unwrap().history.clone();
            Ok(json!({ "detail": detail, "history": user_history }))
        }
        "get_compare" => {
            let idx = state.current_index().ok_or("Database not loaded.")?;
            let req: IdsReq = serde_json::from_slice(body)
                .map_err(|e| format!("Invalid compare payload: {e}"))?;
            let mut items = Vec::new();
            for id in req.ids.into_iter().take(4) {
                if let Some(d) = idx.get_detail(id) {
                    items.push(d);
                }
            }
            Ok(json!({ "items": items }))
        }
        "list_companies" => {
            let idx = state.current_index().ok_or("Database not loaded.")?;
            let req: ListReq = serde_json::from_slice(body).unwrap_or(ListReq {
                q: String::new(),
                letter: None,
                offset: 0,
                limit: Some(120),
            });
            let (total, items) = idx.list_companies(&req.q, req.offset, req.limit.unwrap_or(120));
            Ok(json!({ "total": total, "items": items }))
        }
        "list_pharma" => {
            let idx = state.current_index().ok_or("Database not loaded.")?;
            let req: ListReq = serde_json::from_slice(body).unwrap_or(ListReq {
                q: String::new(),
                letter: None,
                offset: 0,
                limit: Some(120),
            });
            let (total, items) = idx.list_pharma(&req.q, req.offset, req.limit.unwrap_or(120));
            Ok(json!({ "total": total, "items": items }))
        }
        "list_generics" => {
            let idx = state.current_index().ok_or("Database not loaded.")?;
            let req: ListReq = serde_json::from_slice(body).unwrap_or(ListReq {
                q: String::new(),
                letter: None,
                offset: 0,
                limit: Some(90),
            });
            let (total, items) = idx.list_generics(
                &req.q,
                req.letter.as_deref(),
                req.offset,
                req.limit.unwrap_or(90),
            );
            Ok(json!({ "total": total, "items": items }))
        }
        "hub_metrics" => {
            let idx = state.current_index().ok_or("Database not loaded.")?;
            Ok(serde_json::to_value(idx.hub_metrics()).unwrap())
        }
        "check_interactions" => {
            let idx = state.current_index().ok_or("Database not loaded.")?;
            let req: IdsReq = serde_json::from_slice(body)
                .map_err(|e| format!("Invalid interactions payload: {e}"))?;
            let findings = idx.check_interactions(&req.ids);
            Ok(json!({ "findings": findings }))
        }
        "toggle_favorite" => {
            let req: IdReq = serde_json::from_slice(body)
                .map_err(|e| format!("Invalid favorite payload: {e}"))?;
            let mut user = state.user.write().unwrap();
            let added = storage::toggle_favorite(&mut user, req.id);
            let _ = storage::save_state(&user);
            Ok(json!({ "added": added, "favorites": user.favorites }))
        }
        "clear_history" => {
            let mut user = state.user.write().unwrap();
            user.history.clear();
            let _ = storage::save_state(&user);
            Ok(json!({ "ok": true, "history": [] }))
        }
        "save_search" => {
            let req: SaveSearchReq = serde_json::from_slice(body)
                .map_err(|e| format!("Invalid save_search payload: {e}"))?;
            let name = req.name.trim();
            if name.is_empty() {
                return Err("Search name cannot be empty.".to_string());
            }
            let mut user = state.user.write().unwrap();
            let entry = storage::add_saved_search(
                &mut user,
                name.to_string(),
                req.query,
                req.mode,
                req.market,
                req.form_category,
                req.price_min,
                req.price_max,
            );
            let _ = storage::save_state(&user);
            Ok(json!({ "entry": entry, "saved_searches": user.saved_searches }))
        }
        "delete_saved_search" => {
            let req: DeleteSavedReq = serde_json::from_slice(body)
                .map_err(|e| format!("Invalid delete payload: {e}"))?;
            let mut user = state.user.write().unwrap();
            user.saved_searches.retain(|s| s.id != req.id);
            let _ = storage::save_state(&user);
            Ok(json!({ "saved_searches": user.saved_searches }))
        }
        "update_prefs" => {
            let prefs: AppPrefs = serde_json::from_slice(body)
                .map_err(|e| format!("Invalid prefs payload: {e}"))?;
            let mut user = state.user.write().unwrap();
            storage::update_prefs(&mut user, prefs);
            let _ = storage::save_state(&user);
            Ok(json!({ "ok": true, "prefs": user.prefs }))
        }
        "export_csv" => {
            let idx = state.current_index().ok_or("Database not loaded.")?;
            let q: SearchQuery = serde_json::from_slice(body)
                .map_err(|e| format!("Invalid export payload: {e}"))?;
            let picked = rfd::FileDialog::new()
                .set_title("Export Grand Drug Results to CSV")
                .set_file_name("grand_drug_export.csv")
                .add_filter("CSV (UTF-8)", &["csv"])
                .save_file();
            match picked {
                Some(path) => {
                    let csv = idx.export_csv(&q);
                    std::fs::write(&path, csv.as_bytes())
                        .map_err(|e| format!("Failed to write CSV: {e}"))?;
                    Ok(json!({ "saved": true, "path": path.to_string_lossy() }))
                }
                None => Ok(json!({ "saved": false, "cancelled": true })),
            }
        }
        "pick_database" => {
            let picked = rfd::FileDialog::new()
                .set_title("Locate DrugEye Database (drugeye-desktop.rar or DEB.Dll)")
                .add_filter("DrugEye Database", &["rar", "Dll", "dll", "*"])
                .pick_file();
            match picked {
                Some(path) => state.reload_db(&path),
                None => Ok(json!({ "ok": false, "cancelled": true })),
            }
        }
        "reload_database" => {
            let current = state
                .user
                .read()
                .unwrap()
                .prefs
                .db_path
                .as_ref()
                .map(PathBuf::from)
                .or_else(discover_default_db)
                .ok_or("No database path configured.")?;
            state.reload_db(&current)
        }
        "check_update" => {
            let info = updater::check_remote_update(state)?;
            Ok(serde_json::to_value(info).unwrap())
        }
        "start_update" => {
            updater::start_background_update(Arc::clone(state))?;
            Ok(json!({ "ok": true, "started": true }))
        }
        "update_status" => {
            let st = state.updater.status.read().unwrap().clone();
            Ok(serde_json::to_value(st).unwrap())
        }
        "cancel_update" => {
            state
                .updater
                .cancel
                .store(true, std::sync::atomic::Ordering::SeqCst);
            Ok(json!({ "ok": true }))
        }
        other => Err(format!("Unknown API command: {other}")),
    }
}

pub fn handle_command_json(state: &Arc<AppState>, cmd: &str, body: &[u8]) -> (u16, Vec<u8>) {
    match handle_command(state, cmd, body) {
        Ok(val) => (200, serde_json::to_vec(&val).unwrap_or_else(|_| b"{}".to_vec())),
        Err(msg) => (
            400,
            serde_json::to_vec(&IpcError { error: msg }).unwrap_or_else(|_| b"{}".to_vec()),
        ),
    }
}
