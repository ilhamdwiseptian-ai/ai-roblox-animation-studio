# Android APK with offline Gemma

The repository now includes a native Android WebView shell and a LiteRT-LM bridge. The Android build packages the existing web app (HTML/CSS/JS plus local Three.js runtime) and a Gemma 3 1B IT 4-bit `.litertlm` model into the APK.

## Device target
- Target device RAM: 12 GB (user-provided).
- Model: `litert-community/Gemma3-1B-IT`, `gemma3-1b-it-int4.litertlm` (about 584 MB).
- Runtime: Google LiteRT-LM Android.
- GPU backend is attempted first; CPU is used if GPU initialization fails.
- Minimum Android API: 26.

## One-time Hugging Face setup (required to bundle model)
Gemma model files are gated by the Gemma license. The build cannot download the model until the account has accepted the model conditions.

1. Sign in to Hugging Face.
2. Open https://huggingface.co/litert-community/Gemma3-1B-IT and accept the Gemma terms.
3. Create a Hugging Face read access token at https://huggingface.co/settings/tokens.
4. In this GitHub repository open Settings -> Secrets and variables -> Actions -> New repository secret.
5. Name the secret exactly `HF_TOKEN`; paste the token as its value. Never commit the token into source code.

## Build APK
1. Open the Actions tab.
2. Choose **Build Android APK with bundled Gemma**.
3. Tap **Run workflow** on the main branch.
4. Wait for the build to finish.
5. Download artifact **ai-roblox-animation-studio-gemma-local-apk** and install the APK.

The workflow downloads the licensed model during build and packages it inside the APK. The APK will be large (roughly 600 MB or more), because the model is bundled rather than downloaded on first launch.

## Offline / online behavior
- The native WebView loads the web UI from APK assets, so the app shell and local generation UI can open without internet.
- When internet and Cloudflare Worker are available, the existing Gemini Cloud route is tried first.
- If Cloud AI fails, the app calls the native `AndroidLocalAI.generateStory()` bridge, which runs Gemma on-device.
- Offline mode cannot perform internet research. The app labels this limitation in the local result.
- The existing web version on GitHub Pages is unchanged and cannot access the native Gemma bridge.

## Important
A successful GitHub source commit is not proof that an APK has built or run on a phone. Check the Android Actions workflow and test the generated APK on the target Android device. Do not publish the model file or token separately.
