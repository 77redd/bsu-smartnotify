# BSU SmartNotify

A campus notification web app for announcements, class schedules, and university events. Built with plain HTML, CSS, and JavaScript, with no build step and no backend.

## Features

- **Student and admin accounts:** registration and login with role-based access
- **Admin approval:** the first admin is approved automatically; later admins wait for an approved admin to accept or reject them
- **Dashboard:** counts and recent announcements
- **My Schedule:** add and delete classes, sorted by day and start time
- **Announcements and events:** published by admins
- **Notifications:** created automatically for each new announcement or event
- **Profile picture:** upload an image up to 1 MB
- **Responsive layout:** works on desktop and mobile
- **Multi-tab sync:** open tabs pick up each other's changes

## Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/77redd/bsu-smartnotify.git
   cd bsu-smartnotify
   ```

2. Open `index.html` in a modern browser, or serve the folder locally:

   ```bash
   python -m http.server 8000
   ```

   Then visit <http://localhost:8000>.

An internet connection is needed for the Font Awesome icons and the default profile image.

## Demo admin registration

Sign up, choose the **Admin** role, and enter this code:

```text
BSU-ADMIN-2026
```

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Page markup |
| `style.css` | Styles and responsive layout |
| `script.js` | Application logic |

## Data and security

This is a demo. All data lives in the browser's `localStorage`, and the current session is kept in `sessionStorage`, so accounts and posts are not shared between browsers or devices. Passwords are stored in plain text and the admin code is visible in the source, so do not use real passwords. A production version needs a backend.

To reset the app, clear the site's data in your browser.
