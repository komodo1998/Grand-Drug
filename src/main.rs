#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::borrow::Cow;
use std::sync::Arc;

use grand_drug::ipc;
use tao::dpi::{LogicalSize, Size};
use tao::event::{Event, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoop};
use tao::window::{Icon, WindowBuilder};
use wry::http::{header, Response, StatusCode};
use wry::WebViewBuilder;

const INDEX_HTML: &str = include_str!("../ui/index.html");
const STYLES_CSS: &str = include_str!("../ui/styles.css");
const APP_JS: &str = include_str!("../ui/app.js");
const CALCULATORS_JS: &str = include_str!("../ui/calculators.js");
const APP_ICON_RGBA: &[u8] = include_bytes!("../assets/grand-drug-64.rgba");

fn make_response(status: u16, content_type: &str, body: Vec<u8>) -> Response<Cow<'static, [u8]>> {
    Response::builder()
        .status(StatusCode::from_u16(status).unwrap_or(StatusCode::OK))
        .header(header::CONTENT_TYPE, content_type)
        .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, "*")
        .header(header::ACCESS_CONTROL_ALLOW_METHODS, "GET, POST, OPTIONS")
        .header(header::ACCESS_CONTROL_ALLOW_HEADERS, "Content-Type")
        .header(header::CACHE_CONTROL, "no-store")
        .body(Cow::Owned(body))
        .unwrap()
}

fn main() {
    let app_state = Arc::new(ipc::AppState::new(None));

    let event_loop = EventLoop::new();
    let initial_size = LogicalSize::new(1360.0, 820.0);
    let window_icon = Icon::from_rgba(APP_ICON_RGBA.to_vec(), 64, 64).ok();
    let mut wb = WindowBuilder::new()
        .with_title("Grand Drug — Clinical Drug Reference")
        .with_window_icon(window_icon)
        .with_inner_size(Size::Logical(initial_size))
        .with_min_inner_size(Size::Logical(LogicalSize::new(380.0, 560.0)));
    if let Some(monitor) = event_loop.primary_monitor() {
        let scale = monitor.scale_factor();
        let mon_size = monitor.size().to_logical::<f64>(scale);
        let mon_pos = monitor.position().to_logical::<f64>(scale);
        let x = mon_pos.x + ((mon_size.width - initial_size.width) * 0.5).max(0.0);
        let y = mon_pos.y + ((mon_size.height - initial_size.height) * 0.42).max(0.0);
        wb = wb.with_position(tao::dpi::Position::Logical(tao::dpi::LogicalPosition::new(x, y)));
    }
    let window = wb
        .build(&event_loop)
        .expect("Failed to create application window");

    let state_for_proto = Arc::clone(&app_state);
    let builder = WebViewBuilder::new()
        .with_custom_protocol("granddrug".into(), move |_webview_id, request| {
            let path = request.uri().path();
            if request.method() == "OPTIONS" {
                return make_response(204, "text/plain", Vec::new());
            }
            if let Some(cmd) = path.strip_prefix("/api/") {
                let (status, bytes) =
                    ipc::handle_command_json(&state_for_proto, cmd, request.body());
                return make_response(status, "application/json; charset=utf-8", bytes);
            }
            match path {
                "/" | "/index.html" => make_response(
                    200,
                    "text/html; charset=utf-8",
                    INDEX_HTML.as_bytes().to_vec(),
                ),
                "/styles.css" => make_response(
                    200,
                    "text/css; charset=utf-8",
                    STYLES_CSS.as_bytes().to_vec(),
                ),
                "/app.js" => make_response(
                    200,
                    "application/javascript; charset=utf-8",
                    APP_JS.as_bytes().to_vec(),
                ),
                "/calculators.js" => make_response(
                    200,
                    "application/javascript; charset=utf-8",
                    CALCULATORS_JS.as_bytes().to_vec(),
                ),
                _ => make_response(404, "text/plain; charset=utf-8", b"Not Found".to_vec()),
            }
        })
        .with_url("granddrug://localhost/")
        .with_devtools(cfg!(debug_assertions));

    let _webview = builder.build(&window).expect("Failed to build WebView2");

    event_loop.run(move |event, _, control_flow| {
        *control_flow = ControlFlow::Wait;
        if let Event::WindowEvent {
            event: WindowEvent::CloseRequested,
            ..
        } = event
        {
            *control_flow = ControlFlow::Exit;
        }
    });
}
