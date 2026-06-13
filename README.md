# Personal Pet - Web

[![Open App](https://img.shields.io/badge/Open-Desktop%20Pet-brightgreen?style=for-the-badge)](./desktop-pet/index.html)

A browser-based desktop pet experience built with vanilla HTML, CSS, and JavaScript. It is designed to feel like a lightweight desktop assistant with smooth movement, draggable interaction, reminder bubbles, sleep states, and persistent settings.

---

## Overview

[Personal Pet - Web](./desktop-pet/index.html) is a standalone desktop pet simulator that runs entirely in the browser. The app uses localStorage for persistence and is designed to feel like a compact desktop companion for demos, screen recordings, and playful productivity setups.

The project includes:

* A full-screen black stage for the pet experience
* A configurable desktop pet with walking, bouncing, dragging, messages, and sleep states
* A clean settings panel with live updates
* Multiple reminder management with random rotation
* A vector-style speech bubble that adapts to the text content

---

## Screenshots

![Desktop Pet Screenshot 1](./assets/icon.png)

![Desktop Pet Screenshot 2](./assets/windows.webp)

![Desktop Pet Screenshot 3](./assets/macos.jpg)

---

## Features

### Desktop Pet
* Walks left to right near the bottom of the screen
* Reverses direction at screen edges with a bounce animation
* Supports dragging across the viewport
* Opens the settings panel on click
* Uses transparent PNG assets for the pet states

### Reminder System
* Create multiple reminders individually
* Add, edit, and delete reminders from the settings panel
* Random reminder rotation with shuffle-and-cycle behavior
* Only one reminder bubble is shown at a time
* Automatically falls back to default reminders if the list is empty

### Speech Bubble
* Compact, content-based bubble sizing
* Automatically switches sides to stay inside the viewport
* Tail attaches to the lower corner nearest the pet
* Wraps long reminders naturally
* Uses black reminder text with a clean desktop-style look

### Sleep & Status States
* Occasional sleep animation
* Sleep indicator follows the same viewport-aware positioning logic as the reminder bubble
* Smooth state changes with no console noise or dependency on backend services

### Persistence
* Saves settings in `localStorage`
* Restores pet size, speed, reminder list, offsets, and behavior on page load
* Keeps the app state consistent between sessions

---

## Tech Stack

| Component | Technology |
| :--- | :--- |
| **Markup** | HTML |
| **Styling** | CSS |
| **Logic** | JavaScript |
| **Persistence** | LocalStorage |
| **Assets** | PNG, JPG, WEBP, TTF |

---

## Project Structure

```text
Personal pet - web/
├── assets/
├── desktop-pet/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── macos/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── windows/
│   ├── index.html
│   ├── style.css
│   └── script.js
└── README.md
```

---

## Installation and Setup

> [!NOTE]
> This project is completely static. No install step is required.

### Local Setup

Open the `desktop-pet` folder in a browser:

```text
desktop-pet/index.html
```

If you are using a local server, place the project folder in your workspace and open:

```text
http://localhost:<your-port>/desktop-pet/index.html
```

---

## Configuration

You can customize the pet from the settings panel:

* Pet width and height
* Movement speed
* Message interval and duration
* Sleep interval and duration
* Bubble scale and offsets
* ZZZ offsets
* Reminder enable/disable toggles
* Random or sequential reminder mode
* Individual reminder list management

All changes are saved automatically to `localStorage`.

---

## Asset Guide

The `assets/` folder contains the pet artwork and supporting visuals:

* `stand-still-1.png`
* `stand-still-2.png`
* `look-up.png`
* `sleep.png`
* `zzz.png`
* `message.png`
* `PixelifySans-Regular.ttf`
* `windows.webp`
* `macos.jpg`
* `icon.png`

If you replace any artwork, keep the same filenames or update the paths in `desktop-pet/script.js` and `desktop-pet/style.css`.

---

## Developer Shortcut

The desktop pet app includes a hidden developer-style behavior in the broader desktop simulator workflow. For the standalone pet module, the main interaction points are:

* Click the pet to open settings
* Drag the pet to reposition it
* Edit reminder entries directly in the settings panel

---

## LocalStorage Schema

The pet stores its configuration under:

```text
desktop-pet.settings
```

Example shape:

```json
{
  "petWidth": 104,
  "petHeight": 140,
  "startX": 18,
  "bottomGap": 8,
  "movementSpeed": 16,
  "messageInterval": 18,
  "messageDuration": 8,
  "sleepInterval": 160,
  "sleepDuration": 10,
  "bubbleScale": 1,
  "bubbleXOffset": 0,
  "bubbleYOffset": -18,
  "zzzXOffset": 0,
  "zzzYOffset": -160,
  "remindersEnabled": true,
  "sleepEnabled": true,
  "randomReminderMode": true,
  "sequentialReminderMode": false,
  "reminders": [
    "drink water",
    "fix posture"
  ]
}
```

---

## Troubleshooting

* If the pet does not appear, make sure the `assets/` folder is present and the image paths are unchanged.
* If reminders are not showing, confirm that reminders are enabled and the reminder list is not empty.
* If the bubble looks too wide, reduce reminder length or adjust the pet settings.
* If settings do not persist, ensure browser storage is not being blocked.
* If the app appears misaligned, refresh the page after changing pet dimensions.

---

## Verification Checklist

* Full-screen stage loads without scrolling
* Pet walks left and right smoothly
* Pet bounces at the viewport edges
* Pet can be dragged
* Click opens the settings panel
* Reminder bubbles appear one at a time
* Reminder bubble switches sides near screen edges
* Bubble tail attaches to the lower corner closest to the pet
* ZZZ stays close to the head and respects viewport boundaries
* Reminder list adds, edits, deletes, and persists correctly
* Settings restore correctly after a reload

---

## Notes

The `macos/` and `windows/` folders are kept as desktop UI references for the larger simulator workflow, while `desktop-pet/` contains the standalone pet implementation.
