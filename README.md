# MineSkin

A touch-first Android Minecraft skin editor.

## Features
- Start a new transparent 64×64 skin or import a PNG from the Android file picker.
- Edit separate Body and Overlay layers.
- Pencil, eraser, color picker, and connected-area bucket fill.
- Brush sizes from 1×1 through 12×12.
- Hue ring, saturation/brightness square, and hex color entry.
- Tap avatar limb controls to hide/show parts; hidden regions are dimmed and skipped by drawing.
- Export a combined 64×64 PNG to **Downloads/MineSkin**.

## Build
The GitHub Actions workflow at `.github/workflows/android.yml` builds a debug APK on pushes to `main` and supports manual runs.

1. Open the **Actions** tab in this repository.
2. Choose **Build MineSkin APK**.
3. Tap **Run workflow** on the `main` branch.
4. Open the completed run and download the `MineSkin-debug-apk` artifact.

The project targets Android 8.0 (API 26) and newer.

## Notes
This first version uses a lightweight Android WebView interface so the editor remains responsive on older Android phones. The avatar preview is a front-facing pixel preview. Imported images are normalized to 64×64 when loaded.
