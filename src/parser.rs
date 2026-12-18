use std::fs;
use std::path::Path;
use std::time::Instant;

use encoding_rs::WINDOWS_1256;

use crate::model::Drug;

pub const RECORD_SIZE: usize = 2229;

pub struct ParseResult {
    pub drugs: Vec<Drug>,
    pub total_slots: usize,
    pub continuation_slots: usize,
    pub empty_slots: usize,
    pub db_size_bytes: u64,
    pub load_ms: f64,
}

fn decode_cp1256(bytes: &[u8]) -> String {
    // Stop at first NUL or trim trailing spaces & NULs
    let trimmed = trim_bytes(bytes);
    if trimmed.is_empty() {
        return String::new();
    }
    let (cow, _, _) = WINDOWS_1256.decode(trimmed);
    cow.trim().to_string()
}

fn trim_bytes(bytes: &[u8]) -> &[u8] {
    let mut start = 0;
    let mut end = bytes.len();
    while start < end && (bytes[start] == b' ' || bytes[start] == 0) {
        start += 1;
    }
    while end > start && (bytes[end - 1] == b' ' || bytes[end - 1] == 0) {
        end -= 1;
    }
    &bytes[start..end]
}

fn read_f32_le(rec: &[u8], offset: usize) -> f32 {
    let arr: [u8; 4] = [
        rec[offset],
        rec[offset + 1],
        rec[offset + 2],
        rec[offset + 3],
    ];
    let v = f32::from_le_bytes(arr);
    if v.is_finite() { v } else { 0.0 }
}

fn read_u16_le(rec: &[u8], offset: usize) -> u16 {
    u16::from_le_bytes([rec[offset], rec[offset + 1]])
}

fn read_f64_le(rec: &[u8], offset: usize) -> f64 {
    let arr: [u8; 8] = [
        rec[offset],
        rec[offset + 1],
        rec[offset + 2],
        rec[offset + 3],
        rec[offset + 4],
        rec[offset + 5],
        rec[offset + 6],
        rec[offset + 7],
    ];
    let v = f64::from_le_bytes(arr);
    if v.is_finite() { v } else { 0.0 }
}

/// Exact VB6 DrugEye price obfuscation:
/// stored_price = real_price + 0.5 * (first_digit(rec_1based) + last_digit(rec_1based))
fn decode_price(raw: f32, rec_index_0based: usize) -> f32 {
    if raw <= 0.0 {
        return 0.0;
    }
    let rec_num = rec_index_0based + 1;
    let last_digit = (rec_num % 10) as f32;
    let mut first = rec_num;
    while first >= 10 {
        first /= 10;
    }
    let first_digit = first as f32;
    let offset = 0.5 * (first_digit + last_digit);
    let real = raw - offset;
    if real < 0.0 {
        0.0
    } else {
        (real * 100.0).round() / 100.0
    }
}

/// Decodes YYMMDDHHMM stored as IEEE-754 double into ("YYYY-MM-DD HH:MM", numeric_sort_key).
fn decode_timestamp(dv: f64) -> (String, u64) {
    if dv < 1_000_000_000.0 || dv > 9_999_999_999.0 {
        return (String::new(), 0);
    }
    let v = dv.round() as u64;
    let yy = v / 100_000_000;
    let mm = (v / 1_000_000) % 100;
    let dd = (v / 10_000) % 100;
    let hh = (v / 100) % 100;
    let mi = v % 100;
    if !(1..=12).contains(&mm) || !(1..=31).contains(&dd) || hh > 23 || mi > 59 {
        return (String::new(), 0);
    }
    let year = 2000 + yy;
    (
        format!("{year:04}-{mm:02}-{dd:02} {hh:02}:{mi:02}"),
        year * 100_000_000 + mm * 1_000_000 + dd * 10_000 + hh * 100 + mi,
    )
}

fn is_empty_record(rec: &[u8]) -> bool {
    rec[0..20].iter().all(|&b| b == 0)
}

fn is_drug_record(rec: &[u8]) -> bool {
    if is_empty_record(rec) {
        return false;
    }
    let company_nonempty = !trim_bytes(&rec[200..300]).is_empty();
    let market_nonempty = !trim_bytes(&rec[608..658]).is_empty();
    let arabic_nonempty = !trim_bytes(&rec[658..708]).is_empty();
    let form2_nonempty = !trim_bytes(&rec[1810..1900]).is_empty();
    let pharma_nonempty = !trim_bytes(&rec[2122..2222]).is_empty();
    if company_nonempty || market_nonempty || arabic_nonempty || form2_nonempty || pharma_nonempty {
        return true;
    }
    // Some valid records (like COAGULESS) have only active ingredient filled
    let active = trim_bytes(&rec[100..200]);
    if active.is_empty() {
        return false;
    }
    // Filter out continuation slots that accidentally carry a short numeric code in [100..110]
    let all_digits = active.len() <= 10 && active.iter().all(|b| b.is_ascii_digit());
    !all_digits
}

pub fn normalize_market(raw: &str) -> String {
    let up = raw.trim().to_uppercase();
    if up.is_empty() {
        return "Unspecified".to_string();
    }
    if up.contains("UNDER LICENSE") && up.contains("EXPIRED") {
        return "Under License (Exp)".to_string();
    }
    if up.contains("LOCAL") && up.contains("EXPIRED") {
        return "Local (Exp)".to_string();
    }
    if up.contains("UNDER LICENSE") {
        return "Under License".to_string();
    }
    if up.contains("DIETARY") || up.contains("SUPPLEMENT") {
        return "Dietary Supplement".to_string();
    }
    if up.contains("COSM") {
        return "Cosmetics".to_string();
    }
    if up.contains("IMPORT") {
        return "Import".to_string();
    }
    if up.contains("TOLL") {
        return "Toll".to_string();
    }
    if up.contains("LOCAL") {
        return "Local".to_string();
    }
    if up.contains("BULK") {
        return "Bulk".to_string();
    }
    if up.contains("MEDICAL") {
        return "Medical Supply".to_string();
    }
    title_case(&up)
}

pub fn categorize_form(form: &str, pack_unit: &str) -> String {
    let s = format!("{} {}", form, pack_unit).to_uppercase();
    if s.contains("EYE") || s.contains("OPHTH") || s.contains("EAR") || s.contains("NASAL") {
        if s.contains("DROP") {
            return "Drops".to_string();
        }
        if s.contains("SPRAY") {
            return "Spray / Inhaler".to_string();
        }
        if s.contains("OINT") || s.contains("GEL") {
            return "Cream / Gel / Ointment".to_string();
        }
    }
    if s.contains("INHAL") || s.contains("SPRAY") || s.contains("AEROSOL") || s.contains("NEBUL") {
        return "Spray / Inhaler".to_string();
    }
    if s.contains("SYRUP") || s.contains("SUSP") || s.contains("ELIXIR") || s.contains("SOLUT") {
        if s.contains("DROP") {
            return "Drops".to_string();
        }
        if s.contains("TOP") || s.contains("WASH") || s.contains("SHAMP") || s.contains("LOTION") {
            return "Topical / Lotion".to_string();
        }
        if s.contains("INJ") || s.contains("VIAL") || s.contains("AMP") || s.contains("INF") {
            return "Injection / Vial".to_string();
        }
        return "Syrup / Suspension".to_string();
    }
    if s.contains("DROP") {
        return "Drops".to_string();
    }
    if s.contains("VIAL") || s.contains("AMP") || s.contains("INJ") || s.contains("SYRING") || s.contains("PEN") {
        return "Injection / Vial".to_string();
    }
    if s.contains("SUPP") || s.contains("OVULE") || s.contains("PESSAR") {
        return "Suppository".to_string();
    }
    if s.contains("SACHET") || s.contains("GRANUL") || s.contains("POWDER") {
        return "Sachets / Powder".to_string();
    }
    if s.contains("CREAM") || s.contains("OINT") || s.contains("GEL") || s.contains("BALM") {
        return "Cream / Gel / Ointment".to_string();
    }
    if s.contains("LOTION") || s.contains("SHAMP") || s.contains("WASH") || s.contains("FOAM") || s.contains("SERUM") || s.contains("CLEANS") || s.contains("SOAP") || s.contains("EMULSION") {
        return "Topical / Lotion".to_string();
    }
    if s.contains("CAPS") {
        return "Capsules".to_string();
    }
    if s.contains("TAB") || s.contains("LOZENG") || s.contains("DRAGEE") {
        return "Tablets".to_string();
    }
    if s.contains("ML") {
        return "Liquids".to_string();
    }
    if s.contains("GM") || s.contains("GRAM") {
        return "Topical / Lotion".to_string();
    }
    "Other".to_string()
}

pub fn title_case(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    let mut new_word = true;
    for ch in s.chars() {
        if ch.is_alphanumeric() {
            if new_word {
                for up in ch.to_uppercase() {
                    out.push(up);
                }
                new_word = false;
            } else {
                for lo in ch.to_lowercase() {
                    out.push(lo);
                }
            }
        } else {
            out.push(ch);
            new_word = matches!(ch, ' ' | '-' | '/' | '_' | '(' | '+');
        }
    }
    out
}

/// Folds English case/whitespace and Arabic orthographic variants (alef, yaa, teh marbuta, tashkeel)
pub fn normalize_search(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    let mut prev_space = false;
    for ch in s.chars() {
        // Strip Arabic diacritics (tashkeel) and tatweel
        if ('\u{064B}'..='\u{065F}').contains(&ch) || ch == '\u{0670}' || ch == '\u{0640}' {
            continue;
        }
        let mapped = match ch {
            'أ' | 'إ' | 'آ' | 'ٱ' => 'ا',
            'ى' => 'ي',
            'ة' => 'ه',
            'ؤ' => 'و',
            'ئ' => 'ي',
            c if c.is_ascii_uppercase() => c.to_ascii_lowercase(),
            '\r' | '\n' | '\t' => ' ',
            c => c,
        };
        if mapped == ' ' {
            if !prev_space && !out.is_empty() {
                out.push(' ');
                prev_space = true;
            }
        } else {
            for lo in mapped.to_lowercase() {
                out.push(lo);
            }
            prev_space = false;
        }
    }
    while out.ends_with(' ') {
        out.pop();
    }
    out
}

fn split_ingredients(raw: &str) -> Vec<String> {
    if raw.trim().is_empty() {
        return Vec::new();
    }
    let mut parts: Vec<String> = raw
        .split('+')
        .map(|p| p.trim().to_string())
        .filter(|p| !p.is_empty())
        .collect();
    parts.dedup_by(|a, b| a.eq_ignore_ascii_case(b));
    parts
}

fn split_pharma(raw: &str) -> Vec<String> {
    if raw.trim().is_empty() {
        return Vec::new();
    }
    raw.split('.')
        .map(|p| p.trim().to_string())
        .filter(|p| !p.is_empty())
        .collect()
}

fn format_description(raw: &str) -> String {
    if raw.is_empty() {
        return String::new();
    }
    let cleaned = raw
        .replace("\r\n", "\n")
        .replace('\r', "\n")
        .replace('^', "\n")
        .replace('\t', "\n");
    let mut lines: Vec<&str> = Vec::new();
    let mut blank_run = 0;
    for line in cleaned.split('\n') {
        let t = line.trim();
        if t.is_empty() {
            blank_run += 1;
            if blank_run == 1 && !lines.is_empty() {
                lines.push("");
            }
        } else {
            blank_run = 0;
            lines.push(t);
        }
    }
    while lines.last() == Some(&"") {
        lines.pop();
    }
    lines.join("\n")
}

/// Strips spurious trailing record-code artifacts from the end of a continuation text chunk
/// (e.g., `...SRC, LC34113` at byte boundary 99..105 in continuation slots).
fn clean_continuation_chunk(rec: &[u8]) -> String {
    // Take [0..600], cutting before any embedded null block or trailing numeric code artifact
    let end = rec[0..600]
        .iter()
        .position(|&b| b == 0)
        .unwrap_or(600);
    let mut slice = &rec[0..end];
    while !slice.is_empty() && slice[slice.len() - 1] == b' ' {
        slice = &slice[..slice.len() - 1];
    }
    // Check if slice spans into [100..110] with only ASCII digits appended right at offset 100
    if slice.len() > 100 && slice.len() <= 112 && rec[100..slice.len()].iter().all(|b| b.is_ascii_digit()) {
        slice = &slice[..100];
        while !slice.is_empty() && slice[slice.len() - 1] == b' ' {
            slice = &slice[..slice.len() - 1];
        }
    }
    let (cow, _, _) = WINDOWS_1256.decode(slice);
    cow.trim_end().to_string()
}

pub fn is_update_stream(data: &[u8]) -> bool {
    let check_len = data.len().min(4096);
    if check_len < 64 {
        return false;
    }
    let line_end = data[..check_len]
        .windows(2)
        .position(|w| w == b"\r\n")
        .unwrap_or(check_len);
    let dec: Vec<u8> = data[..line_end].iter().map(|b| b.wrapping_sub(4)).collect();
    let delim_count = dec.windows(3).filter(|w| *w == b"<->").count();
    delim_count >= 15
}

/// Auto-detects DrugEye update stream (`drugeye-desktop.rar`, byte-shifted `b - 4`, `<->` delimited)
/// or legacy fixed-width 2,229-byte binary database (`DEB.Dll`).
pub fn parse_database_file(path: &Path) -> Result<ParseResult, String> {
    let start = Instant::now();
    let data = fs::read(path).map_err(|e| format!("Failed to read {}: {e}", path.display()))?;
    if is_update_stream(&data) {
        parse_update_stream_bytes(&data, start)
    } else {
        parse_deb_bytes(&data, start)
    }
}

pub fn parse_deb_file(path: &Path) -> Result<ParseResult, String> {
    parse_database_file(path)
}

/// Parses the DrugEye official update stream (`http://www.pharorg.com/titan3/us/tools/drugeye-desktop.rar`):
/// raw CRLF-separated lines where every byte is shifted +4 (`b.wrapping_sub(4)`), Windows-1256 encoded,
/// and 21 `<->`-delimited fields (with trailing `<->`).
pub fn parse_update_stream_bytes(data: &[u8], start: Instant) -> Result<ParseResult, String> {
    let db_size_bytes = data.len() as u64;
    if db_size_bytes < 100 {
        return Err("Update file is too small or empty.".to_string());
    }

    let mut drugs = Vec::with_capacity(28_000);
    let mut total_slots = 0usize;
    let mut empty_slots = 0usize;

    let mut cursor = 0usize;
    while cursor < data.len() {
        let rem = &data[cursor..];
        let rel_end = rem
            .windows(2)
            .position(|w| w == b"\r\n")
            .unwrap_or(rem.len());
        let line = &rem[..rel_end];
        cursor += rel_end + if rel_end < rem.len() { 2 } else { 0 };

        if line.is_empty() {
            empty_slots += 1;
            continue;
        }
        total_slots += 1;

        let decoded: Vec<u8> = line.iter().map(|b| b.wrapping_sub(4)).collect();
        let mut fields: [&[u8]; 21] = [&[]; 21];
        let mut f_idx = 0usize;
        let mut f_start = 0usize;
        let mut pos = 0usize;
        while pos + 2 < decoded.len() && f_idx < 21 {
            if &decoded[pos..pos + 3] == b"<->" {
                fields[f_idx] = &decoded[f_start..pos];
                f_idx += 1;
                pos += 3;
                f_start = pos;
            } else {
                pos += 1;
            }
        }
        if f_idx < 21 && f_start <= decoded.len() {
            fields[f_idx] = &decoded[f_start..];
            f_idx += 1;
        }
        if f_idx < 18 {
            continue;
        }

        let trade_name = decode_cp1256(fields[0]);
        if trade_name.is_empty() {
            empty_slots += 1;
            continue;
        }
        let arabic_name = decode_cp1256(fields[1]);
        let active_ingredient = decode_cp1256(fields[2]);
        let price = decode_cp1256(fields[3])
            .parse::<f32>()
            .ok()
            .filter(|v| v.is_finite() && *v >= 0.0)
            .map(|v| (v * 100.0).round() / 100.0)
            .unwrap_or(0.0);
        let pack_qty = decode_cp1256(fields[4]).parse::<u16>().unwrap_or(0);
        let pack_unit = decode_cp1256(fields[5]);
        let strips = decode_cp1256(fields[6]).parse::<u16>().unwrap_or(0);
        let pharmacology = decode_cp1256(fields[7]);
        let dosage_form = decode_cp1256(fields[8]);
        let strength_value = decode_cp1256(fields[9])
            .parse::<f32>()
            .ok()
            .filter(|v| v.is_finite() && *v >= 0.0)
            .unwrap_or(0.0);
        let strength_unit = decode_cp1256(fields[10]);
        let company = decode_cp1256(fields[11]);
        let origin_country = decode_cp1256(fields[12]);
        let agent = decode_cp1256(fields[13]);
        let mfg_country = decode_cp1256(fields[14]);
        let old_price_str = decode_cp1256(fields[15]);
        let raw_desc = decode_cp1256(fields[16]);
        let market_raw = decode_cp1256(fields[17]);
        let code_raw = decode_cp1256(fields[18]);
        let code = if code_raw == "0" { String::new() } else { code_raw };
        let release_year = decode_cp1256(fields[19]).parse::<u16>().unwrap_or(0);
        let date_raw = decode_cp1256(fields[20]).parse::<f64>().unwrap_or(0.0);

        let drug = build_drug(
            drugs.len() as u32,
            (total_slots - 1) as u32,
            trade_name,
            arabic_name,
            active_ingredient,
            company,
            origin_country,
            agent,
            mfg_country,
            price,
            old_price_str,
            strips,
            release_year,
            pack_qty,
            market_raw,
            pack_unit,
            dosage_form,
            strength_value,
            strength_unit,
            code,
            date_raw,
            pharmacology,
            raw_desc,
        );
        drugs.push(drug);
    }

    if drugs.is_empty() {
        return Err("No valid drug records found in update stream.".to_string());
    }

    Ok(ParseResult {
        drugs,
        total_slots,
        continuation_slots: 0,
        empty_slots,
        db_size_bytes,
        load_ms: start.elapsed().as_secs_f64() * 1000.0,
    })
}

#[allow(clippy::too_many_arguments)]
fn build_drug(
    id: u32,
    record_index: u32,
    trade_name: String,
    arabic_name: String,
    active_ingredient: String,
    company: String,
    origin_country: String,
    agent: String,
    mfg_country: String,
    price: f32,
    old_price_str: String,
    strips: u16,
    release_year: u16,
    pack_qty: u16,
    market_raw: String,
    pack_unit: String,
    dosage_form: String,
    strength_value: f32,
    strength_unit: String,
    code: String,
    date_raw: f64,
    pharmacology: String,
    raw_desc: String,
) -> Drug {
    let description = format_description(&raw_desc);
    let old_price = old_price_str
        .trim()
        .parse::<f32>()
        .ok()
        .filter(|&v| v > 0.0 && v.is_finite());

    let (price_delta, price_delta_pct) = match old_price {
        Some(old) if price > 0.0 => {
            let d = ((price - old) * 100.0).round() / 100.0;
            let pct = ((d / old) * 1000.0).round() / 10.0;
            (Some(d), Some(pct))
        }
        _ => (None, None),
    };

    let (updated_at, updated_sort) = decode_timestamp(date_raw);
    let market = normalize_market(&market_raw);
    let form_category = categorize_form(&dosage_form, &pack_unit);
    let upper_name = trade_name.to_uppercase();
    let upper_market = market_raw.to_uppercase();
    let is_shortage = upper_name.contains("(N/A")
        || upper_name.contains("SHORTAGE")
        || upper_name.contains("(O/S)");
    let is_expired = upper_market.contains("EXPIRED") || upper_name.contains("EXPIRED");
    let is_discontinued = upper_name.contains("DISCONT") || upper_name.contains("(STOP");
    let has_monograph = description.len() >= 25;

    let ingredients = split_ingredients(&active_ingredient);
    let mut norm_ingredients: Vec<String> = ingredients
        .iter()
        .map(|s| normalize_search(s))
        .filter(|s| !s.is_empty())
        .collect();
    norm_ingredients.sort();
    norm_ingredients.dedup();

    let pharma_parts = split_pharma(&pharmacology);
    let norm_trade = normalize_search(&trade_name);
    let norm_arabic = normalize_search(&arabic_name);
    let norm_active = normalize_search(&active_ingredient);
    let norm_company = normalize_search(&company);
    let norm_pharma = normalize_search(&pharmacology);
    let norm_form = normalize_search(&format!("{dosage_form} {pack_unit} {form_category}"));
    let norm_code = normalize_search(&code);
    let norm_all = format!(
        "{norm_trade} | {norm_arabic} | {norm_active} | {norm_pharma} | {norm_company} | {norm_code} | {norm_form}"
    );

    Drug {
        id,
        record_index,
        trade_name,
        arabic_name,
        active_ingredient,
        ingredients,
        company,
        origin_country,
        agent,
        mfg_country,
        price,
        old_price,
        price_delta,
        price_delta_pct,
        strips,
        release_year,
        pack_qty,
        market,
        market_raw,
        pack_unit,
        dosage_form,
        form_category,
        strength_value,
        strength_unit,
        code,
        updated_at,
        updated_sort,
        pharmacology,
        pharma_parts,
        description,
        is_shortage,
        is_expired,
        is_discontinued,
        has_monograph,
        norm_trade,
        norm_arabic,
        norm_active,
        norm_ingredients,
        norm_company,
        norm_pharma,
        norm_form,
        norm_code,
        norm_all,
    }
}

fn parse_deb_bytes(data: &[u8], start: Instant) -> Result<ParseResult, String> {
    let db_size_bytes = data.len() as u64;
    if data.len() < RECORD_SIZE {
        return Err("Database file is too small or corrupted.".to_string());
    }
    let total_slots = data.len() / RECORD_SIZE;
    let mut drugs = Vec::with_capacity(total_slots);
    let mut continuation_slots = 0usize;
    let mut empty_slots = 0usize;

    let mut i = 0usize;
    while i < total_slots {
        let rec = &data[i * RECORD_SIZE..(i + 1) * RECORD_SIZE];
        if is_empty_record(rec) {
            empty_slots += 1;
            i += 1;
            continue;
        }
        if !is_drug_record(rec) {
            continuation_slots += 1;
            i += 1;
            continue;
        }

        let trade_name = decode_cp1256(&rec[0..100]);
        let active_ingredient = decode_cp1256(&rec[100..200]);
        let company = decode_cp1256(&rec[200..300]);
        let origin_country = decode_cp1256(&rec[300..400]);
        let agent = decode_cp1256(&rec[400..500]);
        let mfg_country = decode_cp1256(&rec[500..600]);
        let raw_price = read_f32_le(rec, 600);
        let price = decode_price(raw_price, i);
        let strips = read_u16_le(rec, 604);
        let release_year = read_u16_le(rec, 606);
        let market_raw = decode_cp1256(&rec[608..658]);
        let arabic_name = decode_cp1256(&rec[658..708]);
        let pack_qty = read_u16_le(rec, 708);
        let mut raw_desc = decode_cp1256(&rec[710..1710]);
        let pack_unit = decode_cp1256(&rec[1710..1810]);
        let dosage_form = decode_cp1256(&rec[1810..1900]);
        let old_price_str = decode_cp1256(&rec[1900..1910]);
        let strength_value = read_f32_le(rec, 1910);
        let code = decode_cp1256(&rec[1914..2014]);
        let strength_unit = decode_cp1256(&rec[2014..2114]);
        let date_raw = read_f64_le(rec, 2114);
        let pharmacology = decode_cp1256(&rec[2122..2222]);

        let mut j = i + 1;
        while j < total_slots {
            let next_rec = &data[j * RECORD_SIZE..(j + 1) * RECORD_SIZE];
            if is_empty_record(next_rec) || is_drug_record(next_rec) {
                break;
            }
            let chunk = clean_continuation_chunk(next_rec);
            if !chunk.is_empty() {
                if !raw_desc.is_empty() {
                    raw_desc.push('\n');
                }
                raw_desc.push_str(&chunk);
            }
            continuation_slots += 1;
            j += 1;
        }

        if !trade_name.is_empty() {
            let drug = build_drug(
                drugs.len() as u32,
                i as u32,
                trade_name,
                arabic_name,
                active_ingredient,
                company,
                origin_country,
                agent,
                mfg_country,
                price,
                old_price_str,
                strips,
                release_year,
                pack_qty,
                market_raw,
                pack_unit,
                dosage_form,
                strength_value,
                strength_unit,
                code,
                date_raw,
                pharmacology,
                raw_desc,
            );
            drugs.push(drug);
        }

        i = j;
    }

    Ok(ParseResult {
        drugs,
        total_slots,
        continuation_slots,
        empty_slots,
        db_size_bytes,
        load_ms: start.elapsed().as_secs_f64() * 1000.0,
    })
}
