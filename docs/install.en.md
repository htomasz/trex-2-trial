---
title: Installation step by step
lang: en
other: /install.html
---

# Installing Trail step by step

[Polski](install.md) · **English** · [User manual](manual.en.md)

This guide is for everyone. You do not need git, programming skills or a GitHub account.
The first time takes about 10 minutes; updates take a few minutes.

**You need:**

- a computer with **Windows 10/11**, **macOS** or **Linux**, and internet,
- a phone with the **Zepp** app (Android or iPhone), signed in to your Zepp account,
- an **Amazfit T-Rex 2** paired with that phone (Bluetooth on, watch nearby).

Steps:

1. [Turn on developer mode in the Zepp app](#1-turn-on-developer-mode-in-the-zepp-app-once) (once)
2. [Download the package](#2-download-the-package)
3. [Run the installer](#3-run-the-installer): [Windows](#windows) · [macOS](#macos) · [Linux](#linux)
4. [Choose a version and sign in](#4-choose-a-version-and-sign-in)
5. [Scan the QR code with your phone](#5-scan-the-qr-code-with-your-phone)
6. [Check that it works](#6-check-that-it-works)

Also: [Updating to a new version](#updating-to-a-new-version) · [Removing](#removing) ·
[Installation problems](#installation-problems) · [Installing from amazfitwatchfaces.com](#installing-from-amazfitwatchfacescom)

The installer itself speaks Polish; this guide tells you what each message means.

---

## 1. Turn on developer mode in the Zepp app (once)

1. Open the **Zepp** app on your phone.
2. Go to **Profile** → **Settings** → **About**.
3. Tap the Zepp icon **7 times quickly** until a message appears.

From now on **Profile** → **Settings** has a **Developer mode** entry with a **Scan** button. You need it in step 5.

## 2. Download the package

1. Open the **[latest release](https://github.com/htomasz/trex-2-trial/releases/latest)**.
2. Scroll to **Assets** and click **`Trail-T-Rex2-X.Y.Z.zip`** (X.Y.Z is the version, e.g. `1.6.8`).
   Do not download "Source code" or `…-store.zip`: those are not installers.
3. Unzip it:
   - **Windows:** right-click the file → **Extract All…** → **Extract**,
   - **macOS:** double-click the file,
   - **Linux:** right-click → **Extract Here** (or `unzip Trail-T-Rex2-X.Y.Z.zip`).

You get a folder **`Trail-T-Rex2-X.Y.Z`**. Open it.

## 3. Run the installer

The installer downloads two tools (Node.js and the official Zepp tool) into a **private folder** in your user
profile. It does not ask for an administrator password and changes nothing in the system. The first time it
downloads a few tens of MB. The Node.js download is checked with a SHA-256 checksum.

### Windows

1. Double-click **`Zainstaluj-Windows.bat`** ("Install-Windows").
2. If a blue **"Windows protected your PC"** window appears: click **More info** → **Run anyway**. This is normal for
   files downloaded from the internet without a paid signature.
3. A black installer window opens. **Do not close it** until the installation is done.

### macOS

1. **Right-click** (or Ctrl-click) **`Zainstaluj-macOS.command`** → **Open** → **Open** again in the dialog.
   Only the first time needs the right-click; later a double-click is enough.
2. If macOS says the file **cannot be opened**: open **System Settings** → **Privacy & Security**, scroll down and
   click **Open Anyway** next to `Zainstaluj-macOS.command`.
3. A Terminal window with the installer opens. **Do not close it** until the installation is done.

If nothing works, open **Terminal** (Launchpad → Terminal) and type, with your version number:

```bash
bash ~/Downloads/Trail-T-Rex2-1.6.8/Zainstaluj-macOS.command
```

### Linux

1. Double-click **`zainstaluj-linux.sh`** → **Run in Terminal** (the button name depends on the file manager).
2. If a double-click opens the file in an editor or does nothing, open a terminal and type, with your folder and
   version number:

```bash
cd ~/Downloads/Trail-T-Rex2-1.6.8
bash zainstaluj-linux.sh
```

The installer needs `curl` and `tar`. Almost every Linux has them; if not, install them, e.g.
`sudo apt install curl tar` (Ubuntu, Debian, Mint) or `sudo dnf install curl tar` (Fedora).

## 4. Choose a version and sign in

1. The installer asks **"Co zainstalować?"** (what to install): **1 – Kolor** (colour), **2 – Monochrom**,
   **3 – Trail Pozycja**. Type the number and press **Enter**.
   - **Colour:** coloured icons and arrows (e.g. an orange storm arrow, a red heart).
   - **Monochrome:** everything in warm white, calmer.
   Both have the same features and the same amber night mode. You can install the other one later.
   - **Trail Pozycja** (add-on, **recommended**): it makes the house on the face work, the direction and distance to
     your base ([what it does](manual.en.md#base-page)), and the GPS position behind the pin. A watch face cannot
     read GPS itself. Install the face first (1 or 2), then
     **run the installer again**, choose **3** and scan the second QR code (steps 4 and 5).
2. It shows a short list of reminders ("Zanim zeskanujesz kod QR"). Press **Enter**.
3. The first time a **browser** opens with the Zepp sign-in page. Sign in with the **same account** as in the Zepp
   app on your phone. If asked for a device, choose **T-Rex 2**.
4. After a moment a **QR code** made of characters appears in the installer window.
   If it is cut off, make the window bigger or the terminal font smaller.

## 5. Scan the QR code with your phone

1. In the Zepp app go to **Profile** → **Settings** → **Developer mode** → **Scan**.
2. Point the camera at the QR code in the installer window.
3. Keep the phone and the watch close together until Zepp has sent the face.

## 6. Check that it works

- The **Trail** face appears on the watch. If the watch still shows the old face, press and hold the face and pick
  Trail from the list.
- For 10 seconds after a wake the version number, e.g. `v1.18.0`, shows at the bottom centre.
- You can close the installer window now.

The first hours: the pressure trend arrow appears after about 3 hours and the battery estimate in days after about
6 hours of wear. The [user manual](manual.en.md#field-features) explains why.

---

## Updating to a new version

1. Download the new package from the **[latest release](https://github.com/htomasz/trex-2-trial/releases/latest)**
   and unzip it (step 2).
2. Run the installer from the new folder (step 3), choose the version and scan the new QR code (steps 4 and 5).
   Then run the installer again and update the Trail Pozycja add-on the same way (choose **3**).
   Since 1.16.0 the face and the add-on work together, so they should have the same number. Your saved base should stay.
3. Check the version number at the bottom centre.

You do not need to remove the old version: the new one replaces it. Developer mode stays on, and the sign-in is
usually remembered too. What changed in each version is in the
[changelog](https://github.com/htomasz/trex-2-trial/blob/main/CHANGELOG.md). To be notified about new versions,
click **Watch** → **Custom** → **Releases** on GitHub (needs a GitHub account).

## Removing

- **The face on the watch:** press and hold the face and choose another one; remove Trail in the Zepp app, in the
  watch-face settings of the watch.
- **The tools on the computer:** delete the folder `%LOCALAPPDATA%\trail-watchface` (Windows) or `~/.trail-watchface`
  (macOS, Linux). You can delete the downloaded `Trail-T-Rex2-X.Y.Z` folder too.

---

## Installation problems

| What you see | What to do |
| --- | --- |
| Windows: "Windows protected your PC" | **More info** → **Run anyway**. |
| macOS: "cannot be opened because it is from an unidentified developer" | Right-click → **Open**, or **System Settings** → **Privacy & Security** → **Open Anyway**. |
| Linux: "Permission denied" or the file opens in an editor | In a terminal: `bash zainstaluj-linux.sh` in the unzipped folder. |
| "brakuje programu curl" (missing curl or `tar`) | Install it: `sudo apt install curl tar` or `sudo dnf install curl tar`. |
| "nie ma internetu" (no internet), download error | Check the connection and firewall. The installer talks to `nodejs.org`, `registry.npmjs.org` and the Zepp servers. Run it again. |
| The installer window closes at once | Run it from a terminal (commands in step 3) to see the error message. |
| No browser opened, or the sign-in fails | Sign in with the same account as on the phone and run the installer again. |
| No "Developer mode" or "Scan" in Zepp | Go back to step 1: 7 quick taps on the icon in **About**. |
| The QR code is cut off or unreadable | Make the installer window bigger or the font smaller. |
| The scan works but the face does not reach the watch | The watch must be connected to the phone (Bluetooth on, watch nearby) and the Zepp app open. Try again. |
| The watch shows the old version | Check the number at the bottom centre. Make sure you run the installer from the **new** folder. |

Still stuck? Open an [issue](https://github.com/htomasz/trex-2-trial/issues) with your computer's system, the version
number and the error text from the installer window. Problems with the face itself (e.g. no pressure trend) are in
the [user manual](manual.en.md#troubleshooting).

---

## Installing from amazfitwatchfaces.com

The face is also meant to go on [amazfitwatchfaces.com](https://amazfitwatchfaces.com/). Once it is there, a link
and the steps for installing from that site will appear here. Until then the GitHub installer above is the only
way. It always works and gives you the latest version.
