VIDEO (AFTER "THIS IS FOR YOU, MY HASEEN GIRL")
===============================================
Put ONE video here, named video.mp4 (or video.m4v / video.mov / video.webm).

- It plays after she presses Next on "This is for you, my haseen girl",
  and the Closing screen opens when the video ends.
- Best format: MP4 (H.264 video + AAC sound), 720p.
- GitHub's website upload limit is 25 MB per file. Keep the video under about 20 MB.
  (A bigger video also makes the APK bigger.)
- A vertical (portrait) video fits the phone best. A landscape video shows black bars;
  set fit: 'cover' in src/extraConfig.ts > video to fill the screen (it crops the sides).
- The quiet background music stops when the video starts.
- Any file name works if there is only one file here. If there are several,
  the one named "video" is used, otherwise the first one alphabetically.
- Files starting with "_" or "." are ignored.
- No video = the app goes straight to the Closing screen.

After uploading, run Actions > Build APK > Run workflow and install the new APK.
