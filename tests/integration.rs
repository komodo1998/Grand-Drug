use std::path::Path;

use grand_drug::index::DrugIndex;
use grand_drug::model::{SearchMode, SearchQuery, SortKey};

#[test]
fn parses_real_deb_database_accurately() {
    let path = Path::new(r"c:\Users\Ahmed\Desktop\drug.eye\dedata\DEB.Dll");
    if !path.exists() {
        return;
    }
    let idx = DrugIndex::load_from_path(path).expect("DEB.Dll must parse cleanly");
    assert_eq!(idx.stats.total_slots, 30_000);
    assert!(idx.stats.total_drugs > 27_000, "got {}", idx.stats.total_drugs);
    assert!(idx.stats.with_arabic > 20_000, "got {}", idx.stats.with_arabic);
    assert!(idx.stats.with_monograph > 15_000, "got {}", idx.stats.with_monograph);
    assert!(idx.stats.unique_companies > 1_000);
    assert!(idx.stats.unique_pharma_classes > 1_500);

    // Check exact price decoding on known records
    let combopathy = idx.drugs.iter().find(|d| d.trade_name == "COMBOPATHY 20 TABS").expect("COMBOPATHY missing");
    assert!((combopathy.price - 265.0).abs() < 0.01, "expected 265.0, got {}", combopathy.price);
    assert_eq!(combopathy.old_price, Some(265.0));

    let alphintern = idx.drugs.iter().find(|d| d.trade_name.starts_with("ALPHINTERN 30")).expect("ALPHINTERN missing");
    assert!((alphintern.price - 87.0).abs() < 0.01, "expected 87.0, got {}", alphintern.price);
    assert!(alphintern.arabic_name.contains("الفينترن"), "arabic={}", alphintern.arabic_name);

    let dasiword = idx.drugs.iter().find(|d| d.trade_name == "DASIWORD 50 MG 60 F.C.TABS.").expect("DASIWORD missing");
    assert!((dasiword.price - 9600.0).abs() < 0.01, "expected 9600.0, got {}", dasiword.price);
    assert!(dasiword.description.contains("Dasatinib"), "continuation text should be stitched: {}", dasiword.description);

    // Search tests: English, Arabic normalized, Wildcard, Similars, Alternatives
    let res = idx.search(&SearchQuery {
        q: "augmentin 1 gm".to_string(),
        mode: SearchMode::Smart,
        sort: SortKey::Relevance,
        ..Default::default()
    });
    assert!(res.total > 0);
    assert!(res.items[0].trade_name.contains("AUGMENTIN 1 GM"));
    let detail = idx.get_detail(res.items[0].id).unwrap();
    assert!(detail.similars.len() >= 10, "AUGMENTIN 1GM must have many similars");

    let ar = idx.search(&SearchQuery {
        q: "ألفينترن".to_string(),
        mode: SearchMode::Arabic,
        ..Default::default()
    });
    assert!(ar.total > 0, "Normalized Arabic search with hamza should match الفينترن");

    let wc = idx.search(&SearchQuery {
        q: "PAN*EXTRA*".to_string(),
        mode: SearchMode::Wildcard,
        ..Default::default()
    });
    assert!(wc.total > 0, "Wildcard search should match PANADOL EXTRA");
}

#[test]
fn parses_real_update_stream_accurately() {
    let path = Path::new(r"c:\Users\Ahmed\Desktop\drug.eye\dedata\drugeye-desktop.rar");
    if !path.exists() {
        return;
    }
    let idx = DrugIndex::load_from_path(path).expect("drugeye-desktop.rar update stream must parse cleanly");
    assert!(idx.stats.total_drugs > 25_000, "got {}", idx.stats.total_drugs);

    let dasiword = idx
        .drugs
        .iter()
        .find(|d| d.trade_name == "DASIWORD 50 MG 60 F.C.TABS.")
        .expect("DASIWORD missing from update stream");
    assert!((dasiword.price - 9600.0).abs() < 0.01);
    assert_eq!(dasiword.code, "34113");
    assert_eq!(dasiword.market, "Toll");
    assert_eq!(dasiword.release_year, 2020);
    assert!(dasiword.arabic_name.contains("داسيورد"));

    let combopathy = idx
        .drugs
        .iter()
        .find(|d| d.trade_name == "COMBOPATHY 20 TABS")
        .expect("COMBOPATHY missing from update stream");
    assert!((combopathy.price - 265.0).abs() < 0.01);
    assert_eq!(combopathy.old_price, Some(265.0));

    let alphintern = idx
        .drugs
        .iter()
        .find(|d| d.trade_name.starts_with("ALPHINTERN 30"))
        .expect("ALPHINTERN missing from update stream");
    assert!((alphintern.price - 87.0).abs() < 0.01);
    assert!(alphintern.arabic_name.contains("الفينترن"));

    // Verify new Hub metrics, Generics directory, A–Z letter filter, and DDI checker
    let hub = idx.hub_metrics();
    assert_eq!(hub.synced_pct, 100);
    assert_eq!(hub.frequent_lookups.len(), 6);
    assert_eq!(hub.therapeutic_classes.len(), 6);
    for f in &hub.frequent_lookups {
        assert!(f.count > 0, "frequent lookup {} should match real DB drugs", f.title);
        assert!(f.matched_id.is_some(), "frequent lookup {} should resolve canonical id", f.title);
    }
    for c in &hub.therapeutic_classes {
        assert!(c.count > 0, "class {} should match real DB drugs", c.title);
    }

    let (gen_total, gen_items) = idx.list_generics("", Some("a"), 0, 20);
    assert!(gen_total > 100, "generics starting with A: {gen_total}");
    assert!(!gen_items.is_empty());

    let az = idx.search(&SearchQuery {
        letter: Some("p".to_string()),
        ..Default::default()
    });
    assert!(az.total > 500, "drugs starting with P: {}", az.total);
    assert!(az.items.iter().all(|d| d.trade_name.to_ascii_lowercase().starts_with('p')));

    let class_res = idx.search(&SearchQuery {
        pharma_any: Some(vec!["proton pump".to_string(), "antacid".to_string()]),
        ..Default::default()
    });
    assert!(class_res.total > 50, "PPIs & GI filter should return drugs: {}", class_res.total);

    let waf = idx.search(&SearchQuery {
        q: "warfarin".to_string(),
        mode: SearchMode::Active,
        limit: Some(1),
        ..Default::default()
    });
    let dic = idx.search(&SearchQuery {
        q: "diclofenac".to_string(),
        mode: SearchMode::Active,
        limit: Some(1),
        ..Default::default()
    });
    if let (Some(w), Some(d)) = (waf.items.first(), dic.items.first()) {
        let findings = idx.check_interactions(&[w.id, d.id]);
        assert!(!findings.is_empty(), "Warfarin + Diclofenac must trigger a DDI finding");
        assert_eq!(findings[0].severity, "high");
    }
}
