# Baldur Code

An unofficial classic RPG interface for T3 Code Desktop. Existing threads, agents, approvals and Git actions keep their usual behavior. The theme appears in dark mode.

**Private prototype for T3 Code 0.1.16.** No public download yet. Media is supplied separately. This source tree alone cannot reproduce the artwork or sound.

## Trying a matching build

1. Check **About T3 Code**. Use a ZIP tested against that exact version. Save unsent work and note any existing custom frontend location.
2. Extract the entire ZIP to a folder you intend to keep.
3. In T3 Code choose **View → Use Custom Frontend… → Browse…** and select the extracted folder that contains the HTML entry point.
4. Review the source and choose **Trust and Use** only if you trust the build. Select dark appearance.

A custom frontend runs with your desktop permissions. It can read conversations, access connected environments and run commands. **View → Restore Bundled Frontend** works even if the page goes blank. To return to a different custom build, select its folder again. See [T3’s guide](https://github.com/pingdotgg/t3code/blob/main/docs/user/custom-frontends.md).

## How it fits together

- **UI kit** contains the framework-independent styles, artwork references, HTML hints and icon mappings.
- **T3 adapter** adds the React components, styles and a patch against the [official T3 release](https://github.com/pingdotgg/t3code/tree/v0.1.16). The desktop app supplies the server and native bridge.
- **Media** is an external input. No game images or audio belong in this repository. A working build currently requires 178 PNG files and eight WAV files. Confirm redistribution rights or replace the assets before a public release.

## Building a private test ZIP

Use macOS with Node 26, Git, tar, zip and unzip. Prepare a trusted T3 checkout at v0.1.16 with dependencies installed per [T3’s development guide](https://github.com/pingdotgg/t3code/blob/v0.1.16/docs/operations/00_development.md). Set T3_CHECKOUT and MEDIA_PACK to absolute directories. The media pack uses the artwork paths from the UI stylesheet and the sound IDs from the adapter.

```sh
npm run build -- "$T3_CHECKOUT" "$MEDIA_PACK"
```

The build stages the pinned web sources in a temporary directory, links the checkout’s installed dependencies and shared packages, applies the patch, type-checks and runs the adapter unit tests. It adds only the named media, builds a private ZIP and checks archive integrity. It does not change desktop settings or require an npm publication.

Before supporting another T3 version, port the adapter to its release tag. Test the extracted build in a disposable profile, including dark and light appearance, thread reload, a diff, side chat, keyboard navigation and recovery through the native menu. Publish the compatible version, source revision, notices and SHA-256 with any approved release.
