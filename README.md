# EmployeeManager

An employee directory with a sign-in in front of it. It is the Angular client for a Spring Boot +
JWT API, [`EmployeeManager-Application`](https://github.com/Robotbino/EmployeeManager-Application).

A signed-in **User** manages a table of **Employees**: add, edit, delete, search, copy an Employee
Code. The part worth reading is the seam between the two apps. The client attaches the token, reacts
to a `401` or `403`, guards its routes, and remembers where you were going. The other part is a light
and dark theme whose contrast was measured rather than eyeballed, and a dense table that gives up
columns in a stated order instead of turning into something else. The decisions are written down as
ADRs, including the one that was reversed.

[![Angular](https://img.shields.io/badge/Angular-19.2-DD0031)](https://angular.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6)](https://www.typescriptlang.org/)
[![RxJS](https://img.shields.io/badge/RxJS-7.8-B7178C)](https://rxjs.dev/)
[![SCSS](https://img.shields.io/badge/SCSS-Sass%201.85-CC6699)](https://sass-lang.com/)
[![lucide-angular](https://img.shields.io/badge/lucide--angular-1.0-F56565)](https://lucide.dev/)
[![angular-eslint](https://img.shields.io/badge/angular--eslint-21.0-4B32C3)](https://github.com/angular-eslint/angular-eslint)
[![Backend](https://img.shields.io/badge/API-Spring%20Boot%203.3-6DB33F)](https://github.com/Robotbino/EmployeeManager-Application)

> **Live demo:** _none_ (runs locally) · **Backend repo:** [`Robotbino/EmployeeManager-Application`](https://github.com/Robotbino/EmployeeManager-Application) · **Docs:** [ADRs](docs/adr) · [`CONTEXT.md`](CONTEXT.md) glossary · [API architecture and MVP roadmap](https://github.com/Robotbino/EmployeeManager-Application/blob/main/docs/architecture-mvp.html)

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Routes](#routes)
- [How it works](#how-it-works)
- [Decisions](#decisions)
- [Testing](#testing)
- [Known limitations](#known-limitations)
- [Related](#related)

---

## Features

### Employee directory

- **One table** at `/home`. Columns: Employee (avatar and name), Job title, Email, Phone, Code, and
  the row actions. Email and phone are `mailto:` and `tel:` links.
- **Add, edit, delete** in modals. The add form requires every field and keeps Save disabled until
  it is valid. Delete asks first, in a dialog styled with danger weight. Escape closes any modal
  unless a request is in flight, and so does a click on the backdrop.
- **Every mutation** refetches the list, closes the modal, and raises a toast that names the person:
  "Jane Doe was added." Failures toast too, with the server's message.
- **Employee Code**: a 36-character UUID, shown as its first 8 characters in a monospace chip. Click
  copies the full code, the tooltip reads "Copied" for 1.6 s, and a toast confirms.
- **Avatars fall back to initials** when there is no image URL or the image fails to load. The
  seeded data points every employee at a service that returns a different face per request, so
  the fallback is load-bearing, not an edge case.
- **A result count** above the table, "12 employees" or "3 of 12 matching", announced through
  `aria-live`.
- **Row actions stay quiet** on pointer devices until the row is hovered or focused. On touch
  devices, and below 600px, they are always visible.

### Search and the four states

- **Global search** lives in the topbar. The term travels through `EmployeeSearchService` to the
  list, which filters name, job title, email and phone, case-insensitively, over a master list that
  is kept separate from the derived view. Leaving the page clears the term.
- **Loading**: a five-row skeleton rendered inside the real table, so the header and column widths
  do not reflow when the data lands.
- **Error**: "Couldn't load employees", the server's message, and a Try again button. A network
  failure (`status === 0`) reads "Could not reach the server. Check that the API is running."
- **No matches**: quotes the term and offers Clear search.
- **No employees**: "No employees yet", with Add Employee.

The four are mutually exclusive. A search that matches nothing cannot be mistaken for an empty
database, which is what the previous version did.

### Sign-in and the token seam

- **Register and sign in** against `POST /api/v1/auth/register` and `POST /api/v1/auth/authenticate`.
  The token is stored in `localStorage` under `auth_token`, the identity under `auth_user`.
- **`AuthInterceptor`** adds `Authorization: Bearer <token>` to every request except register. On a
  `401` or `403` it clears the session and sends you to `/login`.
- **`authGuard`**, a functional `CanActivateFn`, wraps the layout route. A signed-out visitor is sent
  to `/login?returnUrl=<where you were going>`, and signing in takes you back there (`/home` by
  default).
- **A user menu** in the topbar shows the name and email and holds Log out. It closes on an
  outside click or Escape.

### Theme

- **Light and dark, with a real third state.** The toggle cycles **system → light → dark → system**.
  Its icon shows the *current* preference (monitor, sun, moon) and its tooltip names what a click
  will switch to.
- **Stored in `localStorage` under `theme`.** Choosing system *removes* the key rather than writing
  one, and while system is active the app tracks the OS switching live.
- **No flash.** A blocking inline script in `src/index.html` reads the stored value and sets
  `data-theme` on `<html>` before first paint, wrapped in `try/catch` for blocked storage.
- **Light is the base on `:root`.** Dark is one SCSS mixin, `theme-dark`, included from two
  selectors: `@media (prefers-color-scheme: dark)` guarded with `:root:not([data-theme='light'])`,
  and `:root[data-theme='dark']`. An explicit choice beats the OS in both directions, and the two
  paths cannot drift apart.
- **Every colour resolves through a semantic token**; no component hardcodes one. From ADR 0003:
  "Measured lowest text contrast is 6.16:1 in light and 5.04:1 in dark; both clear AA".
- The toggle is also on the sign-in and register pages, so the preference is reachable before there
  is a topbar to hold it.

### App shell

- **Three tiers.** At 1024px and up, a full sidebar the user can collapse to an 80px icon rail. From
  768px to 1023px, icon-only, forced. Below 768px, an off-canvas drawer behind a scrim. Below 480px
  the topbar title gives way to the search box.
- **The drawer traps focus.** Opening it moves focus to its first focusable item, Tab and Shift+Tab
  stay inside, Escape and the scrim close it, and focus returns to the button that opened it. It
  also closes on navigation and when the window grows past 767px.
- **The page title comes from route data** (`data: { title: 'Employees' }`), so the topbar
  hardcodes nothing.
- **Toasts** replace the `alert()` calls the app used to have. Success and info stay 4 s, errors 7 s,
  all dismissable, in an `aria-live="polite"` region mounted once in the layout.

### Motion and accessibility

- Two deliberate motion moments: a one-time staggered row entrance on the first successful load
  (40 ms steps, capped after row 8) and the rise of modals and toasts. `prefers-reduced-motion`
  collapses all of it.
- A `:focus-visible` ring on every interactive element, in both themes. A visually hidden table
  caption and an Actions column label for screen readers. `npm run lint` runs angular-eslint's
  template accessibility rules.

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Angular 19.2.15, **NgModule-based**. `AppModule` declares the pages and the layout (`standalone: false`); the five shared primitives (avatar, empty state, theme toggle, toast host, user menu) are standalone components imported into it. No Signals and no `@if`/`@for`: state is RxJS `BehaviorSubject`s and templates use `*ngIf`/`*ngFor`. Constructor injection throughout, except the functional guard. |
| Language | TypeScript 5.6.3, `strict`, with `strictTemplates` |
| Reactive | RxJS 7.8.2 · zone.js 0.15.1 |
| Styling | SCSS (Sass 1.85.0 through the CLI). Tokens, the `theme-dark` mixin, and the shared chrome (buttons, forms, modals, tooltips, skeletons) in `src/styles.scss`; one `.scss` per component |
| Icons | lucide-angular 1.0.0, 20 icons registered once with `LucideAngularModule.pick()` |
| Fonts | IBM Plex Sans (body), IBM Plex Mono (employee codes), Poppins (headings), loaded from Google Fonts in `index.html` |
| HTTP | `HttpClientModule` with a class-based interceptor on `HTTP_INTERCEPTORS` |
| Forms | Template-driven (`FormsModule`, `ngModel`) |
| Build | Angular CLI 19.2.17, `@angular-devkit/build-angular:application`. Production is the default configuration, with budgets of 500 kB warn / 1 MB error on the initial bundle |
| Lint | ESLint 9.39.4 flat config · typescript-eslint 8.46.4 · angular-eslint 21.0.1 |
| Tests | Jasmine 5.4.0 · Karma 6.4.4 (one scaffolded spec; see [Testing](#testing)) |

`BrowserAnimationsModule` is imported, but all motion is CSS keyframes.

---

## Getting started

### Prerequisites

- **Node.js** in the Angular CLI's declared range, `^18.19.1 || ^20.11.1 || >=22.0.0`, and npm.
- **The API** from [`EmployeeManager-Application`](https://github.com/Robotbino/EmployeeManager-Application)
  running first, on `http://localhost:8181`, with its MySQL database. Its README covers
  [Database Setup and Installation & Running](https://github.com/Robotbino/EmployeeManager-Application#installation--running).
  Without it this app still renders, but sign-in fails and the employee list shows the error state.

### Run

```bash
# 1. Clone both repos
git clone https://github.com/Robotbino/EmployeeManager-Application.git
git clone https://github.com/Robotbino/EmployeeManager-Application-Frontend.git

# 2. Start the API first, as its README describes (it listens on :8181)
cd EmployeeManager-Application

# 3. In a second terminal, start this app
cd EmployeeManager-Application-Frontend && npm ci && npm start
```

Open **http://localhost:4200**, register an account, sign in.

### The port matters

The API's CORS filter allows exactly `http://localhost:4200`. `ng serve` uses 4200 by default; if
something else holds it, free it rather than accepting another port, or every API call will fail
CORS and look like a dead server. Note that `.claude/launch.json` in this repo starts the dev server
on 4300, which the API rejects.

### Configuration

There is no `.env`. The API base URL is a constant:

```ts
// src/environments/environment.development.ts
export const environment = {
    apiBaseUrl: `http://localhost:8181`
};
```

Both services import that file directly. `src/environments/environment.ts` is `{}` and
`angular.json`'s `fileReplacements` only swaps the two for development builds, so the URL is the
same in every build. To point at another API, edit this file (see
[Known limitations](#known-limitations)).

---

## Scripts

```bash
npm start        # ng serve: dev server with reload on :4200
npm run build    # ng build: production by default, into dist/employee-manager/
npm run watch    # ng build --watch --configuration development
npm test         # ng test: Karma + Jasmine in Chrome
npm run lint     # ng lint: angular-eslint over src/**/*.ts and src/**/*.html
```

---

## Project structure

```
src/
├── index.html                      # Google Fonts links and the pre-paint theme script
├── main.ts                         # platformBrowserDynamic().bootstrapModule(AppModule)
├── styles.scss                     # Tokens, the theme-dark mixin, buttons, forms, modals, tooltips, skeletons
├── assets/NovaCode.png             # Logo on the sign-in and register pages
├── environments/
│   ├── environment.ts              # {} (empty)
│   └── environment.development.ts  # apiBaseUrl: http://localhost:8181, imported directly by both services
└── app/
    ├── app.module.ts               # The NgModule: declarations, LucideAngularModule.pick(), HTTP_INTERCEPTORS
    ├── app-routing.module.ts       # login, register, and the guarded layout with /home
    ├── app.component.*             # <router-outlet>
    ├── auth-service.service.ts     # register / authenticate; token and identity in localStorage
    ├── auth.interceptor.ts         # Bearer header; logout and /login on 401 / 403
    ├── auth.guard.ts               # Functional CanActivateFn with returnUrl
    ├── auth.guard.spec.ts          # The only spec (CLI scaffold)
    ├── employee.service.ts         # GET / POST / PUT / DELETE against /employee
    ├── employee.ts                 # The Employee interface
    ├── home-component/             # The table, its four states, and the add / edit / delete modals
    ├── login-component/            # Sign in; reads ?returnUrl
    ├── register-component/         # Register
    ├── main-layout/                # Sidebar, topbar (title, search, theme, user menu), drawer, toast host
    └── shared/                     # Standalone primitives and root services
        ├── avatar.component.ts         # Image with initials fallback
        ├── empty-state.component.ts    # Empty / no-matches / error shape
        ├── employee-search.service.ts  # The search term (a string, never a list)
        ├── theme-toggle.component.ts   # system → light → dark
        ├── theme.service.ts            # Preference, storage, data-theme, OS tracking
        ├── toast-host.component.ts     # The aria-live toast stack
        ├── toast.service.ts            # success / error / info
        └── user-menu.component.ts      # Name, email, Log out

docs/adr/                           # Three architecture decision records
CONTEXT.md                          # Domain glossary: Employee, User, Employee Code
public/favicon.ico
```

---

## Routes

| Path | Access | Page |
|---|---|---|
| `/` | — | Redirects to `/login` |
| `/login` | Public | Sign in. Honours `?returnUrl=` |
| `/register` | Public | Create a User |
| `/home` | Signed in | The employee table, inside `MainLayoutComponent` |
| `**` | — | Redirects to `/login` |

There is no 404 page; an unknown path lands on sign-in. Someone already signed in who opens `/login`
is not redirected away from it.

---

## How it works

**The token seam is three files.** `auth-service.service.ts` owns the token and the identity, each
behind a `BehaviorSubject`, and persists both in `localStorage`. `auth.interceptor.ts` reads the
token on every request and attaches the `Bearer` header, skipping the register endpoint. If any
response comes back `401` or `403` it calls `logout()`, navigates to `/login`, and rethrows so the
caller still sees the error. `auth.guard.ts` asks `isAuthenticated()` and, when that is false, builds
a `UrlTree` for `/login` with `returnUrl` set to the URL that was requested. `LoginComponent` reads
that query parameter in `ngOnInit` and, after a successful sign-in, calls `navigateByUrl` on it.

**What it calls on the API.** Everything goes through two services against
`environment.apiBaseUrl`.

| Service | Calls |
|---|---|
| `AuthService` | `POST /api/v1/auth/register` · `POST /api/v1/auth/authenticate` |
| `EmployeeService` | `GET /employee/all` · `POST /employee/add` · `PUT /employee/update` · `DELETE /employee/delete/{id}` |

The API also serves `GET /employee/find/{id}`; nothing here calls it.

**Search is a term, not a list.** `EmployeeSearchService` holds only the string. The topbar writes
it, `HomeComponent` subscribes and filters `allEmployees` into `filteredEmployees`. The two arrays
are deliberately separate: the previous version filtered by overwriting the one employee array in
place, which made "no matches" indistinguishable from "no employees" and silently refetched the
full list on an empty result.

**One table, one DOM, at every width.** Columns drop by inverse priority in
`home-component.component.scss`: Code at 1100px, Phone at 940px, Email at 780px, and at 600px Job
title folds into the person cell as a subtitle instead of disappearing. Below 600px only the person
and the actions survive. ADR 0002 records why this beat cards, a view toggle, and horizontal scroll.

**Theme, end to end.** `ThemeService` keeps the preference (`'system' | 'light' | 'dark'`) and the
resolved theme as two `BehaviorSubject`s. `set()` writes or removes the `theme` key and sets or
removes `data-theme` on `<html>`; a `matchMedia('(prefers-color-scheme: dark)')` listener re-applies
on OS change. The inline script in `index.html` does the same attribute write synchronously before
Angular boots. `styles.scss` then needs only two selectors to apply the `theme-dark` mixin, and
every component reads role tokens (`--ground`, `--surface`, `--raised`, `--text-primary`,
`--accent`, `--danger`, and so on) rather than palette values.

**The shell's breakpoints are in two places on purpose.** The CSS tiers live in
`main-layout.component.scss`; the TypeScript knows only `MOBILE_BREAKPOINT = 767`, which it uses to
drop the drawer state when the window grows past it.

---

## Decisions

Three ADRs in [`docs/adr/`](docs/adr), in the order they were made:

| ADR | Status |
|---|---|
| [0001 Dark-only warm-charcoal theme](docs/adr/0001-dark-only-warm-charcoal-theme.md) | Superseded by 0003. The ground was called too dark twice; the contrast findings and the warm-charcoal direction still govern the dark palette. |
| [0002 Employee list is a dense table, narrowed by dropping columns](docs/adr/0002-employee-list-as-dense-table.md) | Accepted. Why a table beat the 300px card grid, and the column priority order. |
| [0003 Light and dark, with a toggle](docs/adr/0003-light-and-dark-with-a-toggle.md) | Accepted. The two-selector mixin, the third "system" state, the pre-paint script, and the measured contrast. |

[`CONTEXT.md`](CONTEXT.md) is the domain glossary. It pins the three terms the UI had never drawn
apart: an **Employee** is a record in the directory and never signs in; a **User** signs in to manage
the directory; an **Employee Code** is the stable public identifier, distinct from the internal
record number, which is never shown.

---

## Testing

`npm test` runs Karma with Jasmine in Chrome. One spec file exists, `src/app/auth.guard.spec.ts`,
and it is the Angular CLI scaffold: a single `should be created` assertion. No service, interceptor,
component or template has a spec. `npm run lint` is the only automated check with teeth, and nothing
runs it automatically.

---

## Known limitations

Stated plainly. Several are one-line fixes that have not been made yet.

- **No deployed instance.** Everything runs locally against a local API.
- **A production build still points at localhost.** `environment.ts` is `{}` and both services
  import `environment.development.ts` directly, so `npm run build` bakes in `http://localhost:8181`.
  There is no way to set a different URL without editing source.
- **`isAuthenticated()` only checks that a token exists.** It never decodes the expiry. An expired
  token boots you "signed in" and the first API call's `401` signs you out.
- **Route protection is client-side only.** The API's `SecurityConfiguration` currently leaves
  `/employee/**` on `permitAll()`, so the guard and interceptor protect the UI, not the data. Closing
  that is the first item on the API's MVP roadmap.
- **Register signs you in, then shows the sign-in page.** `AuthService.register` stores the token on
  success; `RegisterComponent` navigates to `/login` regardless.
- **The interceptor skips only the register endpoint.** Its comment says login and register, but
  `isAuthEndpoint` matches `/api/v1/auth/register` alone, so a stale stored token still rides along
  on sign-in requests.
- **The name in the user menu is best-effort.** The API's auth response carries only `access_token`;
  the client's optional `firstName` / `lastName` / `email` response fields never arrive. After
  registering in this browser the submitted names are kept; after a plain sign-in the name is the
  email's local part, capitalised.
- **"Remember me" and "Forgot password?" do nothing.** The checkbox is bound to nothing and the link
  goes to `#!`.
- **The edit form has no validation**, and it posts the code under `name="userCode"`, a field the
  `Employee` model does not have. Harmless, since the API's `employeeCode` column is
  `updatable = false`, but dead.
- **Modals do not trap focus.** They carry `role="dialog"` and `aria-modal="true"` and close on
  Escape and backdrop click, but focus is neither moved into them nor returned. Only the mobile
  drawer traps focus.
- **Everything is client-side over `GET /employee/all`.** No server-side search or pagination, and
  the whole list is refetched after every add, edit and delete.
- **Fonts load from Google Fonts at runtime.** Offline, the fallback stacks show.
- **One spec, scaffolded.** See [Testing](#testing).
- **No CI.** There is no `.github/` directory; nothing runs lint or tests on push.
- **`.claude/launch.json` uses port 4300**, which the API's CORS allowlist rejects.
- **The sidebar navigates to one place.** Employees is the only route behind the guard.
- **Theme preference is per browser**, in `localStorage`, not per account.

---

## Related

- **Backend:** [`Robotbino/EmployeeManager-Application`](https://github.com/Robotbino/EmployeeManager-Application), Java 17 and Spring Boot 3.3.4 with Spring Security and JWT over MySQL, on `:8181`. Its [architecture and MVP roadmap](https://github.com/Robotbino/EmployeeManager-Application/blob/main/docs/architecture-mvp.html) names the open `/employee/**` routes as the first thing to fix.
- **Profile:** [github.com/Robotbino](https://github.com/Robotbino)
