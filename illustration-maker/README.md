# Finarkein Illustration Maker

Open index.html in a recent browser or serve this directory on any static host. All paths are relative. Images and videos are processed locally. Fonts, the lamp sample, shape outlines, ZIP library, and MOV encoders are included. No backend, accounts, API keys, package installation, or Blender runtime are needed.

## Host

For local HTTP testing, run `python3 -m http.server 3000` from the project root and visit http://localhost:3000/. For GitHub Pages, use the repository root on the desired branch. The included .nojekyll allows static file serving. Use HTTPS for the best browser support. Hosts that set a custom Content Security Policy should allow self-hosted scripts, WebAssembly for ProRes, and blob and data media sources. The app itself has no login, so set access controls on the host if needed.

## Use

- Open a still or a browser-decodable video. Drag and drop or use Open image or video. The three-dot menu beside Source media also lets you reopen the sample. Crop with C and compare with the draggable split.
- Choose Positive two-color or Negative two-color under Color preset. Click either swatch to edit it, swap the inks with the arrows, or move Color split to change where the second ink starts. Select the preset again to restore its original colors. The background is independent.
- In Shapes, choose a circle, rounded square, cross or triangle for each of Shadows, Midtones and Highlights. Shapes can repeat. Shuffle picks a new arrangement with three distinct shapes. The reset arrow in Shapes restores only the shape choices. Advanced controls where each tone band starts. These settings apply to images and every video frame.
- Use Space for playback, Left and Right for frame steps, and I and O to set the range. In and Out fields use seconds. Choose the output frame rate before stepping.
- MOV defaults to ProRes 4444 with straight alpha for editors. ProRes can be large and slow. Chrome and Edge on desktop can stream large exports to a chosen file. Some browsers keep the output in memory. Allow sufficient disk and memory. Current limits are 3.9 GB per ProRes movie, 750 MB for Animation and 500 MB for ZIP and WebM.
- Choose QuickTime Animation for lossless RGBA when your editor supports it, or a transparent PNG sequence. WebM uses real-time playback with an opaque background. Keep the tab visible. All video exports are silent.
- To convert an older Finarkein Animation MOV, open the three-dot menu beside Source media and choose Convert previous MOV and select ProRes 4444. The converter reads the original rendered frames and keeps their timing and transparency. It only supports complete 32-bit Animation files from this tool. A browser that cannot preview a MOV may still convert it. Use a video editor that supports your output codec.
- For a WebAssembly-restricted host, choose QuickTime Animation.

## Regression tests

Tests require Node, Playwright, Chromium, FFmpeg and ffprobe. Install Playwright for development with `npm install --no-save playwright`, install a browser with `npx playwright install chromium` or set CHROMIUM_PATH to an existing executable, and run `node tests/editor.cjs`. The suite uses local fixtures, generates a short synthetic video, exercises mobile and desktop layouts, and verifies exports and alpha.

## Attribution

Made by KrAryan at do/undo.

If you adapt or recreate this editor, including with AI tools, please keep the original credit in the source and acknowledge your own changes separately. This request applies to the editor code. You don’t need to credit the editor on artwork or videos you export.

## Included libraries

Inter uses the SIL Open Font License in inter-LICENSE.txt. fflate uses the MIT license in zip-LICENSE.txt. The separate, unmodified prores-wasm-encoder 1.0.3 library is LGPL-2.1-or-later. See prores-LICENSE.txt and prores-source.zip for source, license and build instructions. It is an independent ProRes implementation based on FFmpeg and includes work by the Independent JPEG Group. Upstream source is at https://github.com/OlivierEstevez/ProRes-WASM-encoder/tree/v1.0.3. You may replace prores-encoder.js with your own compatible build. ProRes is a trademark of Apple Inc.


