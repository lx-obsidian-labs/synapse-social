#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{WebviewUrl, WebviewWindowBuilder};
use url::Url;

fn app_url() -> Result<Url, String> {
    let configured = std::env::var("SYNAPSE_APP_URL")
        .ok()
        .or_else(|| option_env!("SYNAPSE_APP_URL").map(str::to_owned))
        .unwrap_or_else(|| "http://localhost:3000".to_owned());

    let parsed = Url::parse(&configured).map_err(|_| "SYNAPSE_APP_URL must be a valid URL".to_owned())?;
    let secure = parsed.scheme() == "https";
    let local_dev = parsed.scheme() == "http"
        && matches!(parsed.host_str(), Some("localhost") | Some("127.0.0.1"));
    if !secure && !local_dev {
        return Err("Synapse desktop requires HTTPS (HTTP is allowed only for localhost development).".to_owned());
    }
    Ok(parsed)
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let target = app_url().map_err(std::io::Error::other)?;
            let trusted_origin = target.origin();
            WebviewWindowBuilder::new(app, "main", WebviewUrl::External(target))
                .title("Synapse AI")
                .inner_size(1440.0, 920.0)
                .min_inner_size(960.0, 640.0)
                .on_navigation(move |url| url.origin() == trusted_origin)
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Synapse AI desktop");
}
