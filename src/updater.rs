use std::collections::HashMap;
use std::fs::{self, File};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, RwLock};
use std::time::{Duration, Instant};

use serde::Serialize;

use crate::index::DrugIndex;
use crate::ipc::AppState;
use crate::model::DbStats;
use crate::parser::is_update_stream;
use crate::storage;

/// Exact update feed URLs discovered from legacy `drugeye.exe`
pub const UPDATE_DB_URL: &str = "http://www.pharorg.com/titan3/us/tools/drugeye-desktop.rar";
pub const UPDATE_NEWS_URL: &str = "http://pharorg.com/myftp/drugeye/news.txt";

#[derive(Debug, Clone, Serialize)]
pub struct RemoteUpdateInfo {
    pub url: String,
    pub available: bool,
    pub content_length: Option<u64>,
    pub last_modified: Option<String>,
    pub etag: Option<String>,
    pub news: Option<String>,
    pub local_size: Option<u64>,
    pub local_path: String,
    pub checked_at: u64,
}

#[derive(Debug, Clone, Serialize)]
pub struct UpdateDiffSummary {
    pub total_drugs: usize,
    pub prev_total: usize,
    pub new_drugs: usize,
    pub prices_changed: usize,
    pub latest_update: String,
    pub load_ms: f64,
    pub saved_path: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct UpdateStatus {
    /// idle | downloading | validating | done | cancelled | error
    pub phase: String,
    pub message: String,
    pub downloaded_bytes: u64,
    pub total_bytes: u64,
    pub speed_bps: f64,
    pub percent: f32,
    pub summary: Option<UpdateDiffSummary>,
    pub stats: Option<DbStats>,
    pub error: Option<String>,
}

impl Default for UpdateStatus {
    fn default() -> Self {
        Self {
            phase: "idle".to_string(),
            message: String::new(),
            downloaded_bytes: 0,
            total_bytes: 0,
            speed_bps: 0.0,
            percent: 0.0,
            summary: None,
            stats: None,
            error: None,
        }
    }
}

pub struct UpdaterHandle {
    pub status: RwLock<UpdateStatus>,
    pub cancel: AtomicBool,
    pub running: AtomicBool,
}

impl Default for UpdaterHandle {
    fn default() -> Self {
        Self {
            status: RwLock::new(UpdateStatus::default()),
            cancel: AtomicBool::new(false),
            running: AtomicBool::new(false),
        }
    }
}

pub fn resolve_update_target_path(current_db: Option<&Path>) -> PathBuf {
    if let Some(p) = current_db {
        if let Some(parent) = p.parent() {
            if parent
                .file_name()
                .map(|n| n.eq_ignore_ascii_case("dedata"))
                .unwrap_or(false)
            {
                return parent.join("drugeye-desktop.rar");
            }
        }
    }
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            let dedata = dir.join("dedata");
            if dedata.is_dir() {
                return dedata.join("drugeye-desktop.rar");
            }
            if let Some(grand) = dir.parent().and_then(|d| d.parent()) {
                let g_dedata = grand.join("dedata");
                if g_dedata.is_dir() {
                    return g_dedata.join("drugeye-desktop.rar");
                }
            }
            return dedata.join("drugeye-desktop.rar");
        }
    }
    PathBuf::from("dedata").join("drugeye-desktop.rar")
}

fn make_agent(timeout_secs: u64) -> ureq::Agent {
    ureq::AgentBuilder::new()
        .timeout_connect(Duration::from_secs(12))
        .timeout_read(Duration::from_secs(timeout_secs))
        .user_agent("GrandDrug/2.0 (Windows)")
        .build()
}

pub fn check_remote_update(app_state: &AppState) -> Result<RemoteUpdateInfo, String> {
    let agent = make_agent(15);
    let resp = agent
        .head(UPDATE_DB_URL)
        .call()
        .map_err(|e| format!("Failed to reach update server: {e}"))?;

    let content_length = resp
        .header("content-length")
        .and_then(|v| v.parse::<u64>().ok());
    let last_modified = resp.header("last-modified").map(|s| s.to_string());
    let etag = resp.header("etag").map(|s| s.to_string());

    // Fetch optional legacy news.txt (non-fatal if offline/404)
    let news = agent
        .get(UPDATE_NEWS_URL)
        .timeout(Duration::from_secs(6))
        .call()
        .ok()
        .and_then(|r| {
            let mut s = String::new();
            r.into_reader().take(8192).read_to_string(&mut s).ok()?;
            let trimmed = s.trim();
            if trimmed.is_empty() || trimmed.starts_with('<') {
                None
            } else {
                Some(trimmed.to_string())
            }
        });

    let current_db = app_state
        .user
        .read()
        .unwrap()
        .prefs
        .db_path
        .as_ref()
        .map(PathBuf::from);
    let target = resolve_update_target_path(current_db.as_deref());
    let local_size = fs::metadata(&target).ok().map(|m| m.len());

    let mut user = app_state.user.write().unwrap();
    let prev_etag = user.update_meta.etag.clone();
    let prev_lm = user.update_meta.last_modified.clone();
    let prev_len = user.update_meta.content_length;

    let same_etag = etag.is_some() && etag == prev_etag;
    let same_lm = last_modified.is_some() && last_modified == prev_lm;
    let same_size_disk = content_length.is_some() && content_length == local_size;
    let same_size_meta = content_length.is_some() && content_length == prev_len;

    let available = if local_size.is_none() {
        true
    } else if same_etag || same_lm {
        false
    } else if prev_etag.is_none() && prev_lm.is_none() && same_size_disk {
        // First time checking against an already-downloaded identical file
        false
    } else {
        !(same_size_disk && same_size_meta)
    };

    let now = storage::now_unix_secs();
    user.update_meta.last_checked_at = Some(now);
    let _ = storage::save_state(&user);

    Ok(RemoteUpdateInfo {
        url: UPDATE_DB_URL.to_string(),
        available,
        content_length,
        last_modified,
        etag,
        news,
        local_size,
        local_path: target.to_string_lossy().to_string(),
        checked_at: now,
    })
}

pub fn start_background_update(app_state: Arc<AppState>) -> Result<(), String> {
    if app_state
        .updater
        .running
        .compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst)
        .is_err()
    {
        return Err("An update is already running.".to_string());
    }
    app_state.updater.cancel.store(false, Ordering::SeqCst);
    {
        let mut st = app_state.updater.status.write().unwrap();
        *st = UpdateStatus {
            phase: "downloading".to_string(),
            message: "Connecting to pharorg.com…".to_string(),
            ..Default::default()
        };
    }

    std::thread::spawn(move || {
        let res = run_update_worker(&app_state);
        if let Err(err) = res {
            let mut st = app_state.updater.status.write().unwrap();
            if err == "__CANCELLED__" {
                st.phase = "cancelled".to_string();
                st.message = "Update cancelled.".to_string();
                st.error = None;
            } else {
                st.phase = "error".to_string();
                st.message = err.clone();
                st.error = Some(err);
            }
        }
        app_state.updater.running.store(false, Ordering::SeqCst);
    });

    Ok(())
}

fn run_update_worker(app_state: &Arc<AppState>) -> Result<(), String> {
    let current_db = app_state
        .user
        .read()
        .unwrap()
        .prefs
        .db_path
        .as_ref()
        .map(PathBuf::from);
    let target = resolve_update_target_path(current_db.as_deref());
    if let Some(parent) = target.parent() {
        fs::create_dir_all(parent)
            .map_err(|e| format!("Failed to create dedata directory: {e}"))?;
    }
    let tmp_path = target.with_extension("rar.tmp");
    let bak_path = target.with_extension("rar.bak");

    let agent = make_agent(120);
    let resp = agent
        .get(UPDATE_DB_URL)
        .call()
        .map_err(|e| format!("Download failed: {e}"))?;

    let total_bytes = resp
        .header("content-length")
        .and_then(|v| v.parse::<u64>().ok())
        .unwrap_or(0);
    let etag = resp.header("etag").map(|s| s.to_string());
    let last_modified = resp.header("last-modified").map(|s| s.to_string());

    {
        let mut st = app_state.updater.status.write().unwrap();
        st.total_bytes = total_bytes;
        st.message = "Downloading database update…".to_string();
    }

    let mut reader = resp.into_reader();
    let mut out = File::create(&tmp_path)
        .map_err(|e| format!("Failed to create temp file: {e}"))?;
    let mut buf = vec![0u8; 64 * 1024];
    let mut downloaded: u64 = 0;
    let started = Instant::now();
    let mut last_ui_tick = Instant::now();
    let mut head_sample: Vec<u8> = Vec::with_capacity(4096);

    loop {
        if app_state.updater.cancel.load(Ordering::SeqCst) {
            drop(out);
            let _ = fs::remove_file(&tmp_path);
            return Err("__CANCELLED__".to_string());
        }
        let n = reader
            .read(&mut buf)
            .map_err(|e| {
                let _ = fs::remove_file(&tmp_path);
                format!("Network read error: {e}")
            })?;
        if n == 0 {
            break;
        }
        if head_sample.len() < 4096 {
            let need = 4096 - head_sample.len();
            head_sample.extend_from_slice(&buf[..n.min(need)]);
        }
        out.write_all(&buf[..n]).map_err(|e| {
            let _ = fs::remove_file(&tmp_path);
            format!("Disk write error: {e}")
        })?;
        downloaded += n as u64;

        if last_ui_tick.elapsed() >= Duration::from_millis(80) || downloaded == total_bytes {
            let elapsed = started.elapsed().as_secs_f64().max(0.001);
            let speed = downloaded as f64 / elapsed;
            let pct = if total_bytes > 0 {
                ((downloaded as f64 / total_bytes as f64) * 100.0).min(100.0) as f32
            } else {
                0.0
            };
            let mut st = app_state.updater.status.write().unwrap();
            st.downloaded_bytes = downloaded;
            st.speed_bps = speed;
            st.percent = pct;
            last_ui_tick = Instant::now();
        }
    }
    out.flush()
        .map_err(|e| format!("Failed to flush download: {e}"))?;
    drop(out);

    // Quick sanity validation before parsing
    if downloaded < 1024 || !is_update_stream(&head_sample) {
        let _ = fs::remove_file(&tmp_path);
        return Err(
            "Downloaded file is not a valid DrugEye database stream (server may have returned an error page)."
                .to_string(),
        );
    }

    {
        let mut st = app_state.updater.status.write().unwrap();
        st.phase = "validating".to_string();
        st.downloaded_bytes = downloaded;
        st.total_bytes = downloaded.max(total_bytes);
        st.percent = 100.0;
        st.message = "Validating records and rebuilding search index…".to_string();
    }

    // Parse & build the full index from temp file first (guarantees zero corruption!)
    let new_index = Arc::new(DrugIndex::load_from_path(&tmp_path).map_err(|e| {
        let _ = fs::remove_file(&tmp_path);
        format!("Update validation failed: {e}")
    })?);
    if new_index.drugs.len() < 1000 {
        let _ = fs::remove_file(&tmp_path);
        return Err(format!(
            "Update rejected: only {} records found (expected > 1,000).",
            new_index.drugs.len()
        ));
    }

    // Compute diff vs previously loaded index
    let (prev_total, new_drugs, prices_changed) = {
        let old_opt = app_state.index.read().unwrap().clone();
        if let Some(old_idx) = old_opt {
            let mut old_prices: HashMap<&str, f32> = HashMap::with_capacity(old_idx.drugs.len());
            for d in &old_idx.drugs {
                old_prices.insert(d.norm_trade.as_str(), d.price);
            }
            let mut added = 0usize;
            let mut changed = 0usize;
            for d in &new_index.drugs {
                match old_prices.get(d.norm_trade.as_str()) {
                    None => added += 1,
                    Some(&op) if (d.price - op).abs() > 0.05 => changed += 1,
                    _ => {}
                }
            }
            (old_idx.drugs.len(), added, changed)
        } else {
            (0, new_index.drugs.len(), 0)
        }
    };

    // Atomic backup & replace `dedata\drugeye-desktop.rar`
    if target.exists() {
        let _ = fs::copy(&target, &bak_path);
        let _ = fs::remove_file(&target);
    }
    fs::rename(&tmp_path, &target)
        .map_err(|e| format!("Failed to finalize updated database file: {e}"))?;

    // Hot-swap active index in memory and update stats path to final location
    let mut final_stats = new_index.stats.clone();
    final_stats.db_path = target.to_string_lossy().to_string();
    {
        let mut guard = app_state.index.write().unwrap();
        // Rebuild stats path cleanly by swapping index
        *guard = Some(new_index);
    }
    {
        let mut err_guard = app_state.load_error.write().unwrap();
        *err_guard = None;
    }
    {
        let mut user = app_state.user.write().unwrap();
        let now = storage::now_unix_secs();
        user.prefs.db_path = Some(target.to_string_lossy().to_string());
        user.update_meta.last_checked_at = Some(now);
        user.update_meta.last_updated_at = Some(now);
        user.update_meta.etag = etag;
        user.update_meta.last_modified = last_modified;
        user.update_meta.content_length = Some(downloaded);
        let _ = storage::save_state(&user);
    }

    let summary = UpdateDiffSummary {
        total_drugs: final_stats.total_drugs,
        prev_total,
        new_drugs,
        prices_changed,
        latest_update: final_stats.latest_update.clone(),
        load_ms: final_stats.load_ms,
        saved_path: target.to_string_lossy().to_string(),
    };

    {
        let mut st = app_state.updater.status.write().unwrap();
        st.phase = "done".to_string();
        st.message = format!(
            "Updated successfully: {} drugs ({} new, {} price changes).",
            summary.total_drugs, summary.new_drugs, summary.prices_changed
        );
        st.summary = Some(summary);
        st.stats = Some(final_stats);
        st.error = None;
    }

    Ok(())
}
