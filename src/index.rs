use std::cmp::Ordering;
use std::collections::{HashMap, HashSet};
use std::path::Path;
use std::time::Instant;

use crate::model::{
    CompanyEntry, DbStats, DdiFinding, Drug, DrugDetail, DrugSummary, FacetBucket, GenericEntry,
    HubClassItem, HubFrequentItem, HubMetrics, PharmaEntry, PriceBin, PriceStatusFilter,
    SearchMode, SearchQuery, SearchResponse, SortKey, SuggestionItem,
};
use crate::parser::{normalize_search, parse_deb_file};

pub struct DrugIndex {
    pub drugs: Vec<Drug>,
    pub stats: DbStats,
    pub similar_groups: HashMap<String, Vec<u32>>,
    pub pharma_groups: HashMap<String, Vec<u32>>,
    pub company_groups: HashMap<String, Vec<u32>>,
    pub companies_directory: Vec<CompanyEntry>,
    pub pharma_directory: Vec<PharmaEntry>,
    pub generics_directory: Vec<GenericEntry>,
}

fn ingredient_key(drug: &Drug) -> Option<String> {
    if drug.norm_ingredients.is_empty() {
        return None;
    }
    // Strip parenthetical synonyms like "paracetamol(acetaminophen)" for cleaner matching
    let mut parts: Vec<String> = drug
        .norm_ingredients
        .iter()
        .map(|s| {
            s.split('(')
                .next()
                .unwrap_or(s)
                .trim()
                .to_string()
        })
        .filter(|s| !s.is_empty())
        .collect();
    parts.sort();
    parts.dedup();
    if parts.is_empty() {
        None
    } else {
        Some(parts.join(" + "))
    }
}

fn wildcard_match(text: &str, pattern: &str) -> bool {
    if !pattern.contains('*') && !pattern.contains('?') {
        return text.contains(pattern);
    }
    let t: Vec<char> = text.chars().collect();
    let p: Vec<char> = pattern.chars().collect();
    let (mut ti, mut pi) = (0usize, 0usize);
    let mut star_idx: Option<usize> = None;
    let mut match_idx = 0usize;
    while ti < t.len() {
        if pi < p.len() && (p[pi] == '?' || p[pi] == t[ti]) {
            ti += 1;
            pi += 1;
        } else if pi < p.len() && p[pi] == '*' {
            star_idx = Some(pi);
            match_idx = ti;
            pi += 1;
        } else if let Some(si) = star_idx {
            pi = si + 1;
            match_idx += 1;
            ti = match_idx;
        } else {
            return false;
        }
    }
    while pi < p.len() && p[pi] == '*' {
        pi += 1;
    }
    pi == p.len()
}

fn compute_unit_prices(drug: &Drug) -> (Option<f32>, Option<f32>) {
    if drug.price <= 0.0 {
        return (None, None);
    }
    let is_countable = matches!(
        drug.form_category.as_str(),
        "Tablets" | "Capsules" | "Suppository" | "Sachets / Powder" | "Injection / Vial"
    );
    let unit_price = if is_countable && drug.pack_qty > 1 {
        Some(((drug.price / drug.pack_qty as f32) * 100.0).round() / 100.0)
    } else {
        None
    };
    let strip_price = if drug.strips > 1 {
        Some(((drug.price / drug.strips as f32) * 100.0).round() / 100.0)
    } else {
        None
    };
    (unit_price, strip_price)
}

impl DrugIndex {
    pub fn load_from_path(path: &Path) -> Result<Self, String> {
        let parsed = parse_deb_file(path)?;
        let drugs = parsed.drugs;

        let mut similar_groups: HashMap<String, Vec<u32>> = HashMap::new();
        let mut pharma_groups: HashMap<String, Vec<u32>> = HashMap::new();
        let mut company_groups: HashMap<String, Vec<u32>> = HashMap::new();

        let mut market_map: HashMap<String, (usize, f64)> = HashMap::new();
        let mut form_map: HashMap<String, (usize, f64)> = HashMap::new();
        let mut year_map: HashMap<u16, (usize, f64)> = HashMap::new();
        let mut company_meta: HashMap<String, (usize, f64, String, HashSet<String>)> =
            HashMap::new();
        let mut pharma_meta: HashMap<String, (usize, f64, Vec<String>)> = HashMap::new();
        let mut unique_ingredients: HashSet<String> = HashSet::new();

        let mut with_monograph = 0usize;
        let mut with_arabic = 0usize;
        let mut with_old_price = 0usize;
        let mut price_increased_count = 0usize;
        let mut price_decreased_count = 0usize;
        let mut price_unchanged_count = 0usize;
        let mut shortage_count = 0usize;
        let mut expired_count = 0usize;
        let mut prices: Vec<f32> = Vec::with_capacity(drugs.len());
        let mut max_price = 0.0f32;
        let mut latest_sort = 0u64;
        let mut latest_update = String::new();

        for d in &drugs {
            if let Some(key) = ingredient_key(d) {
                similar_groups.entry(key).or_default().push(d.id);
            }
            for ing in &d.norm_ingredients {
                unique_ingredients.insert(ing.clone());
            }
            if !d.norm_pharma.is_empty() {
                pharma_groups
                    .entry(d.norm_pharma.clone())
                    .or_default()
                    .push(d.id);
                let pm = pharma_meta
                    .entry(d.pharmacology.clone())
                    .or_insert_with(|| (0, 0.0, Vec::new()));
                pm.0 += 1;
                if d.price > 0.0 {
                    pm.1 += d.price as f64;
                }
                if pm.2.len() < 3 {
                    pm.2.push(d.trade_name.clone());
                }
            }
            if !d.norm_company.is_empty() {
                company_groups
                    .entry(d.norm_company.clone())
                    .or_default()
                    .push(d.id);
                let cm = company_meta
                    .entry(d.company.clone())
                    .or_insert_with(|| (0, 0.0, d.origin_country.clone(), HashSet::new()));
                cm.0 += 1;
                if d.price > 0.0 {
                    cm.1 += d.price as f64;
                }
                if cm.2.is_empty() && !d.origin_country.is_empty() {
                    cm.2 = d.origin_country.clone();
                }
                cm.3.insert(d.market.clone());
            }

            let mm = market_map.entry(d.market.clone()).or_insert((0, 0.0));
            mm.0 += 1;
            if d.price > 0.0 {
                mm.1 += d.price as f64;
            }

            let fm = form_map.entry(d.form_category.clone()).or_insert((0, 0.0));
            fm.0 += 1;
            if d.price > 0.0 {
                fm.1 += d.price as f64;
            }

            if d.release_year >= 1990 && d.release_year <= 2030 {
                let ym = year_map.entry(d.release_year).or_insert((0, 0.0));
                ym.0 += 1;
                if d.price > 0.0 {
                    ym.1 += d.price as f64;
                }
            }

            if d.has_monograph {
                with_monograph += 1;
            }
            if !d.arabic_name.is_empty() {
                with_arabic += 1;
            }
            if let Some(delta) = d.price_delta {
                with_old_price += 1;
                if delta > 0.01 {
                    price_increased_count += 1;
                } else if delta < -0.01 {
                    price_decreased_count += 1;
                } else {
                    price_unchanged_count += 1;
                }
            }
            if d.is_shortage {
                shortage_count += 1;
            }
            if d.is_expired {
                expired_count += 1;
            }
            if d.price > 0.0 {
                prices.push(d.price);
                if d.price > max_price {
                    max_price = d.price;
                }
            }
            if d.updated_sort > latest_sort {
                latest_sort = d.updated_sort;
                latest_update = d.updated_at.clone();
            }
        }

        // Sort similar groups by price ascending for instant cheapest-first lookup
        for ids in similar_groups.values_mut() {
            ids.sort_by(|&a, &b| {
                let pa = drugs[a as usize].price;
                let pb = drugs[b as usize].price;
                let ca = if pa <= 0.0 { f32::MAX } else { pa };
                let cb = if pb <= 0.0 { f32::MAX } else { pb };
                ca.partial_cmp(&cb).unwrap_or(Ordering::Equal)
            });
        }

        prices.sort_by(|a, b| a.partial_cmp(b).unwrap_or(Ordering::Equal));
        let avg_price = if prices.is_empty() {
            0.0
        } else {
            (prices.iter().map(|&p| p as f64).sum::<f64>() / prices.len() as f64) as f32
        };
        let median_price = if prices.is_empty() {
            0.0
        } else {
            prices[prices.len() / 2]
        };

        let mut market_facets: Vec<FacetBucket> = market_map
            .into_iter()
            .map(|(label, (count, sum))| FacetBucket {
                label,
                count,
                avg_price: if count > 0 { (sum / count as f64) as f32 } else { 0.0 },
            })
            .collect();
        market_facets.sort_by(|a, b| b.count.cmp(&a.count));

        let mut form_facets: Vec<FacetBucket> = form_map
            .into_iter()
            .map(|(label, (count, sum))| FacetBucket {
                label,
                count,
                avg_price: if count > 0 { (sum / count as f64) as f32 } else { 0.0 },
            })
            .collect();
        form_facets.sort_by(|a, b| b.count.cmp(&a.count));

        let mut year_counts: Vec<FacetBucket> = year_map
            .into_iter()
            .filter(|(y, _)| *y >= 2010)
            .map(|(y, (count, sum))| FacetBucket {
                label: y.to_string(),
                count,
                avg_price: if count > 0 { (sum / count as f64) as f32 } else { 0.0 },
            })
            .collect();
        year_counts.sort_by(|a, b| a.label.cmp(&b.label));

        let price_buckets: &[(f32, f32, &str)] = &[
            (0.01, 25.0, "≤ 25"),
            (25.0, 50.0, "25–50"),
            (50.0, 100.0, "50–100"),
            (100.0, 200.0, "100–200"),
            (200.0, 500.0, "200–500"),
            (500.0, 1000.0, "500–1k"),
            (1000.0, 5000.0, "1k–5k"),
            (5000.0, f32::MAX, "> 5k"),
        ];
        let mut hist_counts = vec![0usize; price_buckets.len()];
        for &p in &prices {
            for (idx, &(lo, hi, _)) in price_buckets.iter().enumerate() {
                if p >= lo && p < hi {
                    hist_counts[idx] += 1;
                    break;
                }
            }
        }
        let price_histogram = price_buckets
            .iter()
            .zip(hist_counts)
            .map(|(&(_, _, label), count)| PriceBin {
                label: label.to_string(),
                count,
            })
            .collect();

        let mut companies_directory: Vec<CompanyEntry> = company_meta
            .into_iter()
            .map(|(name, (count, sum, country, mk))| {
                let mut markets: Vec<String> = mk.into_iter().collect();
                markets.sort();
                CompanyEntry {
                    name,
                    count,
                    avg_price: if count > 0 { (sum / count as f64) as f32 } else { 0.0 },
                    country,
                    markets,
                }
            })
            .collect();
        companies_directory.sort_by(|a, b| b.count.cmp(&a.count).then(a.name.cmp(&b.name)));

        let mut pharma_directory: Vec<PharmaEntry> = pharma_meta
            .into_iter()
            .map(|(class_name, (count, sum, sample_drugs))| {
                let root_group = class_name
                    .split('.')
                    .next()
                    .unwrap_or(&class_name)
                    .trim()
                    .to_string();
                PharmaEntry {
                    class_name,
                    root_group,
                    count,
                    avg_price: if count > 0 { (sum / count as f64) as f32 } else { 0.0 },
                    sample_drugs,
                }
            })
            .collect();
        pharma_directory.sort_by(|a, b| b.count.cmp(&a.count).then(a.class_name.cmp(&b.class_name)));

        let unique_companies = companies_directory.len();
        let unique_pharma_classes = pharma_directory.len();

        // Build generics directory grouped by canonical active ingredient key
        let mut generics_directory: Vec<GenericEntry> = similar_groups
            .iter()
            .filter_map(|(key, ids)| {
                if key.is_empty() || ids.is_empty() {
                    return None;
                }
                let mut min_p = f32::MAX;
                let mut max_p = 0.0f32;
                let mut sum_p = 0.0f64;
                let mut priced = 0usize;
                let mut shortage = 0usize;
                let mut form_counts: HashMap<&str, usize> = HashMap::new();
                let mut sample_brands: Vec<String> = Vec::new();
                let mut display_name = String::new();

                for &id in ids {
                    let d = &drugs[id as usize];
                    if display_name.is_empty() && !d.active_ingredient.trim().is_empty() {
                        display_name = d.active_ingredient.trim().to_string();
                    }
                    if d.price > 0.0 {
                        if d.price < min_p {
                            min_p = d.price;
                        }
                        if d.price > max_p {
                            max_p = d.price;
                        }
                        sum_p += d.price as f64;
                        priced += 1;
                    }
                    if d.is_shortage {
                        shortage += 1;
                    }
                    if !d.form_category.is_empty() {
                        *form_counts.entry(d.form_category.as_str()).or_insert(0) += 1;
                    }
                    if sample_brands.len() < 3 {
                        sample_brands.push(d.trade_name.clone());
                    }
                }
                if display_name.is_empty() {
                    display_name = key.clone();
                }
                let top_form = form_counts
                    .into_iter()
                    .max_by_key(|&(_, c)| c)
                    .map(|(f, _)| f.to_string())
                    .unwrap_or_default();

                Some(GenericEntry {
                    name: display_name,
                    search_key: key.clone(),
                    count: ids.len(),
                    min_price: if min_p == f32::MAX { 0.0 } else { min_p },
                    max_price: max_p,
                    avg_price: if priced > 0 {
                        (sum_p / priced as f64) as f32
                    } else {
                        0.0
                    },
                    top_form,
                    sample_brands,
                    shortage_count: shortage,
                })
            })
            .collect();
        generics_directory.sort_by(|a, b| b.count.cmp(&a.count).then(a.name.cmp(&b.name)));

        let mut index = Self {
            drugs,
            stats: DbStats {
                db_path: path.to_string_lossy().to_string(),
                db_size_mb: ((parsed.db_size_bytes as f64 / (1024.0 * 1024.0)) * 100.0).round()
                    as f32
                    / 100.0,
                load_ms: (parsed.load_ms * 10.0).round() / 10.0,
                total_slots: parsed.total_slots,
                total_drugs: 0,
                continuation_slots: parsed.continuation_slots,
                empty_slots: parsed.empty_slots,
                unique_ingredients: unique_ingredients.len(),
                unique_companies,
                unique_pharma_classes,
                with_monograph,
                with_arabic,
                with_old_price,
                price_increased_count,
                price_decreased_count,
                price_unchanged_count,
                shortage_count,
                expired_count,
                avg_price: (avg_price * 100.0).round() / 100.0,
                median_price: (median_price * 100.0).round() / 100.0,
                max_price,
                latest_update,
                market_facets,
                form_facets,
                price_histogram,
                top_increases: Vec::new(),
                recently_updated: Vec::new(),
                year_counts,
            },
            similar_groups,
            pharma_groups,
            company_groups,
            companies_directory,
            pharma_directory,
            generics_directory,
        };
        index.stats.total_drugs = index.drugs.len();

        // Populate top price increases (exclude tiny <5 EGP old prices to avoid noisy % spikes)
        let mut inc_ids: Vec<u32> = index
            .drugs
            .iter()
            .filter(|d| {
                matches!((d.old_price, d.price_delta_pct), (Some(old), Some(pct)) if old >= 10.0 && pct > 0.0 && !d.is_expired)
            })
            .map(|d| d.id)
            .collect();
        inc_ids.sort_by(|&a, &b| {
            let pa = index.drugs[a as usize].price_delta_pct.unwrap_or(0.0);
            let pb = index.drugs[b as usize].price_delta_pct.unwrap_or(0.0);
            pb.partial_cmp(&pa).unwrap_or(Ordering::Equal)
        });
        index.stats.top_increases = inc_ids
            .into_iter()
            .take(12)
            .map(|id| index.to_summary(&index.drugs[id as usize]))
            .collect();

        // Populate recently updated drugs
        let mut rec_ids: Vec<u32> = index
            .drugs
            .iter()
            .filter(|d| d.updated_sort > 0)
            .map(|d| d.id)
            .collect();
        rec_ids.sort_by(|&a, &b| {
            index.drugs[b as usize]
                .updated_sort
                .cmp(&index.drugs[a as usize].updated_sort)
        });
        index.stats.recently_updated = rec_ids
            .into_iter()
            .take(12)
            .map(|id| index.to_summary(&index.drugs[id as usize]))
            .collect();

        Ok(index)
    }

    pub fn to_summary(&self, drug: &Drug) -> DrugSummary {
        let similar_count = ingredient_key(drug)
            .and_then(|k| self.similar_groups.get(&k))
            .map(|v| v.len().saturating_sub(1) as u32)
            .unwrap_or(0);
        let alt_count = if !drug.norm_pharma.is_empty() {
            let same_ing_key = ingredient_key(drug);
            self.pharma_groups
                .get(&drug.norm_pharma)
                .map(|v| {
                    v.iter()
                        .filter(|&&oid| {
                            oid != drug.id && ingredient_key(&self.drugs[oid as usize]) != same_ing_key
                        })
                        .count() as u32
                })
                .unwrap_or(0)
        } else {
            0
        };
        let (unit_price, strip_price) = compute_unit_prices(drug);

        DrugSummary {
            id: drug.id,
            trade_name: drug.trade_name.clone(),
            arabic_name: drug.arabic_name.clone(),
            active_ingredient: drug.active_ingredient.clone(),
            company: drug.company.clone(),
            price: drug.price,
            old_price: drug.old_price,
            price_delta: drug.price_delta,
            price_delta_pct: drug.price_delta_pct,
            strips: drug.strips,
            pack_qty: drug.pack_qty,
            pack_unit: drug.pack_unit.clone(),
            dosage_form: drug.dosage_form.clone(),
            form_category: drug.form_category.clone(),
            market: drug.market.clone(),
            release_year: drug.release_year,
            updated_at: drug.updated_at.clone(),
            pharmacology: drug.pharmacology.clone(),
            is_shortage: drug.is_shortage,
            is_expired: drug.is_expired,
            has_monograph: drug.has_monograph,
            similar_count,
            alt_count,
            unit_price,
            strip_price,
        }
    }

    pub fn get_detail(&self, id: u32) -> Option<DrugDetail> {
        let drug = self.drugs.get(id as usize)?;
        let my_key = ingredient_key(drug);

        let similars: Vec<DrugSummary> = my_key
            .as_ref()
            .and_then(|k| self.similar_groups.get(k))
            .map(|ids| {
                ids.iter()
                    .filter(|&&oid| oid != id)
                    .take(80)
                    .map(|&oid| self.to_summary(&self.drugs[oid as usize]))
                    .collect()
            })
            .unwrap_or_default();

        let mut alt_ids: Vec<u32> = if !drug.norm_pharma.is_empty() {
            self.pharma_groups
                .get(&drug.norm_pharma)
                .map(|ids| {
                    ids.iter()
                        .copied()
                        .filter(|&oid| {
                            oid != id && ingredient_key(&self.drugs[oid as usize]) != my_key
                        })
                        .collect()
                })
                .unwrap_or_default()
        } else {
            Vec::new()
        };
        alt_ids.sort_by(|&a, &b| {
            let pa = self.drugs[a as usize].price;
            let pb = self.drugs[b as usize].price;
            let ca = if pa <= 0.0 { f32::MAX } else { pa };
            let cb = if pb <= 0.0 { f32::MAX } else { pb };
            ca.partial_cmp(&cb).unwrap_or(Ordering::Equal)
        });
        let alternatives: Vec<DrugSummary> = alt_ids
            .into_iter()
            .take(80)
            .map(|oid| self.to_summary(&self.drugs[oid as usize]))
            .collect();

        let same_company_all: Vec<u32> = if !drug.norm_company.is_empty() {
            self.company_groups
                .get(&drug.norm_company)
                .map(|ids| ids.iter().copied().filter(|&oid| oid != id).collect())
                .unwrap_or_default()
        } else {
            Vec::new()
        };
        let same_company_total = same_company_all.len();
        let same_company: Vec<DrugSummary> = same_company_all
            .into_iter()
            .take(40)
            .map(|oid| self.to_summary(&self.drugs[oid as usize]))
            .collect();

        Some(DrugDetail {
            drug: self.to_summary(drug),
            ingredients: drug.ingredients.clone(),
            origin_country: drug.origin_country.clone(),
            agent: drug.agent.clone(),
            mfg_country: drug.mfg_country.clone(),
            strength_value: drug.strength_value,
            strength_unit: drug.strength_unit.clone(),
            code: drug.code.clone(),
            pharma_parts: drug.pharma_parts.clone(),
            description: drug.description.clone(),
            record_index: drug.record_index,
            is_discontinued: drug.is_discontinued,
            market_raw: drug.market_raw.clone(),
            similars,
            alternatives,
            same_company,
            same_company_total,
        })
    }

    pub fn search(&self, query: &SearchQuery) -> SearchResponse {
        let start = Instant::now();
        let q_norm = normalize_search(&query.q);
        let tokens: Vec<&str> = q_norm.split_whitespace().collect();
        let use_wildcard = query.mode == SearchMode::Wildcard
            || (q_norm.contains('*') || q_norm.contains('?'));

        let market_filter = query.market.as_deref().filter(|s| !s.is_empty() && *s != "all");
        let form_filter = query
            .form_category
            .as_deref()
            .filter(|s| !s.is_empty() && *s != "all");
        let company_filter = query
            .company
            .as_deref()
            .filter(|s| !s.is_empty())
            .map(normalize_search);
        let pharma_filter = query
            .pharmacology
            .as_deref()
            .filter(|s| !s.is_empty())
            .map(normalize_search);
        let pharma_any: Option<Vec<String>> = query.pharma_any.as_ref().and_then(|list| {
            let v: Vec<String> = list
                .iter()
                .map(|s| normalize_search(s))
                .filter(|s| !s.is_empty())
                .collect();
            if v.is_empty() { None } else { Some(v) }
        });
        let letter_filter = query
            .letter
            .as_deref()
            .map(|s| s.trim().to_ascii_lowercase())
            .filter(|s| !s.is_empty() && s != "all");
        let id_set: Option<HashSet<u32>> = query
            .ids_only
            .as_ref()
            .map(|ids| ids.iter().copied().collect());

        let mut scored: Vec<(i32, u32)> = Vec::with_capacity(if tokens.is_empty() {
            self.drugs.len()
        } else {
            1024
        });

        for d in &self.drugs {
            if let Some(ref set) = id_set {
                if !set.contains(&d.id) {
                    continue;
                }
            }
            if let Some(min_p) = query.price_min {
                if d.price < min_p {
                    continue;
                }
            }
            if let Some(max_p) = query.price_max {
                if d.price > max_p {
                    continue;
                }
            }
            if let Some(mf) = market_filter {
                if d.market != mf {
                    continue;
                }
            }
            if let Some(ff) = form_filter {
                if d.form_category != ff {
                    continue;
                }
            }
            if let Some(ref cf) = company_filter {
                if &d.norm_company != cf && !d.norm_company.contains(cf.as_str()) {
                    continue;
                }
            }
            if let Some(ref pf) = pharma_filter {
                if !d.norm_pharma.contains(pf.as_str()) {
                    continue;
                }
            }
            if let Some(ref p_list) = pharma_any {
                if !p_list.iter().any(|t| d.norm_pharma.contains(t.as_str())) {
                    continue;
                }
            }
            if let Some(ref lf) = letter_filter {
                let first = d.norm_trade.chars().next();
                if lf == "#" {
                    if matches!(first, Some(c) if c.is_ascii_alphabetic()) {
                        continue;
                    }
                } else if let Some(target_ch) = lf.chars().next() {
                    if first != Some(target_ch) {
                        continue;
                    }
                }
            }
            if query.has_monograph && !d.has_monograph {
                continue;
            }
            match query.price_status {
                PriceStatusFilter::All => {}
                PriceStatusFilter::Increased => {
                    if !matches!(d.price_delta, Some(v) if v > 0.01) {
                        continue;
                    }
                }
                PriceStatusFilter::Decreased => {
                    if !matches!(d.price_delta, Some(v) if v < -0.01) {
                        continue;
                    }
                }
                PriceStatusFilter::Unchanged => {
                    if !matches!(d.price_delta, Some(v) if v.abs() <= 0.01) {
                        continue;
                    }
                }
                PriceStatusFilter::HasOldPrice => {
                    if d.old_price.is_none() {
                        continue;
                    }
                }
                PriceStatusFilter::Shortage => {
                    if !d.is_shortage {
                        continue;
                    }
                }
                PriceStatusFilter::Expired => {
                    if !d.is_expired {
                        continue;
                    }
                }
            }

            if q_norm.is_empty() {
                let mut base = if d.updated_sort > 0 { 10 } else { 0 };
                if d.has_monograph {
                    base += 5;
                }
                if !d.is_expired && !d.is_shortage {
                    base += 3;
                }
                scored.push((base, d.id));
                continue;
            }

            let score = if use_wildcard && matches!(query.mode, SearchMode::Wildcard | SearchMode::Smart | SearchMode::Trade) {
                let pat = if q_norm.contains('*') || q_norm.contains('?') {
                    q_norm.clone()
                } else {
                    format!("*{q_norm}*")
                };
                if wildcard_match(&d.norm_trade, &pat) {
                    200
                } else if wildcard_match(&d.norm_active, &pat) {
                    150
                } else if wildcard_match(&d.norm_arabic, &pat) {
                    140
                } else {
                    continue;
                }
            } else {
                match score_drug(d, query.mode, &q_norm, &tokens) {
                    Some(s) => s,
                    None => continue,
                }
            };
            scored.push((score, d.id));
        }

        // Preserve exact ordering for id_set if user passed favorites/history order and sort=Relevance
        if let Some(ref ids) = query.ids_only {
            if query.sort == SortKey::Relevance && q_norm.is_empty() {
                let pos: HashMap<u32, usize> = ids.iter().enumerate().map(|(i, &id)| (id, i)).collect();
                scored.sort_by_key(|&(_, id)| pos.get(&id).copied().unwrap_or(usize::MAX));
            } else {
                self.sort_results(&mut scored, query.sort, q_norm.is_empty());
            }
        } else {
            self.sort_results(&mut scored, query.sort, q_norm.is_empty());
        }

        let total = scored.len();
        let offset = query.offset.min(total);
        let limit = query.limit.unwrap_or(80).clamp(1, 500);
        let items: Vec<DrugSummary> = scored
            .into_iter()
            .skip(offset)
            .take(limit)
            .map(|(_, id)| self.to_summary(&self.drugs[id as usize]))
            .collect();

        let suggestions = if total == 0 && !q_norm.is_empty() {
            self.fallback_suggestions(&q_norm)
        } else {
            Vec::new()
        };

        SearchResponse {
            total,
            offset,
            limit,
            elapsed_ms: (start.elapsed().as_secs_f64() * 1000.0 * 100.0).round() / 100.0,
            items,
            suggestions,
        }
    }

    fn sort_results(&self, scored: &mut [(i32, u32)], sort: SortKey, empty_query: bool) {
        let effective = if sort == SortKey::Relevance && empty_query {
            SortKey::UpdatedDesc
        } else {
            sort
        };
        match effective {
            SortKey::Relevance => {
                scored.sort_by(|&(sa, ia), &(sb, ib)| {
                    sb.cmp(&sa)
                        .then_with(|| self.drugs[ia as usize].trade_name.cmp(&self.drugs[ib as usize].trade_name))
                });
            }
            SortKey::NameAsc => {
                scored.sort_by(|&(_, ia), &(_, ib)| {
                    self.drugs[ia as usize]
                        .norm_trade
                        .cmp(&self.drugs[ib as usize].norm_trade)
                });
            }
            SortKey::NameDesc => {
                scored.sort_by(|&(_, ia), &(_, ib)| {
                    self.drugs[ib as usize]
                        .norm_trade
                        .cmp(&self.drugs[ia as usize].norm_trade)
                });
            }
            SortKey::PriceAsc => {
                scored.sort_by(|&(_, ia), &(_, ib)| {
                    let pa = self.drugs[ia as usize].price;
                    let pb = self.drugs[ib as usize].price;
                    let ca = if pa <= 0.0 { f32::MAX } else { pa };
                    let cb = if pb <= 0.0 { f32::MAX } else { pb };
                    ca.partial_cmp(&cb).unwrap_or(Ordering::Equal)
                });
            }
            SortKey::PriceDesc => {
                scored.sort_by(|&(_, ia), &(_, ib)| {
                    let pa = self.drugs[ia as usize].price;
                    let pb = self.drugs[ib as usize].price;
                    pb.partial_cmp(&pa).unwrap_or(Ordering::Equal)
                });
            }
            SortKey::UpdatedDesc => {
                scored.sort_by(|&(_, ia), &(_, ib)| {
                    self.drugs[ib as usize]
                        .updated_sort
                        .cmp(&self.drugs[ia as usize].updated_sort)
                        .then_with(|| self.drugs[ia as usize].norm_trade.cmp(&self.drugs[ib as usize].norm_trade))
                });
            }
            SortKey::YearDesc => {
                scored.sort_by(|&(_, ia), &(_, ib)| {
                    self.drugs[ib as usize]
                        .release_year
                        .cmp(&self.drugs[ia as usize].release_year)
                        .then_with(|| self.drugs[ia as usize].norm_trade.cmp(&self.drugs[ib as usize].norm_trade))
                });
            }
            SortKey::DeltaPctDesc => {
                scored.sort_by(|&(_, ia), &(_, ib)| {
                    let da = self.drugs[ia as usize].price_delta_pct.unwrap_or(f32::MIN);
                    let db = self.drugs[ib as usize].price_delta_pct.unwrap_or(f32::MIN);
                    db.partial_cmp(&da).unwrap_or(Ordering::Equal)
                });
            }
            SortKey::CompanyAsc => {
                scored.sort_by(|&(_, ia), &(_, ib)| {
                    self.drugs[ia as usize]
                        .norm_company
                        .cmp(&self.drugs[ib as usize].norm_company)
                        .then_with(|| self.drugs[ia as usize].norm_trade.cmp(&self.drugs[ib as usize].norm_trade))
                });
            }
        }
    }

    pub fn autocomplete(&self, q: &str, limit: usize) -> Vec<SuggestionItem> {
        let q_norm = normalize_search(q);
        if q_norm.len() < 2 {
            return Vec::new();
        }
        let mut results: Vec<SuggestionItem> = Vec::with_capacity(limit);

        // First: top matching drugs by prefix
        let mut drug_hits: Vec<(i32, &Drug)> = Vec::new();
        for d in &self.drugs {
            let s = if d.norm_trade.starts_with(&q_norm) {
                300
            } else if d.norm_arabic.starts_with(&q_norm) {
                260
            } else if d.norm_active.starts_with(&q_norm) {
                200
            } else if d.norm_trade.contains(&q_norm) {
                120
            } else {
                continue;
            };
            drug_hits.push((s, d));
        }
        drug_hits.sort_by(|&(sa, da), &(sb, db)| {
            sb.cmp(&sa)
                .then_with(|| da.trade_name.len().cmp(&db.trade_name.len()))
        });
        for (_, d) in drug_hits.into_iter().take(limit.saturating_sub(2).max(4)) {
            let subtitle = if !d.active_ingredient.is_empty() {
                format!("{} · {:.2} EGP", d.active_ingredient, d.price)
            } else {
                format!("{} · {:.2} EGP", d.company, d.price)
            };
            results.push(SuggestionItem {
                text: d.trade_name.clone(),
                subtitle,
                kind: "drug".to_string(),
                id: Some(d.id),
            });
        }

        // Next: matching companies / pharmacology
        for c in &self.companies_directory {
            if results.len() >= limit {
                break;
            }
            if normalize_search(&c.name).contains(&q_norm) {
                results.push(SuggestionItem {
                    text: c.name.clone(),
                    subtitle: format!("{} products · {}", c.count, c.country),
                    kind: "company".to_string(),
                    id: None,
                });
            }
        }
        for p in &self.pharma_directory {
            if results.len() >= limit {
                break;
            }
            if normalize_search(&p.class_name).contains(&q_norm) {
                results.push(SuggestionItem {
                    text: p.class_name.clone(),
                    subtitle: format!("{} drugs in class", p.count),
                    kind: "pharma".to_string(),
                    id: None,
                });
            }
        }

        results.truncate(limit);
        results
    }

    fn fallback_suggestions(&self, q_norm: &str) -> Vec<String> {
        let prefix = q_norm.chars().take(3).collect::<String>();
        let mut out: Vec<String> = Vec::new();
        if prefix.len() >= 2 {
            for d in &self.drugs {
                if d.norm_trade.starts_with(&prefix) {
                    let word = d.trade_name.split_whitespace().next().unwrap_or(&d.trade_name);
                    if !out.iter().any(|s| s.eq_ignore_ascii_case(word)) {
                        out.push(word.to_string());
                        if out.len() >= 5 {
                            break;
                        }
                    }
                }
            }
        }
        if out.is_empty() {
            out = vec![
                "PANADOL".to_string(),
                "AUGMENTIN".to_string(),
                "CONCOR".to_string(),
                "ALPHINTERN".to_string(),
                "AMOXICILLIN".to_string(),
            ];
        }
        out
    }

    pub fn list_companies(&self, q: &str, offset: usize, limit: usize) -> (usize, Vec<CompanyEntry>) {
        let qn = normalize_search(q);
        let filtered: Vec<&CompanyEntry> = self
            .companies_directory
            .iter()
            .filter(|c| qn.is_empty() || normalize_search(&c.name).contains(&qn) || normalize_search(&c.country).contains(&qn))
            .collect();
        let total = filtered.len();
        let items = filtered
            .into_iter()
            .skip(offset)
            .take(limit)
            .cloned()
            .collect();
        (total, items)
    }

    pub fn list_pharma(&self, q: &str, offset: usize, limit: usize) -> (usize, Vec<PharmaEntry>) {
        let qn = normalize_search(q);
        let filtered: Vec<&PharmaEntry> = self
            .pharma_directory
            .iter()
            .filter(|p| qn.is_empty() || normalize_search(&p.class_name).contains(&qn))
            .collect();
        let total = filtered.len();
        let items = filtered
            .into_iter()
            .skip(offset)
            .take(limit)
            .cloned()
            .collect();
        (total, items)
    }

    pub fn list_generics(
        &self,
        q: &str,
        letter: Option<&str>,
        offset: usize,
        limit: usize,
    ) -> (usize, Vec<GenericEntry>) {
        let qn = normalize_search(q);
        let lf = letter
            .map(|s| s.trim().to_ascii_lowercase())
            .filter(|s| !s.is_empty() && s != "all");
        let filtered: Vec<&GenericEntry> = self
            .generics_directory
            .iter()
            .filter(|g| {
                if let Some(ref l) = lf {
                    let first = g.search_key.chars().next();
                    if l == "#" {
                        if matches!(first, Some(c) if c.is_ascii_alphabetic()) {
                            return false;
                        }
                    } else if let Some(tch) = l.chars().next() {
                        if first != Some(tch) {
                            return false;
                        }
                    }
                }
                qn.is_empty()
                    || g.search_key.contains(&qn)
                    || normalize_search(&g.name).contains(&qn)
                    || g.sample_brands
                        .iter()
                        .any(|b| normalize_search(b).contains(&qn))
            })
            .collect();
        let total = filtered.len();
        let items = filtered
            .into_iter()
            .skip(offset)
            .take(limit)
            .cloned()
            .collect();
        (total, items)
    }

    pub fn hub_metrics(&self) -> HubMetrics {
        let freq_defs: &[(&str, &str, &str, &[&str], &str, &str)] = &[
            (
                "amoxicillin_500",
                "Amoxicillin 500mg",
                "Amoxicillin",
                &["500"],
                "capsule",
                "amoxicillin 500",
            ),
            (
                "paracetamol_1000",
                "Paracetamol 1000mg",
                "Paracetamol",
                &["1000", "1 g", "1g", "1 gm"],
                "tablet",
                "paracetamol 1000",
            ),
            (
                "omeprazole_20",
                "Omeprazole 20mg",
                "Omeprazole",
                &["20"],
                "capsule",
                "omeprazole 20",
            ),
            (
                "metformin_850",
                "Metformin 850mg",
                "Metformin",
                &["850"],
                "tablet",
                "metformin 850",
            ),
            (
                "atorvastatin_20",
                "Atorvastatin 20mg",
                "Atorvastatin",
                &["20"],
                "tablet",
                "atorvastatin 20",
            ),
            (
                "cefotaxime_1g",
                "Cefotaxime 1g",
                "Cefotaxime",
                &["1 gm", "1gm", "1 g", "1g", "1000"],
                "vial",
                "cefotaxime 1",
            ),
        ];

        let frequent_lookups = freq_defs
            .iter()
            .map(|&(key, title, ing, strengths, form_kind, search_q)| {
                let ing_norm = normalize_search(ing);
                let mut count = 0usize;
                let mut min_p = f32::MAX;
                let mut max_p = 0.0f32;
                let mut best_id: Option<u32> = None;
                let mut best_score = -1i32;
                let mut best_form = match form_kind {
                    "vial" => "Injection Vial".to_string(),
                    "capsule" => "Capsule".to_string(),
                    "syrup" => "Syrup".to_string(),
                    _ => "Tablet".to_string(),
                };
                let mut best_shortage = false;

                for d in &self.drugs {
                    if !d.norm_active.contains(&ing_norm) {
                        continue;
                    }
                    let single_ing = d.ingredients.len() <= 1;
                    let str_hit = strengths.iter().any(|s| {
                        d.norm_trade.contains(s)
                            || (d.strength_value > 0.0
                                && format!("{}", d.strength_value.round() as i32) == *s)
                    });
                    if !str_hit {
                        continue;
                    }
                    count += 1;
                    if d.price > 0.0 {
                        if d.price < min_p {
                            min_p = d.price;
                        }
                        if d.price > max_p {
                            max_p = d.price;
                        }
                    }
                    let mut score = 0;
                    if single_ing {
                        score += 100;
                    }
                    if d.has_monograph {
                        score += 30;
                    }
                    if !d.is_shortage && !d.is_expired {
                        score += 25;
                    }
                    if d.price > 0.0 {
                        score += 15;
                    }
                    let fc_low = d.form_category.to_ascii_lowercase();
                    if (form_kind == "capsule" && fc_low.contains("cap"))
                        || (form_kind == "tablet" && fc_low.contains("tab"))
                        || (form_kind == "vial" && (fc_low.contains("inj") || fc_low.contains("vial")))
                    {
                        score += 40;
                    }
                    if d.norm_trade.starts_with(&ing_norm) {
                        score += 10;
                    }
                    if score > best_score {
                        best_score = score;
                        best_id = Some(d.id);
                        best_shortage = d.is_shortage;
                        if !d.dosage_form.is_empty() {
                            best_form = d.dosage_form.clone();
                        } else if !d.form_category.is_empty() {
                            best_form = d.form_category.clone();
                        }
                    }
                }

                // Fallback to any drug with the active ingredient if strength filter matched none
                if count == 0 {
                    for d in &self.drugs {
                        if d.norm_active.contains(&ing_norm) {
                            count += 1;
                            if d.price > 0.0 {
                                if d.price < min_p {
                                    min_p = d.price;
                                }
                                if d.price > max_p {
                                    max_p = d.price;
                                }
                            }
                            if best_id.is_none() {
                                best_id = Some(d.id);
                                best_shortage = d.is_shortage;
                                if !d.form_category.is_empty() {
                                    best_form = d.form_category.clone();
                                }
                            }
                        }
                    }
                }

                HubFrequentItem {
                    key: key.to_string(),
                    title: title.to_string(),
                    active_ingredient: ing.to_string(),
                    dosage_form: best_form,
                    form_kind: form_kind.to_string(),
                    matched_id: best_id,
                    count,
                    min_price: if min_p == f32::MAX { 0.0 } else { min_p },
                    max_price: max_p,
                    is_shortage: best_shortage,
                    search_query: search_q.to_string(),
                }
            })
            .collect();

        let class_defs: &[(&str, &str, &[&str])] = &[
            (
                "antibiotics",
                "Antibiotics",
                &[
                    "antibiotic",
                    "antibacterial",
                    "penicillin",
                    "cephalosporin",
                    "macrolide",
                    "fluoroquinolone",
                    "aminoglycoside",
                    "carbapenem",
                ],
            ),
            (
                "analgesics",
                "Analgesics & NSAIDs",
                &[
                    "analgesic",
                    "nsaid",
                    "antipyretic",
                    "anti-inflammatory",
                    "antiinflammatory",
                    "cox-2",
                ],
            ),
            (
                "antihypertensives",
                "Antihypertensives",
                &[
                    "antihypertensive",
                    "ace inhibitor",
                    "beta blocker",
                    "beta-blocker",
                    "calcium channel blocker",
                    "angiotensin",
                    "hypertension",
                ],
            ),
            (
                "antidiabetics",
                "Antidiabetics",
                &[
                    "antidiabetic",
                    "hypoglycemic",
                    "insulin",
                    "sulfonylurea",
                    "biguanide",
                    "dpp-4",
                    "sglt2",
                ],
            ),
            (
                "ppis_gi",
                "PPIs & GI",
                &[
                    "proton pump",
                    "antacid",
                    "h2 receptor",
                    "antiulcer",
                    "antiemetic",
                    "antispasmodic",
                    "laxative",
                    "antidiarrheal",
                ],
            ),
            (
                "antihistamines",
                "Antihistamines",
                &["antihistamine", "antiallergic", "anti-allergic", "h1-receptor"],
            ),
        ];

        let therapeutic_classes = class_defs
            .iter()
            .map(|&(key, title, terms)| {
                let mut count = 0usize;
                let mut min_p = f32::MAX;
                let mut max_p = 0.0f32;
                let mut sum_p = 0.0f64;
                let mut priced = 0usize;
                for d in &self.drugs {
                    if d.norm_pharma.is_empty() {
                        continue;
                    }
                    if terms.iter().any(|t| d.norm_pharma.contains(t)) {
                        count += 1;
                        if d.price > 0.0 {
                            if d.price < min_p {
                                min_p = d.price;
                            }
                            if d.price > max_p {
                                max_p = d.price;
                            }
                            sum_p += d.price as f64;
                            priced += 1;
                        }
                    }
                }
                HubClassItem {
                    key: key.to_string(),
                    title: title.to_string(),
                    query_terms: terms.iter().map(|s| s.to_string()).collect(),
                    count,
                    min_price: if min_p == f32::MAX { 0.0 } else { min_p },
                    max_price: max_p,
                    avg_price: if priced > 0 {
                        (sum_p / priced as f64) as f32
                    } else {
                        0.0
                    },
                }
            })
            .collect();

        HubMetrics {
            frequent_lookups,
            therapeutic_classes,
            synced_pct: 100,
        }
    }

    pub fn check_interactions(&self, ids: &[u32]) -> Vec<DdiFinding> {
        let mut unique: Vec<&Drug> = Vec::new();
        let mut seen = HashSet::new();
        for &id in ids.iter().take(8) {
            if seen.insert(id) {
                if let Some(d) = self.drugs.get(id as usize) {
                    unique.push(d);
                }
            }
        }

        // Well-established clinical pharmacology interaction reference pairs
        let rules: &[(&[&str], &[&str], &str, &str)] = &[
            (
                &["warfarin", "acenocoumarol"],
                &["diclofenac", "ibuprofen", "naproxen", "ketoprofen", "meloxicam", "piroxicam", "aspirin", "acetylsalicylic", "celecoxib"],
                "high",
                "Increased GI and systemic bleeding risk via platelet inhibition and mucosal irritation.",
            ),
            (
                &["warfarin", "acenocoumarol"],
                &["amoxicillin", "azithromycin", "clarithromycin", "ciprofloxacin", "levofloxacin", "metronidazole", "fluconazole", "sulfamethoxazole"],
                "high",
                "May elevate INR and bleeding risk through altered gut flora or CYP metabolism inhibition.",
            ),
            (
                &["sildenafil", "tadalafil", "vardenafil"],
                &["isosorbide", "nitroglycerin", "glyceryl trinitrate", "mononitrate", "dinitrate"],
                "high",
                "Contraindicated combination: severe, potentially fatal hypotension from additive vasodilation.",
            ),
            (
                &["omeprazole", "esomeprazole"],
                &["clopidogrel"],
                "high",
                "CYP2C19 inhibition reduces active clopidogrel metabolite formation; consider pantoprazole.",
            ),
            (
                &["clarithromycin", "erythromycin", "itraconazole", "ketoconazole"],
                &["simvastatin", "atorvastatin", "lovastatin"],
                "high",
                "Strong CYP3A4 inhibition increases statin exposure and risk of myopathy/rhabdomyolysis.",
            ),
            (
                &["tramadol", "linezolid", "selegiline"],
                &["fluoxetine", "sertraline", "escitalopram", "citalopram", "paroxetine", "venlafaxine", "duloxetine"],
                "high",
                "Elevated risk of serotonin syndrome; monitor closely or select alternative therapy.",
            ),
            (
                &["verapamil", "diltiazem"],
                &["bisoprolol", "atenolol", "metoprolol", "propranolol", "carvedilol", "nebivolol"],
                "high",
                "Additive AV-nodal blockade: risk of severe bradycardia, heart block, or hypotension.",
            ),
            (
                &["enalapril", "lisinopril", "ramipril", "captopril", "perindopril", "losartan", "valsartan", "candesartan", "telmisartan", "irbesartan"],
                &["diclofenac", "ibuprofen", "naproxen", "ketoprofen", "meloxicam", "celecoxib", "etoricoxib"],
                "moderate",
                "NSAIDs may blunt antihypertensive effect and increase risk of acute kidney injury.",
            ),
            (
                &["enalapril", "lisinopril", "ramipril", "captopril", "losartan", "valsartan", "candesartan", "telmisartan"],
                &["spironolactone", "eplerenone", "amiloride", "potassium"],
                "moderate",
                "Additive potassium retention; monitor serum potassium and renal function closely.",
            ),
            (
                &["ciprofloxacin", "levofloxacin", "moxifloxacin", "doxycycline", "levothyroxine"],
                &["calcium", "iron", "ferrous", "magnesium", "aluminum", "aluminium", "antacid", "zinc"],
                "moderate",
                "Chelation in the GI tract markedly reduces absorption; separate doses by 2–4 hours.",
            ),
            (
                &["digoxin"],
                &["amiodarone", "verapamil", "diltiazem", "clarithromycin", "furosemide"],
                "high",
                "Increased digoxin serum levels or hypokalemia-induced toxicity; monitor levels/electrolytes.",
            ),
            (
                &["metformin"],
                &["furosemide", "cimetidine", "topiramate"],
                "moderate",
                "Potential change in renal clearance or lactic acidosis risk; verify eGFR and monitor clinically.",
            ),
            (
                &["allopurinol"],
                &["azathioprine", "mercaptopurine"],
                "high",
                "Severe myelosuppression risk from xanthine oxidase inhibition; avoid or reduce dose by ~75%.",
            ),
            (
                &["azithromycin", "clarithromycin", "ciprofloxacin", "levofloxacin", "moxifloxacin", "ondansetron", "amiodarone"],
                &["domperidone", "haloperidol", "quetiapine", "escitalopram", "citalopram"],
                "moderate",
                "Additive QT-interval prolongation risk; evaluate cardiac risk factors and electrolytes.",
            ),
        ];

        let mut findings = Vec::new();
        for i in 0..unique.len() {
            for j in (i + 1)..unique.len() {
                let a = unique[i];
                let b = unique[j];

                // 1. Check duplicate active ingredients
                let dup_ings: Vec<String> = a
                    .norm_ingredients
                    .iter()
                    .filter(|ia| {
                        let base_a = ia.split('(').next().unwrap_or(ia).trim();
                        base_a.len() >= 4
                            && b.norm_ingredients.iter().any(|ib| {
                                let base_b = ib.split('(').next().unwrap_or(ib).trim();
                                base_a == base_b
                            })
                    })
                    .cloned()
                    .collect();
                if !dup_ings.is_empty() {
                    findings.push(DdiFinding {
                        drug_a_id: a.id,
                        drug_a_name: a.trade_name.clone(),
                        drug_b_id: b.id,
                        drug_b_name: b.trade_name.clone(),
                        severity: "high".to_string(),
                        source: "duplicate".to_string(),
                        summary: format!("Duplicate active ingredient: {}", dup_ings.join(", ")),
                        excerpt: "Co-administering products with the same active molecule increases cumulative dose and toxicity risk.".to_string(),
                    });
                }

                // 2. Check curated clinical interaction rules
                let mut rule_hit = false;
                for &(grp1, grp2, sev, summary) in rules {
                    let a_in_1 = grp1.iter().any(|k| a.norm_active.contains(k));
                    let b_in_2 = grp2.iter().any(|k| b.norm_active.contains(k));
                    let a_in_2 = grp2.iter().any(|k| a.norm_active.contains(k));
                    let b_in_1 = grp1.iter().any(|k| b.norm_active.contains(k));
                    if (a_in_1 && b_in_2) || (a_in_2 && b_in_1) {
                        findings.push(DdiFinding {
                            drug_a_id: a.id,
                            drug_a_name: a.trade_name.clone(),
                            drug_b_id: b.id,
                            drug_b_name: b.trade_name.clone(),
                            severity: sev.to_string(),
                            source: "rule".to_string(),
                            summary: summary.to_string(),
                            excerpt: format!(
                                "Matched ingredient pair: {} × {}",
                                a.active_ingredient, b.active_ingredient
                            ),
                        });
                        rule_hit = true;
                        break;
                    }
                }

                // 3. Scan actual monographs for cross-mentions of the partner ingredient
                if !rule_hit {
                    if let Some(excerpt) = find_monograph_cross_mention(a, b)
                        .or_else(|| find_monograph_cross_mention(b, a))
                    {
                        findings.push(DdiFinding {
                            drug_a_id: a.id,
                            drug_a_name: a.trade_name.clone(),
                            drug_b_id: b.id,
                            drug_b_name: b.trade_name.clone(),
                            severity: "info".to_string(),
                            source: "monograph".to_string(),
                            summary: "Mentioned in local monograph text — review interaction section.".to_string(),
                            excerpt,
                        });
                    }
                }
            }
        }

        // Order high -> moderate -> info
        findings.sort_by_key(|f| match f.severity.as_str() {
            "high" => 0,
            "moderate" => 1,
            _ => 2,
        });
        findings
    }

    pub fn export_csv(&self, query: &SearchQuery) -> String {
        let mut q = query.clone();
        q.offset = 0;
        q.limit = Some(500);
        // Gather ALL matching rows up to 30,000 for export
        let full = {
            let mut tmp = query.clone();
            tmp.offset = 0;
            tmp.limit = Some(500);
            let mut all_items = Vec::new();
            let first = self.search(&tmp);
            let total = first.total;
            all_items.extend(first.items);
            while all_items.len() < total && all_items.len() < 30_000 {
                tmp.offset = all_items.len();
                let page = self.search(&tmp);
                if page.items.is_empty() {
                    break;
                }
                all_items.extend(page.items);
            }
            all_items
        };

        let mut csv = String::with_capacity(full.len() * 140 + 200);
        // UTF-8 BOM so Excel renders Arabic drug names cleanly!
        csv.push('\u{FEFF}');
        csv.push_str("ID,Trade Name,Arabic Name,Active Ingredient,Form,Pack Qty,Strips,Price (EGP),Old Price (EGP),Delta %,Company,Market,Pharmacology,Last Updated,Code\r\n");
        for item in full {
            let detail = &self.drugs[item.id as usize];
            let fields = [
                item.id.to_string(),
                item.trade_name,
                item.arabic_name,
                item.active_ingredient,
                item.dosage_form,
                item.pack_qty.to_string(),
                item.strips.to_string(),
                format!("{:.2}", item.price),
                item.old_price.map(|v| format!("{v:.2}")).unwrap_or_default(),
                item.price_delta_pct.map(|v| format!("{v:+.1}%")).unwrap_or_default(),
                item.company,
                item.market,
                item.pharmacology,
                item.updated_at,
                detail.code.clone(),
            ];
            let line = fields
                .iter()
                .map(|f| csv_escape(f))
                .collect::<Vec<_>>()
                .join(",");
            csv.push_str(&line);
            csv.push_str("\r\n");
        }
        csv
    }
}

fn csv_escape(s: &str) -> String {
    if s.contains(',') || s.contains('"') || s.contains('\n') || s.contains('\r') {
        format!("\"{}\"", s.replace('"', "\"\""))
    } else {
        s.to_string()
    }
}

fn find_monograph_cross_mention(source: &Drug, target: &Drug) -> Option<String> {
    if source.description.trim().is_empty() || target.norm_ingredients.is_empty() {
        return None;
    }
    let desc_lower = source.description.to_ascii_lowercase();
    for ing in &target.norm_ingredients {
        let base = ing.split('(').next().unwrap_or(ing).trim();
        let token = base.split_whitespace().next().unwrap_or(base);
        if token.len() < 5 {
            continue;
        }
        // Skip very generic salt tokens
        if matches!(
            token,
            "sodium" | "potassium" | "calcium" | "hydrochloride" | "sulfate" | "sulphate" | "maleate" | "tartrate" | "acetate" | "citrate" | "phosphate" | "acid" | "chloride" | "oxide"
        ) {
            continue;
        }
        if let Some(pos) = desc_lower.find(token) {
            // Find safe char boundaries around match
            let start_byte = desc_lower[..pos]
                .char_indices()
                .rev()
                .nth(70)
                .map(|(i, _)| i)
                .unwrap_or(0);
            let end_byte = desc_lower[pos..]
                .char_indices()
                .nth(140)
                .map(|(i, _)| pos + i)
                .unwrap_or(source.description.len());
            let mut snippet = source.description[start_byte..end_byte]
                .replace("^^", " ")
                .replace('^', " ")
                .replace('\n', " ")
                .replace('\r', " ");
            while snippet.contains("  ") {
                snippet = snippet.replace("  ", " ");
            }
            let prefix = if start_byte > 0 { "…" } else { "" };
            let suffix = if end_byte < source.description.len() { "…" } else { "" };
            return Some(format!(
                "From {} monograph: {prefix}{}{suffix}",
                source.trade_name,
                snippet.trim()
            ));
        }
    }
    None
}

fn score_drug(d: &Drug, mode: SearchMode, q_norm: &str, tokens: &[&str]) -> Option<i32> {
    match mode {
        SearchMode::Smart => {
            if !tokens.iter().all(|t| d.norm_all.contains(t)) {
                return None;
            }
            let mut s = 10;
            if d.norm_trade == q_norm {
                s += 500;
            } else if d.norm_trade.starts_with(q_norm) {
                s += 280;
            } else if d.norm_trade.contains(q_norm) {
                s += 150;
            }
            if d.norm_arabic.starts_with(q_norm) {
                s += 220;
            } else if d.norm_arabic.contains(q_norm) {
                s += 140;
            }
            if d.norm_active == q_norm {
                s += 240;
            } else if d.norm_active.starts_with(q_norm) {
                s += 160;
            } else if d.norm_active.contains(q_norm) {
                s += 95;
            }
            if d.norm_code == q_norm {
                s += 300;
            }
            if d.norm_company.contains(q_norm) {
                s += 60;
            }
            if d.norm_pharma.contains(q_norm) {
                s += 55;
            }
            if d.has_monograph {
                s += 8;
            }
            if d.is_expired {
                s -= 25;
            }
            if d.is_shortage {
                s -= 10;
            }
            Some(s)
        }
        SearchMode::Trade => {
            if !tokens.iter().all(|t| d.norm_trade.contains(t)) {
                return None;
            }
            let s = if d.norm_trade == q_norm {
                400
            } else if d.norm_trade.starts_with(q_norm) {
                260
            } else {
                120
            };
            Some(s)
        }
        SearchMode::TradeForm => {
            let combined = format!("{} {}", d.norm_trade, d.norm_form);
            if !tokens.iter().all(|t| combined.contains(t)) {
                return None;
            }
            Some(if d.norm_trade.starts_with(tokens[0]) { 220 } else { 120 })
        }
        SearchMode::Active => {
            if !tokens.iter().all(|t| d.norm_active.contains(t)) {
                return None;
            }
            let s = if d.norm_active == q_norm {
                380
            } else if d.norm_active.starts_with(q_norm) {
                240
            } else {
                130
            };
            Some(s)
        }
        SearchMode::ActiveForm => {
            let combined = format!("{} {}", d.norm_active, d.norm_form);
            if !tokens.iter().all(|t| combined.contains(t)) {
                return None;
            }
            Some(if d.norm_active.starts_with(tokens[0]) { 220 } else { 120 })
        }
        SearchMode::Arabic => {
            if !tokens.iter().all(|t| d.norm_arabic.contains(t)) {
                return None;
            }
            Some(if d.norm_arabic.starts_with(q_norm) { 260 } else { 140 })
        }
        SearchMode::Pharmacology => {
            if !tokens.iter().all(|t| d.norm_pharma.contains(t)) {
                return None;
            }
            Some(if d.norm_pharma.starts_with(q_norm) { 240 } else { 120 })
        }
        SearchMode::Company => {
            if !tokens.iter().all(|t| d.norm_company.contains(t)) {
                return None;
            }
            Some(if d.norm_company.starts_with(q_norm) { 240 } else { 120 })
        }
        SearchMode::Code => {
            if !d.norm_code.contains(q_norm) {
                return None;
            }
            Some(if d.norm_code == q_norm { 400 } else { 180 })
        }
        SearchMode::Wildcard => {
            if wildcard_match(&d.norm_trade, q_norm) || wildcard_match(&d.norm_active, q_norm) {
                Some(180)
            } else {
                None
            }
        }
    }
}
