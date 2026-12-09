BACKGROUND MUSIC (QUIET, LOOPING)
=================================
Put one music file here, named background.mp3
(or background.m4a / background.wav / background.ogg / background.aac).

- It loops quietly from the first screen until the video starts.
  It fades out when the video starts and stays off on the last screen.
- Volume, fade times and the screens where it is silent: src/bgmConfig.ts (volume 0.18 = low).
- A soft instrumental works best. Keep the file under about 4 MB.
- If there is no file, the app is simply silent there (no error).
- Files starting with "_" or "." are ignored.

After uploading, run Actions > Build APK > Run workflow and install the new APK.
