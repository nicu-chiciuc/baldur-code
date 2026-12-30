# Baldur Code

An unofficial classic RPG frontend for T3 Code Desktop. Pick your party, read replies beside painted portraits and open your tools from a stone inventory. Your existing projects, models and keyboard shortcuts still work the same way.

**[Download from GitHub Releases](https://github.com/nicu-chiciuc/baldur-code/releases/tag/v0.1.0 "View the v0.1.0 release notes, ZIP and checksum on GitHub")** · [Installation instructions](#install)

Tested on macOS with **T3 Code Desktop 0.1.16**. Check **About T3 Code** first. This build targets that exact version. Compatibility with 0.1.18 and other releases is unverified.

![Baldur Code with four agent portraits and the side panel launcher](https://raw.githubusercontent.com/nicu-chiciuc/baldur-code/v0.1.0/docs/preview.png)

## Install

Save any unsent work. The release includes the artwork and sound effects. No npm install or extra server is needed.

1. Open [Releases](https://github.com/nicu-chiciuc/baldur-code/releases/tag/v0.1.0). Under **Assets**, choose **Baldur-Code-T3-0.1.16.zip** and extract it somewhere permanent.
2. In T3 Code Desktop, open **View → Use Custom Frontend… → Browse…**. Select the extracted **Baldur-Code-T3-0.1.16** folder containing **index.html**, **assets** and **gate**.
3. Choose **Trust and Use** only if you trust the build. A custom frontend can read conversations, access connected environments and run commands with your desktop permissions.
4. Open **Settings → Appearance → Dark**. Light mode and forced colors hide the RPG artwork.

GitHub’s **Source code (zip)** and **Source code (tar.gz)** are for building from source.

**To switch back**, choose **View → Restore Bundled Frontend**. The native menu works even if the page is blank. If you already use a custom frontend, keep its folder path so you can select it again. See [T3’s custom frontend guide](https://github.com/pingdotgg/t3code/blob/v0.1.16/docs/user/custom-frontends.md).

## Try it

- **Portraits.** Open a new thread and change models. In a Git project where T3 supports multiple models, hold **Shift** and click extra models to add portraits. You can preview the party without sending anything. Sending starts a separate thread and worktree for each selection.
- **Side chat.** Open the right panel and choose **Side chat**. Drag the divider to resize it.
- **Sounds.** Go to **Settings → General → Thread notifications** and choose a mode with sound to preview or change the completion and input cues. Select a silent mode to mute them. The video adds click effects in editing.

## Build from source

The UI kit, T3 adapter and all 186 media files are included. The build uses Git, Node 26, tar, zip, unzip and a trusted checkout of [T3 v0.1.16](https://github.com/pingdotgg/t3code/tree/v0.1.16). Install [Vite+ as described in T3’s development guide](https://github.com/pingdotgg/t3code/blob/v0.1.16/docs/operations/00_development.md) first.

From a fresh directory on macOS, run

```sh
git clone --depth 1 --branch v0.1.16 https://github.com/pingdotgg/t3code.git
git clone --depth 1 --branch v0.1.0 https://github.com/nicu-chiciuc/baldur-code.git
T3_CHECKOUT="$PWD/t3code"
(cd "$T3_CHECKOUT" && vp i)
(cd "$PWD/baldur-code" && npm run build -- "$T3_CHECKOUT")
```

The script verifies the pinned upstream revision and media checksums, patches a temporary copy of the web client, type-checks, runs the adapter tests and writes the ZIP to the build directory. Your desktop settings and T3 source files are left alone.

## Credits

Baldur Code is an independent fan project. It is unaffiliated with T3 Tools, BioWare or the owners of Baldur’s Gate. The original project code uses the MIT license. The game artwork and sound effects come from the 1999 playable demo and are excluded from that license. See [credits and notices](https://github.com/nicu-chiciuc/baldur-code/blob/v0.1.0/NOTICE.md) and the [media inventory](https://github.com/nicu-chiciuc/baldur-code/blob/v0.1.0/media/manifest.json).
