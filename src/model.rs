use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Drug {
    pub id: u32,
    pub record_index: u32,
    pub trade_name: String,
    pub arabic_name: String,
    pub active_ingredient: String,
    pub ingredients: Vec<String>,
    pub company: String,
    pub origin_country: String,
    pub agent: String,
    pub mfg_country: String,
    pub price: f32,
    pub old_price: Option<f32>,
    pub price_delta: Option<f32>,
    pub price_delta_pct: Option<f32>,
    pub strips: u16,
    pub release_year: u16,
    pub pack_qty: u16,
    pub market: String,
    pub market_raw: String,
    pub pack_unit: String,
    pub dosage_form: String,
    pub form_category: String,
    pub strength_value: f32,
    pub strength_unit: String,
    pub code: String,
    pub updated_at: String,
    pub updated_sort: u64,
    pub pharmacology: String,
    pub pharma_parts: Vec<String>,
    pub description: String,
    pub is_shortage: bool,
    pub is_expired: bool,
    pub is_discontinued: bool,
    pub has_monograph: bool,
    // Precomputed normalized search fields (not serialized to UI)
    #[serde(skip)]
    pub norm_trade: String,
    #[serde(skip)]
    pub norm_arabic: String,
    #[serde(skip)]
    pub norm_active: String,
    #[serde(skip)]
    pub norm_ingredients: Vec<String>,
    #[serde(skip)]
    pub norm_company: String,
    #[serde(skip)]
    pub norm_pharma: String,
    #[serde(skip)]
    pub norm_form: String,
    #[serde(skip)]
    pub norm_code: String,
    #[serde(skip)]
    pub norm_all: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct DrugSummary {
    pub id: u32,
    pub trade_name: String,
    pub arabic_name: String,
    pub active_ingredient: String,
    pub company: String,
    pub price: f32,
    pub old_price: Option<f32>,
    pub price_delta: Option<f32>,
    pub price_delta_pct: Option<f32>,
    pub strips: u16,
    pub pack_qty: u16,
    pub pack_unit: String,
    pub dosage_form: String,
    pub form_category: String,
    pub market: String,
    pub release_year: u16,
    pub updated_at: String,
    pub pharmacology: String,
    pub is_shortage: bool,
    pub is_expired: bool,
    pub has_monograph: bool,
    pub similar_count: u32,
    pub alt_count: u32,
    pub unit_price: Option<f32>,
    pub strip_price: Option<f32>,
}

#[derive(Debug, Clone, Serialize)]
pub struct DrugDetail {
    pub drug: DrugSummary,
    pub ingredients: Vec<String>,
    pub origin_country: String,
    pub agent: String,
    pub mfg_country: String,
    pub strength_value: f32,
    pub strength_unit: String,
    pub code: String,
    pub pharma_parts: Vec<String>,
    pub description: String,
    pub record_index: u32,
    pub is_discontinued: bool,
    pub market_raw: String,
    pub similars: Vec<DrugSummary>,
    pub alternatives: Vec<DrugSummary>,
    pub same_company: Vec<DrugSummary>,
    pub same_company_total: usize,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum SearchMode {
    Smart,
    Trade,
    TradeForm,
    Active,
    ActiveForm,
    Arabic,
    Pharmacology,
    Company,
    Code,
    Wildcard,
}

impl Default for SearchMode {
    fn default() -> Self {
        Self::Smart
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum SortKey {
    Relevance,
    NameAsc,
    NameDesc,
    PriceAsc,
    PriceDesc,
    UpdatedDesc,
    YearDesc,
    DeltaPctDesc,
    CompanyAsc,
}

impl Default for SortKey {
    fn default() -> Self {
        Self::Relevance
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum PriceStatusFilter {
    All,
    Increased,
    Decreased,
    Unchanged,
    HasOldPrice,
    Shortage,
    Expired,
}

impl Default for PriceStatusFilter {
    fn default() -> Self {
        Self::All
    }
}

#[derive(Debug, Clone, Default, Deserialize)]
pub struct SearchQuery {
    #[serde(default)]
    pub q: String,
    #[serde(default)]
    pub mode: SearchMode,
    #[serde(default)]
    pub sort: SortKey,
    pub price_min: Option<f32>,
    pub price_max: Option<f32>,
    pub market: Option<String>,
    pub form_category: Option<String>,
    pub company: Option<String>,
    pub pharmacology: Option<String>,
    #[serde(default)]
    pub pharma_any: Option<Vec<String>>,
    #[serde(default)]
    pub letter: Option<String>,
    #[serde(default)]
    pub price_status: PriceStatusFilter,
    #[serde(default)]
    pub has_monograph: bool,
    #[serde(default)]
    pub offset: usize,
    pub limit: Option<usize>,
    pub ids_only: Option<Vec<u32>>,
}

#[derive(Debug, Clone, Serialize)]
pub struct SearchResponse {
    pub total: usize,
    pub offset: usize,
    pub limit: usize,
    pub elapsed_ms: f64,
    pub items: Vec<DrugSummary>,
    pub suggestions: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct SuggestionItem {
    pub text: String,
    pub subtitle: String,
    pub kind: String,
    pub id: Option<u32>,
}

#[derive(Debug, Clone, Serialize)]
pub struct FacetBucket {
    pub label: String,
    pub count: usize,
    pub avg_price: f32,
}

#[derive(Debug, Clone, Serialize)]
pub struct CompanyEntry {
    pub name: String,
    pub count: usize,
    pub avg_price: f32,
    pub country: String,
    pub markets: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct PharmaEntry {
    pub class_name: String,
    pub root_group: String,
    pub count: usize,
    pub avg_price: f32,
    pub sample_drugs: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct GenericEntry {
    pub name: String,
    pub search_key: String,
    pub count: usize,
    pub min_price: f32,
    pub max_price: f32,
    pub avg_price: f32,
    pub top_form: String,
    pub sample_brands: Vec<String>,
    pub shortage_count: usize,
}

#[derive(Debug, Clone, Serialize)]
pub struct HubFrequentItem {
    pub key: String,
    pub title: String,
    pub active_ingredient: String,
    pub dosage_form: String,
    pub form_kind: String,
    pub matched_id: Option<u32>,
    pub count: usize,
    pub min_price: f32,
    pub max_price: f32,
    pub is_shortage: bool,
    pub search_query: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct HubClassItem {
    pub key: String,
    pub title: String,
    pub query_terms: Vec<String>,
    pub count: usize,
    pub min_price: f32,
    pub max_price: f32,
    pub avg_price: f32,
}

#[derive(Debug, Clone, Serialize)]
pub struct HubMetrics {
    pub frequent_lookups: Vec<HubFrequentItem>,
    pub therapeutic_classes: Vec<HubClassItem>,
    pub synced_pct: u8,
}

#[derive(Debug, Clone, Serialize)]
pub struct DdiFinding {
    pub drug_a_id: u32,
    pub drug_a_name: String,
    pub drug_b_id: u32,
    pub drug_b_name: String,
    pub severity: String,
    pub source: String,
    pub summary: String,
    pub excerpt: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct PriceBin {
    pub label: String,
    pub count: usize,
}

#[derive(Debug, Clone, Serialize)]
pub struct DbStats {
    pub db_path: String,
    pub db_size_mb: f32,
    pub load_ms: f64,
    pub total_slots: usize,
    pub total_drugs: usize,
    pub continuation_slots: usize,
    pub empty_slots: usize,
    pub unique_ingredients: usize,
    pub unique_companies: usize,
    pub unique_pharma_classes: usize,
    pub with_monograph: usize,
    pub with_arabic: usize,
    pub with_old_price: usize,
    pub price_increased_count: usize,
    pub price_decreased_count: usize,
    pub price_unchanged_count: usize,
    pub shortage_count: usize,
    pub expired_count: usize,
    pub avg_price: f32,
    pub median_price: f32,
    pub max_price: f32,
    pub latest_update: String,
    pub market_facets: Vec<FacetBucket>,
    pub form_facets: Vec<FacetBucket>,
    pub price_histogram: Vec<PriceBin>,
    pub top_increases: Vec<DrugSummary>,
    pub recently_updated: Vec<DrugSummary>,
    pub year_counts: Vec<FacetBucket>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HistoryEntry {
    pub id: u32,
    pub trade_name: String,
    pub arabic_name: String,
    pub active_ingredient: String,
    pub price: f32,
    pub viewed_at: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SavedSearch {
    pub id: String,
    pub name: String,
    pub query: String,
    pub mode: SearchMode,
    pub market: Option<String>,
    pub form_category: Option<String>,
    pub price_min: Option<f32>,
    pub price_max: Option<f32>,
    pub created_at: u64,
}

fn default_lang() -> String {
    "en".to_string()
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppPrefs {
    pub theme: String,
    pub density: String,
    pub sidebar_collapsed: bool,
    pub db_path: Option<String>,
    #[serde(default = "default_lang")]
    pub lang: String,
}

impl Default for AppPrefs {
    fn default() -> Self {
        Self {
            theme: "light".to_string(),
            density: "comfortable".to_string(),
            sidebar_collapsed: false,
            db_path: None,
            lang: default_lang(),
        }
    }
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct UpdateMeta {
    pub last_checked_at: Option<u64>,
    pub last_updated_at: Option<u64>,
    pub etag: Option<String>,
    pub last_modified: Option<String>,
    pub content_length: Option<u64>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct UserState {
    #[serde(default)]
    pub favorites: Vec<u32>,
    #[serde(default)]
    pub history: Vec<HistoryEntry>,
    #[serde(default)]
    pub saved_searches: Vec<SavedSearch>,
    #[serde(default)]
    pub prefs: AppPrefs,
    #[serde(default)]
    pub update_meta: UpdateMeta,
}
