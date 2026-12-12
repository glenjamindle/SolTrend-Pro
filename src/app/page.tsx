import Script from 'next/script'
import { getServerSession } from 'next-auth/next'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'

export default async function SolTrendApp() {
  const session = await getServerSession(authOptions)
  // Middleware only checks that a signature-valid JWT is present - it
  // doesn't (can't, cheaply, from the Edge runtime) verify the user behind
  // that token still exists. auth.ts's session callback now does that
  // real check, so a session for a deleted user comes back with no `user`
  // here even though middleware let the request through. Previously this
  // fell through to a hardcoded demo fallback ({ name: 'Marcus Thompson',
  // role: 'admin' }) further down, which is how a since-deleted demo
  // account could still show up as the logged-in user in the corner of
  // the app - not a real session, just a silent stand-in nobody could
  // tell apart from a real one. Redirecting to login is the honest
  // behavior for "there is no valid user here" in every case, deleted-user
  // included.
  if (!session?.user) {
    redirect('/login')
  }
  const sessionUser = {
    id: session.user.id,
    name: session.user.name || 'User',
    role: session.user.role || 'inspector',
  }

  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: `window.__SESSION_USER__ = ${JSON.stringify(sessionUser)};` }}
      />
      <style dangerouslySetInnerHTML={{ __html: `
        :root {
          --bg: #0c1222;
          --bg-elevated: #111827;
          --bg-card: #1a2332;
          --fg: #f1f5f9;
          --fg-muted: #94a3b8;
          --accent: #f59e0b;
          --accent-hover: #fbbf24;
          --success: #22c55e;
          --danger: #ef4444;
          --warning: #eab308;
          --border: #1e293b;
        }
        * { -webkit-tap-highlight-color: transparent; }
        body { font-family: 'DM Sans', sans-serif; background: var(--bg); color: var(--fg); margin: 0; }
        .font-display { font-family: 'Space Grotesk', sans-serif; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }
        .touch-target { min-height: 44px; min-width: 44px; }
        .btn-action { min-height: 100px; font-size: 1.75rem; font-weight: 700; border-radius: 16px; transition: all 0.1s ease; border: none; cursor: pointer; }
        .btn-action:active { transform: scale(0.95); }
        .pile-display { background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); border: 2px solid #334155; border-radius: 16px; box-shadow: inset 0 2px 4px rgba(0,0,0,0.3); }
        .nav-arrow { width: 56px; height: 56px; border-radius: 12px; display: flex; align-items: center; justify-content: center; transition: all 0.15s ease; cursor: pointer; user-select: none; border: none; }
        .nav-arrow:active { transform: scale(0.9); }
        .nav-arrow-large { width: 64px; height: 64px; }
        .nav-arrow-small { width: 44px; height: 44px; }
        .mode-btn { flex: 1; padding: 10px 12px; border-radius: 10px; font-weight: 600; font-size: 0.8rem; transition: all 0.15s ease; cursor: pointer; border: none; }
        .mode-btn-active { background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%); color: white; box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3); }
        .mode-btn-inactive { background: #1e293b; color: #94a3b8; }
        .badge-pass { background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); color: white; }
        .badge-fail { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; }
        .badge-open { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; }
        .reason-btn { padding: 14px 10px; border-radius: 12px; background: #1e293b; border: 2px solid transparent; transition: all 0.15s ease; text-align: center; cursor: pointer; }
        .reason-btn-selected { background: rgba(245, 158, 11, 0.15); border-color: #f59e0b; box-shadow: 0 0 20px rgba(245, 158, 11, 0.2); }
        .shortfall-critical { background: rgba(239, 68, 68, 0.2); border: 2px solid #ef4444; border-radius: 12px; }
        .shortfall-warning { background: rgba(234, 179, 8, 0.2); border: 2px solid #eab308; border-radius: 12px; }
        .shortfall-minor { background: rgba(249, 115, 22, 0.2); border: 2px solid #f97316; border-radius: 12px; }
        .shortfall-neutral { background: #1e293b; border: 2px solid transparent; border-radius: 12px; }
        .photo-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 12px; }
        .photo-thumb { aspect-ratio: 1; border-radius: 8px; overflow: hidden; position: relative; background: #000; border: 1px solid #334155; }
        .photo-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .photo-delete { position: absolute; top: 4px; right: 4px; width: 24px; height: 24px; background: rgba(0,0,0,0.7); border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; color: white; border: 1px solid rgba(255,255,255,0.2); }
        .capture-btn { border: 2px dashed #334155; background: rgba(30, 41, 59, 0.5); transition: all 0.15s ease; cursor: pointer; border-radius: 12px; }
        .capture-btn:hover { border-color: #f59e0b; background: rgba(245, 158, 11, 0.05); }
        .heat-cell { width: 100%; aspect-ratio: 1; border-radius: 3px; transition: transform 0.15s ease; cursor: pointer; border: 1px solid rgba(0,0,0,0.2); }
        .heat-cell:hover { transform: scale(1.5); z-index: 10; box-shadow: 0 0 8px rgba(255,255,255,0.3); border-color: white; }
        .heat-cell.dimmed { opacity: 0.15; }
        /* Module Map cells - same scale-on-hover/dimmed-search convention
           as .heat-cell above, but only two real states (see
           renderModuleMapTab): a scanned slot (.good) and everything else,
           which is either an unscanned-but-expected placeholder (.unscanned,
           shown only when a row has an expectedCount set) or a leading
           row-offset gap (.module-cell-gap, not interactive, same idea as
           .heat-cell-gap on the Pile Map). */
        .module-cell { border-radius: 3px; transition: transform 0.15s ease; cursor: pointer; border: 1px solid rgba(0,0,0,0.2); flex-shrink: 0; }
        .module-cell:hover { transform: scale(1.6); z-index: 10; box-shadow: 0 0 8px rgba(255,255,255,0.3); border-color: white; }
        .module-cell.dimmed { opacity: 0.15; }
        .module-cell.good { background: #35d399; }
        .module-cell.flagged { background: #ef4444; }
        .module-cell.good.selected, .module-cell.flagged.selected { outline: 2px solid #f6a723; outline-offset: 1px; }
        .module-cell-gap, .module-cell.unscanned { flex-shrink: 0; border-radius: 3px; }
        .module-cell-gap { background: transparent; }
        .module-cell.unscanned { background: #141d2e; border: 1px solid #2d3b52; cursor: default; }
        .module-cell.unscanned:hover { transform: none; box-shadow: none; }
        .row-label { position: sticky; left: 0; background: linear-gradient(90deg, #111827 80%, transparent 100%); z-index: 5; padding-right: 4px; }
        .status-pass { background: #22c55e; }
        .status-fail { background: #ef4444; }
        .status-refusal { background: #f97316; }
        .status-notstarted { background: #1e293b; border-color: #334155; }
        /* A refusal marked Redesign Required is still an open engineering
           item (not closed out like Resolved below) - its own color so it
           isn't lost in the same orange as a plain unresolved refusal. */
        .status-redesign { background: #a855f7; }
        /* A resolved refusal's actual cell color comes from an inline
           style (see remediationColorFor() below), keyed off which
           project-specific remediation method closed it out - this class
           only supplies a fallback for the rare case a resolved refusal
           has no method on file yet (e.g. one resolved before this
           feature existed). */
        .status-resolved { background: #64748b; }
        /* "to { transform: translateY(0); }" looks like a no-op but isn't:
           any transform value other than the keyword none creates a new
           CSS stacking context on that element, and with animation-fill-
           mode forwards that final transform stays applied forever after
           the animation ends - not just during it. Every direct child of
           .stagger-children (every report card, every grid tile anywhere
           it's used) was silently trapped in its own isolated stacking
           context as a result. A calendar dropdown (z-30, position:
           absolute) opened inside one card could only ever paint above
           that one card's own contents - never above a sibling card next
           to or below it, since sibling cards are separate stacking
           contexts and later DOM order wins between them. That's why the
           Reports tab's date pickers showed up behind the next report
           card instead of over it. translateY(0) and no transform at all
           render identically, so dropping to the literal keyword "none"
           removes the trap with no visual change to the animation itself. */
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
        .animate-fade-in { animation: slideUp 0.3s ease forwards; }
        .stagger-children > * { opacity: 0; animation: slideUp 0.4s ease forwards; }
        .stagger-children > *:nth-child(1) { animation-delay: 0.03s; }
        .stagger-children > *:nth-child(2) { animation-delay: 0.06s; }
        .stagger-children > *:nth-child(3) { animation-delay: 0.09s; }
        .stagger-children > *:nth-child(4) { animation-delay: 0.12s; }
        .stagger-children > *:nth-child(5) { animation-delay: 0.15s; }
        .stagger-children > *:nth-child(6) { animation-delay: 0.18s; }
        button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
        .modal-backdrop { background: rgba(0, 0, 0, 0.85); backdrop-filter: blur(8px); }
        .nav-item { transition: all 0.15s ease; border: none; background: none; cursor: pointer; text-align: left; }
        .nav-item:hover { background: rgba(255,255,255,0.05); }
        .nav-item.active { background: rgba(245, 158, 11, 0.1); color: #f59e0b; border-left: 3px solid #f59e0b; }
        .card { background: linear-gradient(135deg, #1a2332 0%, #111827 100%); border: 1px solid #1e293b; }
        .card:hover { border-color: #334155; }
        .activity-item { border-left: 2px solid #334155; position: relative; }
        .activity-item::before { content: ''; position: absolute; left: -5px; top: 0; bottom: 0; width: 8px; height: 8px; background: #334155; border-radius: 50%; top: 50%; transform: translateY(-50%); }
        .activity-item.pass::before { background: #22c55e; }
        .activity-item.fail::before { background: #ef4444; }
        .activity-item.refusal::before { background: #f97316; }
        .activity-item.production::before { background: #3b82f6; }
        .sparkline { display: flex; align-items: flex-end; gap: 2px; height: 40px; overflow: hidden; }
        .sparkline-bar { flex: 1; background: linear-gradient(to top, #f59e0b, #fbbf24); border-radius: 2px; }
        .chart-bar { transition: all 0.2s ease; }
        .chart-bar:hover { filter: brightness(1.2); }
        .donut-chart { position: relative; width: 120px; height: 120px; }
        .donut-ring { fill: none; stroke-width: 12; }
        .donut-segment { fill: none; stroke-width: 12; stroke-linecap: round; }
        .donut-center { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; }
        #app { visibility: hidden; }
        .app-loading-screen { position: fixed; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; background: var(--bg); z-index: 9999; }
        .app-loading-screen img { width: 56px; height: 56px; border-radius: 14px; box-shadow: 0 8px 24px rgba(245, 158, 11, 0.25); animation: appLoadingPulse 1.6s ease-in-out infinite; }
        @keyframes appLoadingPulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.6; transform: scale(0.94); } }
        .app-loading-text { font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 14px; color: var(--fg-muted); letter-spacing: 0.5px; }
        /* touch-action: none belongs on the small grip handle only - it
           used to sit on the whole row, which blocked ordinary scrolling
           anywhere a finger touched a project card (only the gaps between
           cards would scroll). The handle alone is the drag's actual
           touch target, so it's the only part that needs to opt out of
           the browser's default touch-scroll handling. */
        .project-order-row.dragging { position: relative; z-index: 10; box-shadow: 0 12px 24px rgba(0,0,0,0.4); cursor: grabbing; }
        .project-drag-handle { cursor: grab; color: #64748b; padding: 4px; touch-action: none; flex-shrink: 0; }
        .project-drag-handle:hover { color: #94a3b8; }
        /* Submit-pending spinner (Production Entry and anywhere else a
           button needs an in-flight state) - a small rotating ring in the
           button's own text color so it reads correctly on either the
           amber "Submit" button or a plain dark one. */
        .spinner { width: 18px; height: 18px; border-radius: 50%; border: 2.5px solid rgba(0,0,0,0.25); border-top-color: currentColor; animation: spin 0.7s linear infinite; flex-shrink: 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
        /* Gallery lightbox - a horizontal strip holding every photo in the
           gallery's current sort order, dragged/swiped between slides. See
           renderGalleryLightbox()/lbDragStart() etc. in the script below. */
        .lb-backdrop { position: fixed; inset: 0; z-index: 60; background: rgba(0,0,0,0.92); display: flex; flex-direction: column; touch-action: none; }
        .lb-top { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; flex-shrink: 0; }
        .lb-counter { font-size: 12px; color: #94a3b8; font-variant-numeric: tabular-nums; }
        .lb-close { padding: 8px; background: rgba(255,255,255,0.08); border-radius: 9999px; color: white; cursor: pointer; }
        .lb-viewport { position: relative; flex: 1; overflow: hidden; }
        .lb-track { position: absolute; top: 0; left: 0; height: 100%; display: flex; will-change: transform; }
        .lb-slide { flex-shrink: 0; width: 100vw; height: 100%; display: flex; align-items: center; justify-content: center; padding: 0 24px; box-sizing: border-box; }
        .lb-slide img { max-width: 100%; max-height: 72vh; border-radius: 10px; object-fit: contain; pointer-events: none; }
        .lb-nav { position: absolute; top: 50%; transform: translateY(-50%); width: 40px; height: 40px; border-radius: 9999px; background: rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: center; color: white; cursor: pointer; transition: background 0.15s; }
        .lb-nav:hover { background: rgba(255,255,255,0.18); }
        .lb-nav.prev { left: 14px; }
        .lb-nav.next { right: 14px; }
        .lb-nav.disabled { opacity: 0.25; pointer-events: none; }
        .lb-meta { padding: 16px 20px 20px; flex-shrink: 0; }
        @media (max-width: 640px) { .lb-nav { display: none; } }
      ` }} />
      <div id="app-loading" className="app-loading-screen">
        <img src="/logo-mark.png" alt="SolTrend Pro" />
        <div className="app-loading-text">Loading SolTrend Pro...</div>
      </div>
      <div id="app" />
      {/*
        calendarField's dropdown used to render inline, nested deep inside
        whichever card/column it belonged to (position:absolute inside a
        position:relative wrapper). That meant its z-30 was only ever
        winning *within* that card's own stacking context - any sibling
        card elsewhere in the same stagger-children grid (the next column,
        or the next row once the grid wrapped) could still paint over or
        under it unpredictably, and on narrow paired Start/End fields the
        dropdown's min-width ran it straight off the side of its ~164px
        column. Real Safari/WebKit showed both failure modes even after
        the z-index/width were tuned from inside the card - see the
        session notes on the Reports page calendar bug.

        calendarPortal is the fix: a single dedicated element OUTSIDE
        #app entirely (a sibling, never touched by render()'s innerHTML
        swap), so an open calendar is always the very last thing in the
        document and always paints above every card regardless of
        animation/stacking-context quirks on any ancestor. renderCalendar
        Portal() (near toggleCalendar) computes the trigger button's own
        on-screen position with getBoundingClientRect() and positions the
        dropdown there with position:fixed, clamped to stay inside the
        viewport - so it's sized to itself, not to whatever column it was
        triggered from.
      */}
      <div id="calendarPortal" />
      <Script src="https://cdn.tailwindcss.com" strategy="beforeInteractive" />
      <Script src="https://unpkg.com/lucide@latest/dist/umd/lucide.min.js" strategy="afterInteractive" />
      <Script id="soltrend-app" strategy="afterInteractive">
        {`
          // Company + Project Dashboard customizable tiles - the fixed
          // widget-id registry for each dashboard. Declared here, ahead of
          // \`const state = {...}\` below, on purpose: state's own
          // initializer calls loadDashboardLayout() (defined further down,
          // near the dashboard renderers - plain function declarations are
          // hoisted, so that part's fine wherever it lives), which reads
          // this constant - and a const is NOT hoisted the way a function
          // is, so DEFAULT_DASHBOARD_LAYOUT has to already be initialized
          // by the time that call runs, not just declared later in the
          // file. See loadDashboardLayout/normalizeDashboardLayout near
          // renderCompanyDashboard for how it's actually used.
          const DEFAULT_DASHBOARD_LAYOUT = {
            company: { order: ['stats', 'progress', 'periods', 'activeProjects'], hidden: [] },
            project: { order: ['today', 'installProgress', 'refusalRemediation', 'qualityAndActivity'], hidden: [] }
          };

          // STATE MANAGEMENT
          const state = {
            currentView: 'company',
            // The server above now redirects to /login whenever there's no
            // real, currently-valid session, so window.__SESSION_USER__
            // should always be a real user object by the time this script
            // runs. This is just a defensive fallback for that assumption
            // ever being wrong in the future - deliberately NOT a fake
            // identity (the old default silently pretended to be a demo
            // "Marcus Thompson / admin", which is exactly the kind of bug
            // that made a deleted user's stale session look legitimate).
            currentUser: window.__SESSION_USER__ || { id: '', name: 'Unknown User', role: 'inspector' },
            currentProject: null,
            inspectionMode: 'quick',
            sidebarOpen: false,
            isOnline: navigator.onLine,
            analyticsTab: 'production',
            settingsTab: 'company',
            editingItem: null, // For modal editing
            // Defaults use localDateStr(), not .toISOString() - the report
            // filters below all compare against localDateStr(timestamp) for
            // the records themselves, and .toISOString() reads the UTC
            // calendar day. Those agree most of the day but disagree for
            // several hours every evening in any timezone west of UTC (the
            // whole US, for one) - the UTC day rolls over first, so a
            // report left on its default date picked up nothing logged
            // that local day, and looked like inspections/photos "not
            // calculating" when the data was simply filed under tomorrow.
            reportDates: {
              daily: localDateStr(Date.now()),
              weekly: localDateStr(Date.now()),
              monthly: new Date().getFullYear() + '-' + String(new Date().getMonth() + 1).padStart(2, '0'),
              qcStart: localDateStr(Date.now() - 7 * 24 * 60 * 60 * 1000),
              qcEnd: localDateStr(Date.now()),
              refusalStart: localDateStr(Date.now() - 30 * 24 * 60 * 60 * 1000),
              refusalEnd: localDateStr(Date.now())
            },
            // Opt-in "include photos" checkboxes for Weekly/Monthly (QC and
            // Refusal always include their own scoped photos automatically -
            // see generateQCReport/generateRefusalReport - so there's
            // nothing to toggle there).
            // punchStatuses defaults to every status on, so the Punch List
            // Report's first run is already "all items regardless of
            // status" with no setup required.
            // refusalStatuses: which of a refusal's own three states
            // (open/redesign_required/resolved) the Refusal Report
            // includes - same pattern as punchStatuses below.
            // refusalMethodsOff: sparse {methodIndex: true} of which
            // configured remediation methods are EXCLUDED from a
            // resolved refusal's inclusion - inverted (an "off" set)
            // rather than an "on" set so a newly-added method is
            // included by default without this needing to track it.
            reportOptions: { weeklyPhotos: false, monthlyPhotos: false, punchStatuses: { open: true, in_progress: true, resolved: true }, refusalStatuses: { open: true, redesign_required: true, resolved: true }, refusalMethodsOff: {} },
            companyId: null,
            company: null,
            // Set true only when the initial loadSettings() call itself
            // failed (network error, or a non-success response with no
            // usable company payload) - never for a company that simply
            // has zero projects yet, which is a normal, legitimate state.
            // render() shows a dedicated retry screen while this is true
            // instead of attempting the normal views, which all assume a
            // real company/current user context exists.
            loadFailed: false,
            projects: [],
            inspections: [],
            refusals: [],
            production: [],
            crews: [],
            subcontractors: [],
            rackingProfiles: [],
            editingRackingTypes: [],
            // Draft storage for the Racking Profile modal's Name/
            // Manufacturer fields, same reasoning as editingRackingTypes
            // just above: this modal re-renders on things like "+ Add
            // Pile Type" (anything that calls render()), and a NEW
            // profile has no saved row to re-populate a plain DOM input
            // from, so without a draft to render from, Name/Manufacturer
            // silently reset to blank on that re-render.
            editingProfileDraft: { name: '', manufacturer: '' },
            piles: [],
            pileCsvPreview: null,
            editingPile: null,
            // Pile QA/QC bulk import (Settings -> QA/QC Import) - a field
            // master sheet's per-pile drive/refusal readings, mapped into
            // the existing Inspection + Refusal tables (and the Pile layout
            // table, for any pile id the project doesn't already have) in
            // one upload instead of 1000+ individual entries. See
            // parseQaqcCsvText/confirmQaqcImport near the Pile Layout CSV
            // import functions.
            qaqcCsvPreview: null,
            qaqcOverwriteExisting: false,
            qaqcImportResult: null,
            // Admin-only undo for a bad QA/QC import (wrong row mapping,
            // wrong file, etc.) - see checkQaqcRevert/confirmQaqcRevert and
            // /api/pile-qaqc-import/revert. null until a lookback check has
            // been run; then holds the server's preview counts plus the
            // since/until window that produced them, so the actual delete
            // targets exactly what was shown.
            qaqcRevertPreview: null,
            // Manager+ "recalculate refusal target depths" action - see
            // checkTargetDepthRecompute/confirmTargetDepthRecompute and
            // /api/refusals/recompute-target-depth. null until a check has
            // been run; then holds the server's preview counts/sample, or
            // { error } if the check itself failed.
            targetDepthRecomputePreview: null,
            // Photo Gallery tab - standalone photos added directly (not via
            // an inspection/refusal/production entry); see GalleryPhoto in
            // schema.prisma and renderGallery() near the other view
            // renderers. gallerySelected holds photo keys, not ids, since
            // the gallery's unified list mixes photos from four different
            // sources and the bucket key is the one thing all of them share.
            gallery: [],
            galleryUploadPhotos: [],
            galleryUploadDate: null,
            galleryUploadCaption: '',
            galleryUploadModalOpen: false,
            galleryUploadSubmitting: false,
            gallerySelectMode: false,
            gallerySelected: [],
            galleryLightboxPhoto: null,
            users: [],
            recentActivity: [],
            // Was 35/22 - a leftover from an old demo project's layout.
            // That's already out of range for plenty of real projects
            // (anything with fewer than 35 rows), so the very first load,
            // before switchToProject() ever runs, could start the counter
            // past the end of row 1. 1-1 is always in range.
            currentRow: 1, currentPile: 1,
            // Tracks which pile's data is currently loaded into the form
            // (see renderInspection()/loadInspectionIntoForm()) so a
            // render() triggered by, say, typing in a field doesn't
            // re-load and wipe it - only an actual change of pile does.
            inspectionLoadedPileId: null,
            inspectionPhotos: [], lastInspection: null,
            inspectionFailReason: null,
            inspectionDepth: '', inspectionPlumbNS: '', inspectionPlumbEW: '',
            inspectionPileType: '', inspectionHeight: '', inspectionTwist: '', inspectionSpacing: '', inspectionAlignment: '',
            predictiveWeather: null,
            session: { passed: 0, failed: 0 },
            // Same 35/22 legacy default as currentRow/currentPile above -
            // out of range for plenty of real projects before anything has
            // had a chance to click or clamp it. 1-1 is always in range.
            refusalRow: 1, refusalPile: 1,
            // Same purpose as inspectionLoadedPileId above, for the
            // Refusal entry screen (see renderRefusal()/loadRefusalIntoForm()).
            refusalLoadedPileId: null,
            targetDepth: 72, achievedDepth: null, refusalReason: null, refusalNotes: '', refusalPhotos: [],
            openRefusals: 8,
            // Refusal List (see renderRefusalList) - the "X Open" pill on
            // the field logging screen above navigates here. Separate from
            // the one-at-a-time logging screen on purpose (see
            // claude/session-handoff notes): that screen stays a fast
            // field-entry flow, this is where refusals get reviewed and
            // closed out. refusalListFilter picks which status pill is
            // active; refusalListExpanded holds the pileId of the one card
            // (if any) with its inline resolve panel open; the two below
            // hold that panel's in-progress edits until Save/Cancel.
            refusalListFilter: 'open',
            refusalListExpanded: null,
            refusalResolveStatus: null,
            refusalResolveNotes: '',
            refusalResolveMethod: '',
            remediationBackfillPreview: null,
            // Which method's swatch picker is open in Settings -> Pile
            // Layout (a method label, or null when none is open).
            remediationColorPickerFor: null,
            // date/piles/tables/modules were previously read straight off
            // the uncontrolled DOM inputs instead of being tracked here -
            // harmless on its own, but render() replaces the whole #app DOM
            // on nearly any state change (e.g. adding a photo), which wiped
            // those uncontrolled inputs back to their defaults. Now every
            // field lives in state and the inputs just mirror it, so a
            // re-render can't lose what was typed.
            productionEntry: { date: null, crew: null, subcontractor: null, piles: '', tables: '', modules: '', notes: '', photos: [] },
            productionSubmitting: false,
            // Shared by every calendarField() instance app-wide - only one
            // calendar dropdown can be open at a time, identified by the
            // state path (string) of the field it's editing. See the
            // CALENDAR_CONFIG/calendarField block near renderProduction.
            calendarOpenField: null, calendarCursor: null,
            isListening: false,
            // methodFilter: sparse {methodIndex: true} of which
            // configured remediation methods are toggled on in the
            // Pile Map's filter row; redesignFilter is the separate
            // Redesign Required toggle alongside them. Empty/all-false
            // means no filter - show everything, same as today.
            heatmap: { zoom: 1, totalRows: 50, pilesPerRow: 30, search: '', methodFilter: {}, redesignFilter: false },
            notifications: [], unreadCount: 0, notifPanelOpen: false,
            delays: [],
            delayDate: localDateStr(Date.now()), delayReason: null, delayHours: '', delayDescription: '',
            // DAILY LOG - supervisor's narrative record of a day on site:
            // crew, weather, visitors, free-text notes, photos. See
            // renderDailyLog() and saveDailyLog(). dailyLogCrew is an array
            // of {trade, count} rows, not a single headcount.
            dailyLogs: [],
            dailyLogDate: localDateStr(Date.now()),
            dailyLogCrew: [],
            dailyLogWeather: '', dailyLogVisitors: '', dailyLogNarrative: '',
            dailyLogPhotos: [], dailyLogSubmitting: false,
            punchItems: [], punchFilter: 'open', punchFormOpen: false,
            punchDescription: '', punchLocation: '', punchPriority: 'medium', punchAssignedTo: '', punchDueDate: '', punchNotes: '', punchPhotos: [], punchSubmitting: false,
            punchResolvingId: null, punchResolvePhotos: [], punchResolveSubmitting: false,
            // MODULE SCAN - see claude/module-barcode-scanning-design.md.
            // Two separate nav items share this state: "Module Scan"
            // (Field Logging - the capture screen, renderModuleScan) and
            // "Module Map" (Site Reference - the desk-review side,
            // renderModuleMap). moduleTab only switches between Module
            // Map's three sub-tabs (map/reconcile/inventory); Scan has no
            // tab of its own since it's reached as its own nav item.
            moduleRows: [], moduleSpares: [], moduleBroken: [], moduleFlagHistory: [],
            moduleTab: 'map',
            // 'module' | 'spare' | 'broken' - which inventory a scanned
            // barcode is filed into while Scan Mode is open.
            moduleScanKind: 'module',
            // The ModuleRow currently being scanned into - set by tapping
            // it from the pre-built row list in Scan Mode (renderModuleScanTab's
            // row picker) and cleared only when the person explicitly ends
            // the row. Rows are never created from Scan Mode itself (that
            // used to happen via a ROWTAG-{rowId} scan, dropped per Glen's
            // call - same lesson as Pile Layout's "never auto-create from
            // field logging," see claude/module-barcode-scanning-design.md)
            // - they only ever come from Settings -> Module Rows. Position
            // is never tracked separately in state: it's always derived
            // from this row's own slots.length, both for the optimistic
            // append below and for display, so there's exactly one source
            // of truth for "what position is next."
            moduleCurrentRowId: null,
            moduleScanInput: '',
            // Search box filtering the row-picker list in Scan Mode when
            // no row is currently selected (state.moduleRows can run into
            // the hundreds on a big site).
            moduleScanRowSearch: '',
            // Brief flash feedback after each scan - { ok: boolean, text }.
            // Cleared by the next scan, not on a timer, so it never
            // disappears mid-read on a slow connection.
            moduleLastScan: null,
            // Pending Skip/Move decision from a 409 conflict response -
            // { barcode, conflict, rowId } - null when no conflict is open.
            // While this is set, further scans are ignored (see
            // submitModuleScan) until the person picks Skip or Move.
            moduleConflict: null,
            moduleScanSubmitting: false,
            moduleBrokenReason: 'Damaged in Field',
            moduleMapSearch: '', moduleMapZoom: 1,
            // Clicked Module Map cell - { rowId, position, slot } - or null.
            moduleDetailCell: null,
            // Flagging/replacing a module straight from its Module Map
            // cell (see MODULE_FLAG_REASONS, showModuleCellDetail's detail
            // panel). moduleFlaggingCell/moduleReplacingCell are which of
            // the two inline forms is open for the current moduleDetailCell;
            // moduleFlagReasonDraft is the reason picker's current choice.
            // moduleConflict (above) is reused for a 'replace' kind too.
            moduleFlaggingCell: false,
            moduleFlagReasonDraft: '',
            moduleReplacingCell: false,
            moduleReplaceSubmitting: false,
            // id of the ModuleRow whose offset/expectedCount edit form is
            // open (manager+ only, mirrors Pile Layout's edit gate), or null.
            moduleRowSettingsId: null,
            moduleRowOffsetDraft: '', moduleRowExpectedDraft: '',
            // Settings -> Module Rows: pre-building the project's expected
            // rows ahead of time (manual paste/type for now - see design
            // doc) so Scan Mode never has to create one on the fly.
            moduleRowBulkInput: '', moduleRowBulkSubmitting: false,
            moduleRowBulkResult: null,
            // Settings -> Module Rows: bulk CSV import for a crew that
            // keeps scanning into their own spreadsheet instead of this
            // app's Scan Mode.
            moduleScanCsvPreview: null, moduleScanCsvSubmitting: false,
            moduleScanCsvResult: null, moduleScanCsvParsing: false,
            pendingSyncCount: 0,
            // SAFETY
            toolboxTalks: [], safetyObservations: [], safetyIncidents: [],
            safetyTab: 'talks',
            talkTopic: '', talkConductedBy: '', talkCrewName: '', talkAttendeeCount: '', talkNotes: '',
            obsType: 'positive', obsCategory: null, obsLocation: '', obsDescription: '', obsPhotos: [],
            incidentSeverity: null, incidentDescription: '', incidentCorrectiveAction: '', incidentPhotos: [],
            // SCHEDULE
            milestones: [], milestoneFormOpen: false, editingMilestoneId: null,
            milestonePhase: '', milestonePlannedStart: '', milestonePlannedEnd: '', milestoneActualStart: '', milestoneActualEnd: '', milestoneStatus: 'not_started', milestonePercent: '',
            // DOCUMENTS & COI
            documents: [], cois: [], documentsTab: 'library',
            docFormOpen: false, docTitle: '', docCategory: 'site_plans', docPendingFile: null, docPendingFiles: [], docBulkProgress: null, docSubmitting: false,
            coiFormOpen: false, coiSubcontractorId: '', coiCoverageType: 'general_liability', coiExpiresAt: '', coiPendingFile: null, coiSubmitting: false,
            // MATERIALS
            materials: [], deliveries: [],
            materialFormOpen: false, materialName: '', materialOrderedQty: '', materialUnit: 'units', materialExpectedDate: '', materialSupplier: '',
            deliveryFormOpen: false, deliveryMaterialId: '', deliveryQty: '', deliverySupplier: '', deliveryReceivedBy: '', deliveryNotes: '',
            // RFIS & SUBMITTALS
            rfis: [], submittals: [], rfiSubmittalsTab: 'rfis',
            rfiSubject: '', rfiCategory: 'other', rfiSubmittedTo: '', rfiQuestion: '', rfiBlocking: false, rfiPhotos: [],
            rfiAnswerDraft: {}, rfiFilter: 'all', subFilter: 'all',
            // Company Dashboard's Active Projects table - filter chip,
            // active sort column/direction, and which project rows are
            // currently expanded (keyed by project id so it survives a
            // re-sort/re-filter instead of collapsing every row).
            companyTableFilter: 'all', companyTableSortCol: 'name', companyTableSortDir: 1, companyTableExpanded: {},
            // Company + Project Dashboard customizable tiles - which
            // widgets are shown, and in what order, per dashboard. Loaded
            // from localStorage (loadDashboardLayout, defined near the
            // dashboard renderers below) so a person's arrangement
            // survives a refresh; nothing here syncs to the server, so
            // it's local to whatever browser they set it up in.
            // dashboardCustomizing is just which dashboard currently has
            // its drag-handles/hide-buttons showing - never persisted,
            // always starts closed.
            dashboardLayout: loadDashboardLayout(),
            dashboardCustomizing: { company: false, project: false },
            subSpecSection: '', subType: 'product_data', subMaterialId: '', subDueDate: '', subPendingFile: null
          };

          // OFFLINE SUPPORT
          // Everything below makes the current project usable with no
          // signal: cached reads, a local write queue for creates/updates,
          // and a service worker so the app itself (not just its data) can
          // boot from cache. It's all built on top of window.fetch, which
          // every API call in this file already goes through - so nothing
          // elsewhere needs to change to benefit from it.
          //
          // Scope, deliberately: only the currently-open project's data is
          // cached (switching projects needs a live connection), and only
          // creates/updates (POST/PUT) are queued - deletes still require a
          // connection, since replaying a queued delete against data that
          // may have changed on the server in the meantime is a much easier
          // way to lose someone else's work than a queued create/update is.
          const originalFetch = window.fetch.bind(window);
          let offlineDbPromise = null;
          function openOfflineDB() {
            if (offlineDbPromise) return offlineDbPromise;
            offlineDbPromise = new Promise(function(resolve, reject) {
              if (!('indexedDB' in window)) { reject(new Error('IndexedDB unavailable')); return; }
              const req = indexedDB.open('soltrend-offline', 1);
              req.onupgradeneeded = function() {
                const db = req.result;
                if (!db.objectStoreNames.contains('pendingWrites')) db.createObjectStore('pendingWrites', { keyPath: 'id', autoIncrement: true });
                if (!db.objectStoreNames.contains('getCache')) db.createObjectStore('getCache', { keyPath: 'url' });
              };
              req.onsuccess = function() { resolve(req.result); };
              req.onerror = function() { reject(req.error); };
            });
            return offlineDbPromise;
          }
          function idbRequest(storeName, mode, fn) {
            return openOfflineDB().then(function(db) {
              return new Promise(function(resolve, reject) {
                const tx = db.transaction(storeName, mode);
                const store = tx.objectStore(storeName);
                const result = fn(store);
                tx.oncomplete = function() { resolve(result && result.result !== undefined ? result.result : result); };
                tx.onerror = function() { reject(tx.error); };
              });
            });
          }
          function idbPut(storeName, value) { return idbRequest(storeName, 'readwrite', function(store) { return store.put(value); }).catch(function() {}); }
          function idbGet(storeName, key) { return idbRequest(storeName, 'readonly', function(store) { return store.get(key); }).catch(function() { return undefined; }); }
          function idbGetAll(storeName) { return idbRequest(storeName, 'readonly', function(store) { return store.getAll(); }).catch(function() { return []; }); }
          function idbDelete(storeName, key) { return idbRequest(storeName, 'readwrite', function(store) { return store.delete(key); }).catch(function() {}); }

          async function updatePendingSyncBadge() {
            const items = await idbGetAll('pendingWrites');
            const count = (items || []).length;
            if (count !== state.pendingSyncCount) { state.pendingSyncCount = count; render(); }
          }

          function buildPendingUploadResponse(options) {
            let payload = {};
            try { payload = JSON.parse(options.body); } catch (e) {}
            // No real upload happened - the photo's own data URL stands in
            // as its "url" for now (which is also a valid <img src>, so
            // thumbnails still render normally), tagged so the queued
            // record that references it knows to redo this for real once
            // back online.
            return new Response(JSON.stringify({
              url: payload.dataUrl, key: null, pendingUpload: true,
              uploadContext: payload.context, uploadPileId: payload.pileId
            }), { status: 200, headers: { 'Content-Type': 'application/json' } });
          }

          function buildPendingDocUploadResponse(options) {
            let payload = {};
            try { payload = JSON.parse(options.body); } catch (e) {}
            // Same idea as buildPendingUploadResponse, for a single attached
            // file (Documents, COI certificates, Submittals) instead of a
            // photo array - the data URL stands in as the file's url until
            // flushPendingWrites redoes the upload for real.
            return new Response(JSON.stringify({
              url: payload.dataUrl, key: null, pendingUpload: true, uploadContext: payload.context
            }), { status: 200, headers: { 'Content-Type': 'application/json' } });
          }

          async function queueWrite(url, options) {
            await idbPut('pendingWrites', { url: url, method: options.method || 'POST', headers: options.headers || { 'Content-Type': 'application/json' }, body: options.body || null, timestamp: Date.now() });
            updatePendingSyncBadge();
          }

          // Every fetch() call in this file goes through here. GET requests
          // to /api/ are cached on success and served from that cache if the
          // network fails; POST/PUT are queued on failure (photo uploads get
          // a local placeholder instead - see buildPendingUploadResponse).
          window.fetch = async function(url, options) {
            options = options || {};
            const method = (options.method || 'GET').toUpperCase();
            const isApi = typeof url === 'string' && url.indexOf('/api/') === 0;
            if (!isApi) return originalFetch(url, options);

            if (method === 'GET') {
              try {
                const res = await originalFetch(url, options);
                if (res && res.ok) {
                  res.clone().text().then(function(text) { idbPut('getCache', { url: url, body: text, timestamp: Date.now() }); }).catch(function() {});
                }
                return res;
              } catch (err) {
                const cached = await idbGet('getCache', url);
                if (cached) return new Response(cached.body, { status: 200, headers: { 'Content-Type': 'application/json' } });
                throw err;
              }
            }

            if (method === 'POST' || method === 'PUT') {
              try {
                return await originalFetch(url, options);
              } catch (err) {
                if (url === '/api/upload') return buildPendingUploadResponse(options);
                if (url === '/api/upload-document') return buildPendingDocUploadResponse(options);
                await queueWrite(url, options);
                return new Response(JSON.stringify({ queued: true }), { status: 202, headers: { 'Content-Type': 'application/json' } });
              }
            }

            // DELETE and anything else: unchanged behavior, no offline queueing.
            return originalFetch(url, options);
          };

          async function flushPendingWrites() {
            const items = (await idbGetAll('pendingWrites')).sort(function(a, b) { return a.timestamp - b.timestamp; });
            let syncedCount = 0;
            for (const item of items) {
              try {
                let body = item.body;
                if (typeof body === 'string' && (body.indexOf('"pendingUpload":true') !== -1 || body.indexOf('"filePendingUpload":true') !== -1)) {
                  const parsed = JSON.parse(body);
                  if (Array.isArray(parsed.photos)) {
                    for (const photo of parsed.photos) {
                      if (!photo.pendingUpload) continue;
                      const upRes = await originalFetch('/api/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dataUrl: photo.url, context: photo.uploadContext, pileId: photo.uploadPileId }) });
                      const upData = await upRes.json();
                      if (upData.url) { photo.url = upData.url; photo.key = upData.key; }
                      delete photo.pendingUpload; delete photo.uploadContext; delete photo.uploadPileId;
                    }
                  }
                  if (parsed.filePendingUpload && parsed.fileUrl) {
                    const upRes = await originalFetch('/api/upload-document', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dataUrl: parsed.fileUrl, context: parsed.fileUploadContext || 'document' }) });
                    const upData = await upRes.json();
                    if (upData.url) { parsed.fileUrl = upData.url; parsed.fileKey = upData.key; }
                    delete parsed.filePendingUpload; delete parsed.fileUploadContext;
                  }
                  body = JSON.stringify(parsed);
                }
                const res = await originalFetch(item.url, { method: item.method, headers: item.headers, body: body });
                if (!res.ok) throw new Error('Sync failed with status ' + res.status);
                await idbDelete('pendingWrites', item.id);
                syncedCount++;
              } catch (err) {
                console.error('Offline sync error, will retry later:', err);
                break; // Stop here so the remaining queue stays in order for the next attempt.
              }
            }
            await updatePendingSyncBadge();
            if (syncedCount > 0 && state.currentProject) loadProjectData();
            return syncedCount;
          }

          function renderOfflineBanner() {
            if (state.isOnline && state.pendingSyncCount === 0) return '';
            if (!state.isOnline) {
              return '<div class="mb-4 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-medium" style="background: rgba(234, 179, 8, 0.12); border: 1px solid rgba(234, 179, 8, 0.35); color: #eab308;">' + icon('wifi-off', 'w-4 h-4 flex-shrink-0') + '<span>You\\'re offline. Changes save on this device and sync automatically once you\\'re back online' + (state.pendingSyncCount > 0 ? ' (' + state.pendingSyncCount + ' pending)' : '') + '.</span></div>';
            }
            return '<div class="mb-4 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-medium" style="background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.35); color: #f59e0b;">' + icon('refresh-cw', 'w-4 h-4 flex-shrink-0') + '<span>Syncing ' + state.pendingSyncCount + ' offline change' + (state.pendingSyncCount === 1 ? '' : 's') + '...</span></div>';
          }

          if ('serviceWorker' in navigator) {
            window.addEventListener('load', function() {
              navigator.serviceWorker.register('/sw.js').catch(function(e) { console.error('Service worker registration failed:', e); });
            });
          }
          window.addEventListener('online', function() { state.isOnline = true; render(); flushPendingWrites(); });
          window.addEventListener('offline', function() { state.isOnline = false; render(); });

          // UTILITY FUNCTIONS
          // Every "calendar day" field in this app (due dates, delay/
          // production/daily-log dates, milestone planned/actual dates, COI
          // expiry, a project's planned finish date...) is a Prisma
          // DateTime stored at UTC midnight of that day - there's no real
          // time-of-day, it's just how a date-only value has to be
          // represented. new Date('2027-06-15') parses AS that UTC
          // midnight, and reading it back via toLocaleDateString() (or any
          // comparison against Date.now()) in a timezone behind UTC - all
          // of the US included - rolls the calendar day back by one: a
          // daily log saved for "2027-06-15" displayed as "Jun 14", and
          // anything due today read as already overdue from the previous
          // evening on. Pulling the Y/M/D straight out of the string (bare
          // "2026-11-08" or the full "2026-11-08T00:00:00.000Z" Prisma
          // round-trips) and building a LOCAL-midnight Date from those same
          // numbers sidesteps it entirely, since there's never a real UTC
          // offset to lose. Anything that isn't shaped like a date-only
          // value falls back to a normal parse unchanged.
          function parseLocalDate(dateStr) {
            const m = /^(\\d{4})-(\\d{2})-(\\d{2})/.exec(String(dateStr));
            return m ? new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10)) : new Date(dateStr);
          }
          function formatDate(dateStr) { const date = parseLocalDate(dateStr); return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
          function formatNumber(num) { return num?.toLocaleString() || '0'; }
          // Raw user text (notes fields, mainly) going into innerHTML needs
          // two things it wasn't getting at a few call sites: HTML-escaping
          // (so a stray "<" or "&" in someone's note doesn't get parsed as
          // markup instead of displayed as text) and its line breaks
          // preserved (a <textarea>'s saved value keeps the line breaks
          // the user typed, but a plain <p>/<span> collapses them per
          // normal HTML whitespace rules). This only handles the escaping -
          // pair it with a "whitespace-pre-wrap" class on the element that
          // displays the result (same fix the printed reports already use
          // via their own "white-space: pre-wrap" CSS) so those line breaks
          // actually survive, instead of converting them to br tags.
          function escapeHtml(str) {
            return String(str == null ? '' : str)
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&#39;');
          }
          function getPileId(row, pile) { return row + '-' + pile; }
          function parsePileId(id) { const parts = String(id).split('-'); return { row: parseInt(parts[0]) || 1, pile: parseInt(parts[1]) || 1 }; }
          // A custom layout's real identity for a pile is its pileId string
          // (e.g. "128-9", the field's own row-pile numbering from the CSV
          // import) - that has nothing to do with where it's stored in the
          // row/position GRID (state.piles' row/position fields), which is
          // purely a visual layout used to draw the Pile Map and bound
          // Inspection/Refusal nav (that same pile might sit at grid row 1,
          // position 37). getPileId/parsePileId above synthesize or parse a
          // "row-pile" STRING and are only ever correct for a grid-mode
          // project, which has no separate real identifier at all.
          // Inspection/Refusal use real grid row/position
          // (state.currentRow/currentPile, state.refusalRow/refusalPile) as
          // their nav coordinates, same as the Pile Map - so resolving
          // "what pile is at these coordinates" has to look it up in
          // state.piles and use ITS pileId, never synthesize one. Falls
          // back to the synthesized form for grid-mode projects (no Pile
          // records exist there at all) or before piles have loaded, which
          // keeps that case working exactly as before.
          function resolvePileAt(row, position) {
            if (state.currentProject?.pileLayoutMode === 'custom' && state.piles && state.piles.length > 0) {
              const found = state.piles.find(function(p) { return p.row === row && p.position === position; });
              if (found) return found;
            }
            return { pileId: getPileId(row, position), row: row, position: position, skip: false };
          }
          // Nudges a grid row/position off a gap/obstacle placeholder onto
          // the nearest REAL pile, searching the given direction (+1/-1)
          // first and the opposite direction if the row runs out that way
          // - e.g. backing into a run of gaps at the start of a row snaps
          // forward to the first real pile instead of walking off the
          // front. A no-op for grid-mode projects (nothing is ever a gap
          // there) or the rare row that's entirely gaps.
          function snapOffGap(row, position, dir) {
            if (state.currentProject?.pileLayoutMode !== 'custom' || !state.piles || state.piles.length === 0) return position;
            const max = getRowPileCount(row);
            if (max <= 0) return position;
            let p = position;
            while (p >= 1 && p <= max && resolvePileAt(row, p).skip) p += dir;
            if (p >= 1 && p <= max) return p;
            p = position;
            while (p >= 1 && p <= max && resolvePileAt(row, p).skip) p -= dir;
            return (p >= 1 && p <= max) ? p : position;
          }
          // Real per-row pile count for Inspection/Refusal's prev/next
          // navigation. A project with a custom (irregular) pile layout -
          // imported from CSV or built up manually, see syncProjectPileMode -
          // can have rows that are shorter than the generic
          // totalRows x pilesPerRow rectangle (e.g. row 1 only has 9 real
          // piles). The nav buttons used to always cap at
          // state.heatmap.pilesPerRow regardless, so on a custom layout they
          // happily stepped past the end of a short row into pile IDs that
          // don't exist. Falls back to the rectangle's pilesPerRow for
          // 'grid'-mode projects (or before any piles have loaded), which
          // keeps that case working exactly as before.
          function getRowPileCount(row) {
            if (state.currentProject?.pileLayoutMode === 'custom' && state.piles && state.piles.length > 0) {
              const rowPiles = state.piles.filter(function(p) { return p.row === row; });
              if (rowPiles.length > 0) {
                return rowPiles.reduce(function(m, p) { return Math.max(m, p.position || 0); }, 0);
              }
            }
            return state.heatmap.pilesPerRow;
          }

          // DATE HELPERS FOR REPORTS
          // localDateStr() renders an epoch-ms timestamp as a YYYY-MM-DD string
          // in the browser's local timezone - calendarField() (the app's date
          // picker, see CALENDAR_CONFIG near renderProduction) also stores
          // plain YYYY-MM-DD strings, so comparing these directly as strings
          // sidesteps the timezone bug you'd otherwise
          // get from doing new Date('2026-09-22') (parsed as UTC midnight) vs
          // new Date(timestamp).toDateString() (rendered in local time) - those
          // two disagree by a day for any timezone west of UTC, e.g. Phoenix.
          function pad2(n) { return String(n).padStart(2, '0'); }
          function localDateStr(ms) { const d = new Date(ms); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
          // Inspector/Manager/Admin existed only as a label on the user form -
          // nothing in the app actually checked it, so any signed-in user
          // could delete a project or edit company settings. The server
          // (see /api/settings) is what actually enforces this now; these
          // just keep the UI from offering actions that would get a 403.
          function currentRole() { return state.currentUser?.role || 'inspector'; }
          function hasRole(min) {
            const rank = { inspector: 1, manager: 2, admin: 3 };
            return (rank[currentRole()] || 0) >= rank[min];
          }
          function timeAgo(ms) {
            const diffMin = Math.max(0, Math.round((Date.now() - ms) / 60000));
            if (diffMin < 1) return 'just now';
            if (diffMin < 60) return diffMin + 'm ago';
            const diffHr = Math.round(diffMin / 60);
            if (diffHr < 24) return diffHr + 'h ago';
            const diffDay = Math.round(diffHr / 24);
            return diffDay + 'd ago';
          }

          // Recent Activity used to be a separate array only ever populated
          // by the demo-data seeder, so on a real project (no demo fallback)
          // it just stayed empty forever - nothing that actually happened
          // (a real inspection, refusal, or production entry) ever appeared
          // here. This derives the feed straight from the same real data
          // already loaded for the dashboard/analytics widgets instead.
          function computeRecentActivity() {
            const items = [];
            state.inspections.forEach(function(i) {
              items.push({
                type: i.status === 'pass' ? 'pass' : 'fail',
                message: (i.status === 'pass' ? 'Passed pile ' : 'Failed pile ') + i.pileId,
                user: i.user,
                timestamp: i.timestamp
              });
            });
            state.refusals.forEach(function(r) {
              items.push({
                type: 'refusal',
                message: 'Logged refusal at ' + r.pileId,
                user: r.user,
                timestamp: r.timestamp
              });
            });
            state.production.forEach(function(p) {
              items.push({
                type: 'production',
                message: p.piles + ' pile' + (p.piles === 1 ? '' : 's') + ' installed' + (p.crew ? ' — ' + p.crew : ''),
                user: p.user || p.crew || 'Field crew',
                timestamp: parseLocalDate(p.date).getTime()
              });
            });
            items.sort(function(a, b) { return b.timestamp - a.timestamp; });
            return items.slice(0, 5).map(function(a) {
              return { type: a.type, message: a.message, user: a.user, time: timeAgo(a.timestamp) };
            });
          }
          function daysInMonth(y, m) { return new Date(y, m, 0).getDate(); }
          function addDaysStr(dateStr, days) { const parts = dateStr.split('-').map(Number); const dt = new Date(parts[0], parts[1] - 1, parts[2]); dt.setDate(dt.getDate() + days); return dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate()); }
          // Real schedule estimate, not a fixed guess - avgRate is piles/day
          // since the project's actual startDate, extrapolated forward from
          // the real installedPiles count. Returns null when there's not yet
          // enough data (no installs logged, or no startDate) to say anything
          // meaningful, so callers can show an honest "not available" instead
          // of a fake number.
          // Shared with the AI Predictions tab, which needs the raw rate
          // (not just a day count) to show "X piles/day" and compare it
          // against the project's target.
          function avgInstallRate(project) {
            if (!project || !project.installedPiles || !project.startDate) return null;
            const daysElapsed = Math.max(1, Math.ceil((Date.now() - parseLocalDate(project.startDate).getTime()) / 86400000));
            const rate = project.installedPiles / daysElapsed;
            return (isFinite(rate) && rate > 0) ? rate : null;
          }
          function estimateDaysRemaining(project) {
            if (!project || !project.totalPiles) return null;
            const remaining = project.totalPiles - (project.installedPiles || 0);
            if (remaining <= 0) return 0;
            const avgRate = avgInstallRate(project);
            if (!avgRate) return null;
            return Math.ceil(remaining / avgRate);
          }
          function daysElapsedSince(dateStr) {
            if (!dateStr) return null;
            return Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000));
          }
          // "On Track"/"Behind" badge for the Weekly and Monthly reports -
          // was just whether this period's production beat the previous
          // period's, which answers a different question than "are we on
          // schedule" (a slower week on an otherwise-ahead project still
          // said "Behind", and vice versa). Now reads the real Schedule tab
          // (state.milestones) - the on_track/at_risk/delayed/complete
          // status a PM actually sets per phase - and rolls it up: any
          // milestone marked delayed makes the whole project "Behind", any
          // at_risk (with nothing delayed) makes it "At Risk", otherwise
          // "On Track". A project with no milestones logged yet has no real
          // schedule to read, so it says that instead of guessing.
          // Takes an explicit milestones array now (defaulting to the
          // current project's, as before) so the Company Dashboard can call
          // this per-project using project.milestones - the settings
          // payload now includes each project's milestones precisely so
          // every site's rollup can be computed without switching into it.
          function projectScheduleStatus(milestones) {
            milestones = milestones || state.milestones || [];
            if (milestones.length === 0) return { label: 'No Schedule Set', bg: '#475569', fg: '#f1f5f9' };
            if (milestones.some(function(m) { return m.status === 'delayed'; })) return { label: 'Behind', bg: '#ef4444', fg: '#ffffff' };
            if (milestones.some(function(m) { return m.status === 'at_risk'; })) return { label: 'At Risk', bg: '#f59e0b', fg: '#1e293b' };
            return { label: 'On Track', bg: '#22c55e', fg: '#ffffff' };
          }
          // The phase a site is actually working through right now: the
          // first not-yet-complete phase in sortOrder, or the last phase if
          // everything's marked complete. Null when no schedule is set.
          function currentMilestonePhase(milestones) {
            if (!milestones || milestones.length === 0) return null;
            const sorted = milestones.slice().sort(function(a, b) { return (a.sortOrder || 0) - (b.sortOrder || 0); });
            const active = sorted.find(function(m) { return m.status !== 'complete'; });
            return active || sorted[sorted.length - 1];
          }
          // Short "X days left" / "X days overdue" string for a project's
          // planned finish, falling back to an estimate from current
          // install pace (estimateDaysRemaining) when no plannedEndDate has
          // been set, so a card still shows *something* schedule-related
          // rather than going blank.
          // days (added for the Active Projects table's Finish column
          // sort) is signed the same way in both branches - negative means
          // overdue, so sorting ascending always means "most urgent first"
          // whether a project is on a hard date or just an estimate.
          function scheduleTiming(project) {
            if (project.plannedEndDate) {
              const days = Math.ceil((parseLocalDate(project.plannedEndDate).getTime() - Date.now()) / 86400000);
              if (days < 0) return { text: Math.abs(days) + ' days overdue', hex: '#ef4444', days: days };
              if (days === 0) return { text: 'Due today', hex: '#eab308', days: days };
              return { text: days + ' days left', hex: days <= 14 ? '#eab308' : '#94a3b8', days: days };
            }
            const est = estimateDaysRemaining(project);
            if (est !== null) return { text: '~' + est + ' days left (est.)', hex: '#94a3b8', days: est };
            return null;
          }
          // Day of Week Analysis (Analytics > Production) - was two fully
          // hardcoded arrays (85/92/88/95/82/45/30% and similar) regardless
          // of any real data. Both now computed from real records; a
          // weekday with nothing logged yet shows null rather than a fake
          // value. getDay(): 0=Sun..6=Sat.
          const DOW_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          const DOW_DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon..Sun
          function dayOfWeekPassRates() {
            const buckets = [0, 1, 2, 3, 4, 5, 6].map(function() { return { pass: 0, fail: 0 }; });
            state.inspections.forEach(function(i) {
              if (i.status !== 'pass' && i.status !== 'fail') return;
              const dow = new Date(i.timestamp).getDay();
              buckets[dow][i.status]++;
            });
            return buckets.map(function(b) { const total = b.pass + b.fail; return total > 0 ? Math.round((b.pass / total) * 100) : null; });
          }
          function dayOfWeekAvgProduction() {
            const buckets = [0, 1, 2, 3, 4, 5, 6].map(function() { return { sum: 0, count: 0 }; });
            state.production.forEach(function(p) {
              const parts = p.date.split('-').map(Number);
              const dow = new Date(parts[0], parts[1] - 1, parts[2]).getDay();
              buckets[dow].sum += p.piles;
              buckets[dow].count++;
            });
            return buckets.map(function(b) { return b.count > 0 ? Math.round(b.sum / b.count) : null; });
          }
          // Field Ops "Daily Inspections This Week" - was a hardcoded
          // [45,52,38,55,48,62,41]. Real counts for the current calendar
          // week (Mon-Sun), so days later in the week that haven't happened
          // yet just show 0 rather than a fake number.
          function inspectionsThisWeek() {
            const now = new Date();
            const dow = now.getDay();
            const mondayOffset = dow === 0 ? -6 : 1 - dow;
            const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + mondayOffset);
            const counts = [0, 0, 0, 0, 0, 0, 0]; // Mon..Sun
            state.inspections.forEach(function(i) {
              const d = new Date(i.timestamp);
              const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
              const diffDays = Math.round((dayStart.getTime() - monday.getTime()) / 86400000);
              if (diffDays >= 0 && diffDays < 7) counts[diffDays]++;
            });
            return counts;
          }
          // Fixed, validated palette a resolved refusal's color is picked
          // from, keyed off its remediation method. Used to be an 8-color
          // hash-based assignment (REMEDIATION_COLOR_PALETTE, keyed off a
          // hash of the method string) - Glen reported the hashed colors
          // were too close together ("all the blues look the same, purples
          // and greens too"), which checks out: a hash doesn't know hue
          // from hue, and several of those 8 were near-duplicates of each
          // other and of the fixed redesign-required purple below.
          //
          // Replaced with exactly 3 swatches, hand-picked with the dataviz
          // skill's validator (scripts/validate_palette.js, OKLab Delta E,
          // --pairs all - every swatch can be a neighbor of every other on
          // a dense pile grid, not just adjacent ones) so they clear BOTH
          // the CVD-safety gate and the full-color-vision gate against
          // each other AND against this map's fixed status colors (pass
          // green #22c55e, fail red #ef4444, open-refusal orange #f97316,
          // redesign purple #a855f7):
          //   #0c65af  medium blue     (worst-pair Delta E vs the above: ~20, CVD ~12)
          //   #7e4f04  bronze/amber    (worst-pair Delta E vs the above: ~23, CVD ~8)
          //   #a9177e  magenta         (worst-pair Delta E vs the above: ~19, CVD ~17)
          // All three also clear 3:1 contrast against a white surface with
          // white label text (6-7:1), so a label can sit directly on the
          // fill. This is a hard cap at 3: the skill's reference palette
          // shows no set of hues clears the all-pairs floor past 3 slots
          // without re-stepping, and re-stepping would mean moving off
          // validated values. A 4th+ configured method has no validated
          // swatch to fall back to, so it reads as neutral gray on the map
          // (still gets its own legend row and label) rather than
          // guessing an unvalidated hue - fold a 4th+ method into the
          // legend's text label, don't add another color.
          //
          // Assignment is in FIXED ORDER by the method's position in the
          // project's remediationMethods list (never a hash, never
          // cycled, per the skill's categorical-color rule), so which
          // method gets which swatch is predictable and stable as long as
          // methods aren't reordered. Glen can override any one method's
          // swatch from the same validated set via the picker next to its
          // chip in Settings -> Pile Layout (see remediationCard); that
          // choice is saved per-method in Project.remediationColors and
          // takes priority over the position-based default.
          // 15 named swatches to choose from (Glen asked for "way more
          // choices... maybe like 15"). The first three (Blue, Bronze,
          // Magenta) are the ones validated earlier against this map's
          // fixed status colors (pass green #22c55e, fail red #ef4444,
          // open-refusal orange #f97316, redesign purple #a855f7) - all-
          // pairs OKLab Delta E, CVD-simulated and not, every check PASS.
          // The dataviz skill's validator (scripts/validate_palette.js)
          // confirms no set of hues clears the all-pairs floor much past
          // 3-4 slots without re-stepping onto already-used values - true
          // of this exact 15 too (plenty of neighboring pairs in it sit
          // under the 15-point "tell apart at a glance" floor, e.g.
          // Olive/Moss at 4.8, Crimson/Rust at 6.5). So this is a CHOICE
          // of individually-checked colors (each clears the lightness
          // band, chroma floor, and gamut), not a guarantee every pair of
          // them is distinguishable - remediationColorWarning() below
          // checks the colors actually in use on THIS project (usually
          // 3-5 of the 15, not all 15 at once) and flags a close pair
          // live, which is the realistic version of "validate before
          // shipping" when the user is the one picking from a palette
          // rather than a fixed, pre-ordered set.
          const REMEDIATION_SWATCHES = [
            { hex: '#0c65af', name: 'Blue' },
            { hex: '#362ac1', name: 'Indigo' },
            { hex: '#6209b0', name: 'Violet' },
            { hex: '#7a0c87', name: 'Plum' },
            { hex: '#a9177e', name: 'Magenta' },
            { hex: '#8f0d37', name: 'Crimson' },
            { hex: '#892408', name: 'Rust' },
            { hex: '#7e4f04', name: 'Bronze' },
            { hex: '#8d6803', name: 'Olive' },
            { hex: '#716c04', name: 'Moss' },
            { hex: '#375808', name: 'Forest' },
            { hex: '#0a693c', name: 'Emerald' },
            { hex: '#099884', name: 'Teal' },
            { hex: '#05a2ad', name: 'Cyan' },
            { hex: '#0083a9', name: 'Sky' },
          ];
          function remediationColorOverridesFor(project) {
            try { return JSON.parse((project && project.remediationColors) || '{}'); } catch (e) { return {}; }
          }
          // Loose match for a method name against the project's configured
          // list - trims and case-folds so a stray space or a typed-vs-
          // selected case difference between a refusal's recorded
          // remediationMethod and the current methods list still finds its
          // color instead of falling through to gray.
          function normalizeMethodKey(s) {
            return String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
          }
          // method's color: an explicit per-method override (set via the
          // swatch picker in Settings -> Pile Layout) always wins; failing
          // that, a method gets a color by its position in the project's
          // list, wrapping through the 15 swatches rather than ever
          // falling back to gray just because there are more methods than
          // swatches. Only a method that genuinely isn't in the project's
          // list at all (orphaned/renamed data) reads as gray - that's an
          // honest "unknown," not a bug.
          function remediationColorFor(method, project) {
            if (!method) return '#64748b';
            project = project || state.currentProject;
            const overrides = remediationColorOverridesFor(project);
            if (overrides[method]) return overrides[method];
            const methods = remediationMethodsFor(project);
            let idx = methods.indexOf(method);
            if (idx < 0) {
              const norm = normalizeMethodKey(method);
              idx = methods.findIndex(function(m) { return normalizeMethodKey(m) === norm; });
            }
            if (idx < 0) return '#64748b';
            return REMEDIATION_SWATCHES[idx % REMEDIATION_SWATCHES.length].hex;
          }
          // Lightweight, browser-side port of the dataviz skill's
          // unsimulated-vision check (OKLab Delta E x100, >=15 floor -
          // scripts/validate_palette.js's "normal-vision floor") so the
          // swatch picker can warn in real time about a pair Glen actually
          // has configured, without shipping the CVD simulation matrices
          // into the client bundle just for a live hint.
          function oklabDeltaE(hexA, hexB) {
            function toLin(hex) {
              hex = hex.replace('#', '');
              return [0, 2, 4].map(function(i) {
                const c = parseInt(hex.slice(i, i + 2), 16) / 255;
                return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
              });
            }
            function toOklab(rgb) {
              const l = Math.cbrt(0.4122214708 * rgb[0] + 0.5363325363 * rgb[1] + 0.0514459929 * rgb[2]);
              const m = Math.cbrt(0.2119034982 * rgb[0] + 0.6806995451 * rgb[1] + 0.1073969566 * rgb[2]);
              const s = Math.cbrt(0.0883024619 * rgb[0] + 0.2817188376 * rgb[1] + 0.6299787005 * rgb[2]);
              return [
                0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
                1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
                0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
              ];
            }
            const a = toOklab(toLin(hexA)), b = toOklab(toLin(hexB));
            return 100 * Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
          }
          const REMEDIATION_SIMILARITY_FLOOR = 15;
          // Checks only the colors actually assigned to THIS project's
          // configured methods (plus the fixed redesign-required purple),
          // not all 15 swatches - the realistic version of "validate
          // before shipping" for a user-driven picker. Returns a list of
          // {a, b} name pairs that are too close to tell apart.
          function remediationColorWarnings(project) {
            project = project || state.currentProject;
            const methods = remediationMethodsFor(project);
            const entries = methods.map(function(m) { return { name: m, hex: remediationColorFor(m, project) }; });
            entries.push({ name: 'Redesign Required', hex: '#a855f7' });
            const warnings = [];
            for (let i = 0; i < entries.length; i++) {
              for (let j = i + 1; j < entries.length; j++) {
                if (oklabDeltaE(entries[i].hex, entries[j].hex) < REMEDIATION_SIMILARITY_FLOOR) {
                  warnings.push({ a: entries[i].name, b: entries[j].name });
                }
              }
            }
            return warnings;
          }
          // A pile's current status for the Pile Map, Pile Status Report,
          // and the pile detail modal. Used to just be pass/fail/refusal/
          // notstarted - checking "does ANY refusal record exist for this
          // pile" and nothing else, so marking a refusal Resolved or
          // Redesign Required via the Refusals tab's resolve panel never
          // changed what this returned: every place that calls this kept
          // showing the pile as an open orange refusal forever, no matter
          // how many refusals got resolved, because the real Refusal.status
          // field (open/resolved/redesign_required) was never consulted -
          // only whether a refusal record existed at all. That's the bug
          // behind Glen resolving 400+ refusals and nothing but the
          // dashboard's resolved-refusal percentage (which DOES read
          // refusal.status directly) reflecting it.
          //
          // Now returns 'redesign' and 'resolved' as their own distinct
          // statuses so callers that care about the difference (the Pile
          // Map's color, deletePileRecord's refusal-vs-inspection check,
          // the pile detail modal) can tell a truly-closed-out pile apart
          // from one that's still an open engineering item. Callers that
          // only cared about the old coarse pass/fail/refusal/notstarted
          // split (the Pile Status Report's zone breakdown, the Refusal
          // Report's "needs a resolving re-inspection" check) have been
          // updated at their own call sites instead of being silently
          // papered over here.
          function getInspectionStatus(pileId) {
            const inspection = state.inspections.find(i => i.pileId === pileId);
            if (inspection) return inspection.status;
            const refusal = state.refusals.find(r => r.pileId === pileId);
            if (!refusal) return 'notstarted';
            if (refusal.status === 'resolved') return 'resolved';
            if (refusal.status === 'redesign_required') return 'redesign';
            return 'refusal';
          }
          function hapticFeedback() { if ('vibrate' in navigator) navigator.vibrate(10); }
          function playSound(type) {
            try {
              const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
              const oscillator = audioCtx.createOscillator();
              const gainNode = audioCtx.createGain();
              oscillator.connect(gainNode);
              gainNode.connect(audioCtx.destination);
              oscillator.frequency.value = type === 'pass' ? 880 : 220;
              gainNode.gain.value = 0.1;
              oscillator.start();
              oscillator.stop(audioCtx.currentTime + 0.1);
            } catch(e) {}
          }
          function icon(name, className = '') { return '<i data-lucide="' + name + '" class="' + className + '"></i>'; }
          // Small pill badge for any status that isn't a plain pass/fail/open
          // (those already have real CSS classes above) - takes a hex color
          // and derives a translucent background/border from it so Safety,
          // Schedule, Documents, and Materials don't need their own CSS.
          function statusBadge(label, hex) {
            return '<span class="text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full whitespace-nowrap" style="background:' + hex + '22;color:' + hex + ';border:1px solid ' + hex + '55;">' + label + '</span>';
          }

          // PHOTO CAPTURE HANDLING
          function triggerPhotoInput(context) { document.getElementById('photoInput-' + context).click(); }
          // Was event.target.files[0] only - a single-file capture() input
          // can only ever return one photo anyway (the camera app hands back
          // one shot per launch), but the "image" button was wired to that
          // exact same input, so picking several photos from the library in
          // one go was never actually possible even though the gallery icon
          // implied it. Now processes the whole FileList, then commits and
          // re-renders once, so a multi-select from the library lands as a
          // single batch instead of one photo at a time.
          // Single lookup used by handlePhotoCapture/removePhoto/
          // renderPhotoCapture instead of three separate copies of the same
          // context->array chain, so there's exactly one place to extend
          // when a new photo context is added.
          function photoArrayFor(context) {
            if (context === 'production') return state.productionEntry.photos;
            if (context === 'inspection') return state.inspectionPhotos;
            if (context === 'refusal') return state.refusalPhotos;
            if (context === 'punchlist') return state.punchPhotos;
            if (context === 'punchresolve') return state.punchResolvePhotos;
            if (context === 'safety-obs') return state.obsPhotos;
            if (context === 'safety-incident') return state.incidentPhotos;
            if (context === 'rfi') return state.rfiPhotos;
            if (context === 'gallery') return state.galleryUploadPhotos;
            if (context === 'dailylog') return state.dailyLogPhotos;
            return null;
          }
          // Picking/shooting a photo used to go completely silent from the
          // moment the OS picker closed until Promise.all below resolved -
          // reading the file, decoding it into an <img>, drawing it to a
          // resize canvas, re-encoding as JPEG, AND waiting up to 2s per
          // photo for a GPS fix, all with nothing on screen changing. That's
          // easily a second or more with zero feedback, which is exactly
          // why this got tapped repeatedly - there was nothing to tell
          // Glen (or anyone) the tap had registered. Now a gray spinner
          // tile is pushed into the grid for each selected photo
          // IMMEDIATELY (before any decoding/GPS work starts), then swapped
          // for the real thumbnail as soon as that one photo finishes
          // processing - visible proof of the tap right away, not just at
          // the very end.
          async function handlePhotoCapture(event, context) {
            const files = Array.from(event.target.files || []);
            if (files.length === 0) return;
            hapticFeedback();
            event.target.value = '';
            const arr = photoArrayFor(context);
            const placeholders = files.map(function() { return { id: 'pending_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8), pending: true }; });
            if (arr) arr.push(...placeholders);
            render();
            // maxW/maxH used to be a fixed 1280x720 - a 16:9 LANDSCAPE
            // frame applied to every photo regardless of orientation. Most
            // phone photos are portrait (taller than wide), and
            // Math.min(maxW/w, maxH/h) picks whichever ratio is smaller -
            // for a portrait shot that's almost always the 720/height
            // ratio, so a stock 3024x4032 iPhone photo came out a mere
            // 540x720. That's what Glen was seeing as "crap quality" in
            // the Gallery: every photo, inspection/refusal/production/
            // gallery alike, goes through this exact same resize before
            // it's ever uploaded (see uploadPendingPhotos below), so
            // there's no separate full-res original anywhere to fall back
            // to - this canvas output IS what gets stored and what the
            // Gallery lightbox later zooms into.
            // Capping the LONGER edge instead (and scaling both dimensions
            // by that one ratio) fixes the orientation bug and roughly
            // triples the usable resolution for a typical portrait photo
            // (3024x4032 now comes out 1920x2560 instead of 540x720) -
            // still well short of the original capture, but enough to
            // actually hold up when someone zooms in, while staying far
            // short of uploading multi-MB originals over a field
            // connection. Quality bumped 0.8->0.85 too; the resolution
            // jump is most of the visible improvement, but recompressing
            // a now-larger canvas at the old quality would have given
            // back a chunk of it.
            // 1920 was the first pass at this; Glen asked for one more
            // step up (2560) as a quick, no-architecture-change bump
            // while a proper "keep the true original, generate a small
            // copy for everyday viewing" version stays on the table as a
            // separate, bigger project if the quality still isn't enough.
            const maxEdge = 2560;
            const processOne = (file) => new Promise((resolve) => {
              const img = new Image(); const reader = new FileReader();
              reader.onload = (e) => {
                img.src = e.target.result;
                img.onload = async () => {
                  const canvas = document.createElement('canvas'); let w = img.width, h = img.height;
                  const longEdge = Math.max(w, h);
                  if (longEdge > maxEdge) { const ratio = maxEdge / longEdge; w = Math.round(w * ratio); h = Math.round(h * ratio); }
                  canvas.width = w; canvas.height = h; const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0, w, h);
                  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
                  let gps = null;
                  if (navigator.geolocation) { try { gps = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { timeout: 2000 })); gps = { lat: gps.coords.latitude, lng: gps.coords.longitude }; } catch(e) {} }
                  resolve({ id: 'photo_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8), url: dataUrl, timestamp: new Date().toISOString(), gps: gps });
                };
              };
              reader.readAsDataURL(file);
            });
            // Swap each placeholder for its real photo as soon as THAT one
            // photo is ready, rather than waiting for every photo in the
            // batch - a multi-photo pick fills in thumbnail by thumbnail
            // instead of all at once at the end.
            files.map(processOne).forEach(function(p, i) {
              p.then(function(photoObj) {
                if (!arr) return;
                const idx = arr.findIndex(function(x) { return x.id === placeholders[i].id; });
                // idx === -1 means the user already deleted this pending
                // tile before processing finished - respect that instead
                // of re-adding a photo they just removed.
                if (idx !== -1) { arr[idx] = photoObj; render(); }
              });
            });
          }
          function removePhoto(context, id) {
            hapticFeedback();
            const arr = photoArrayFor(context);
            if (!arr) return;
            const idx = arr.findIndex(function(p) { return p.id === id; });
            if (idx !== -1) arr.splice(idx, 1);
            render();
          }
          function renderPhotoCapture(context) {
            const photos = photoArrayFor(context) || [];
            // Used to be two inputs: a capture="environment" one (direct
            // camera launch, but the OS camera app hands back exactly one
            // shot per launch - no way to batch) plus a separate library
            // button for multi-select. Glen's field complaint was the direct
            // camera button forcing "take photo, use photo" one at a time
            // for every single inspection photo.
            // capture="environment" is what forces that single-shot flow -
            // it skips straight past the OS's own picker UI into the camera
            // app. Dropping it (keeping just accept="image/*" multiple) hands
            // control back to the OS picker: tapping the button now shows
            // "Take Photo" / "Photo Library" (iOS) or Camera/Gallery
            // (Android), and modern OS camera sessions reached that way
            // support shooting several photos in a row before handing all of
            // them back at once - actual batch capture, not just batch
            // *selection* from photos already on the device. One input now
            // covers both the camera and the library, so the separate
            // library-only button is gone too.
            return '<div class="space-y-2"><input type="file" id="photoInput-' + context + '" accept="image/*" multiple class="hidden" onchange="handlePhotoCapture(event, \\'' + context + '\\')"><button onclick="triggerPhotoInput(\\'' + context + '\\')" class="capture-btn w-full py-3 rounded-xl flex items-center justify-center gap-2 text-slate-400 hover:text-white">' + icon('camera', 'w-5 h-5') + ' <span class="font-medium text-sm">Add Photos</span></button>' + (photos.length > 0 ? '<div class="photo-grid">' + photos.map(p => p.pending ?
              '<div class="photo-thumb" style="display:flex;align-items:center;justify-content:center;"><span class="spinner" style="color:#fbbf24;"></span></div>' :
              '<div class="photo-thumb"><img src="' + p.url + '" alt="Photo"><button onclick="removePhoto(\\'' + context + '\\', \\'' + p.id + '\\')" class="photo-delete">' + icon('x', 'w-3 h-3') + '</button></div>'
            ).join('') + '</div>' : '') + '</div>';
          }

          // There used to be a DEMO DATA GENERATION function here
          // (generateDemoData()) that fabricated an entire fake company,
          // fake projects, and Math.random()-based inspections/refusals/
          // production whenever initializeApp() thought the database was
          // empty. The trouble: it fired on ANY reason state.company/
          // state.projects came back empty, including a loadSettings()
          // fetch that genuinely failed (a Railway cold start, a network
          // blip) - not just a confirmed-empty database. The server's own
          // /api/settings GET already guarantees a real company exists on
          // any successful round trip, so there's no legitimate case left
          // where this app should ever show invented numbers instead of
          // either real data or an honest "couldn't load, try again."
          // Removed outright - see the loadFailed handling in
          // loadSettings()/initializeApp()/renderLoadError() below.

          // SIDEBAR
          function renderSidebar() {
            const navSections = [
              { title: 'Overview', items: [
                { id: 'company', label: 'Company Dashboard', icon: 'building-2' },
              ]},
              { title: 'Project', items: [
                { id: 'dashboard', label: 'Project Dashboard', icon: 'layout-dashboard' },
                { id: 'schedule', label: 'Schedule', icon: 'calendar-range' },
              ]},
              // Daily Log now captures Production's half of the day too
              // (piles/tables/modules/crew/subcontractor/notes) alongside
              // the narrative half it already had - see renderDailyLog()/
              // submitDailyLog() - so the standalone "Production" nav item
              // that used to sit here is gone; everything it did now lives
              // on this one screen.
              { title: 'Field Logging', items: [
                { id: 'dailylog', label: 'Daily Log', icon: 'notebook-pen' },
                { id: 'inspection', label: 'QC Inspection', icon: 'clipboard-check' },
                { id: 'refusal', label: 'Refusals', icon: 'alert-triangle' },
                // Scanning modules is a field data-capture task, same as
                // everything else in this section (fill something out,
                // submit) - not a lookup. Module Map (the review/
                // reconciliation side of the same feature) sits in Site
                // Reference instead, next to Pile Map, on purpose: that's
                // exactly the split this app already uses everywhere else
                // - capture goes in Field Logging, reviewing what was
                // captured goes in Site Reference (QC Inspection/Refusals
                // vs. Pile Map is the same pattern). Placed directly below
                // Refusals (piles) so piles and modules sit next to each
                // other here too, mirroring Site Reference's Pile Map /
                // Module Map order.
                { id: 'moduleScan', label: 'Module Scan', icon: 'scan-line' },
                { id: 'delays', label: 'Delays', icon: 'cloud-rain' },
                // Materials' main action is "+ Delivery" - logging a
                // delivery that just arrived, a dated field event same as
                // a Daily Log entry - not a passive BOM lookup, so it
                // belongs here rather than in Site Reference.
                { id: 'materials', label: 'Materials', icon: 'package' },
              ]},
              { title: 'Site Reference', items: [
                { id: 'heatmap', label: 'Pile Map', icon: 'map' },
                { id: 'moduleMap', label: 'Module Map', icon: 'layout-grid' },
                { id: 'gallery', label: 'Gallery', icon: 'images' },
              ]},
              { title: 'Safety', items: [
                { id: 'safety', label: 'Safety', icon: 'hard-hat' },
              ]},
              { title: 'Documents', items: [
                { id: 'documents', label: 'Documents & COI', icon: 'folder' },
                { id: 'rfiSubmittals', label: 'RFIs & Submittals', icon: 'file-question' },
              ]},
              { title: 'Closeout', items: [
                { id: 'punchlist', label: 'Punch List', icon: 'list-checks' },
              ]},
              { title: 'Analysis', items: [
                { id: 'analytics', label: 'Analytics', icon: 'bar-chart-3' },
                { id: 'reports', label: 'Reports', icon: 'file-text' },
              ]},
              { title: 'Config', items: [
                { id: 'settings', label: 'Settings', icon: 'settings' },
              ]}
            ];
            return '<aside class="fixed inset-y-0 left-0 z-50 w-60 bg-slate-900/95 border-r border-slate-700/50 transform transition-transform duration-300 ' + (state.sidebarOpen ? 'translate-x-0' : '-translate-x-full') + ' lg:translate-x-0 flex flex-col">' +
              '<div class="p-5 border-b border-slate-700/50"><div class="flex items-center justify-between"><div class="flex items-center gap-3"><img src="/logo-mark.png" alt="SolTrend Pro" class="w-9 h-9 rounded-lg shadow-lg shadow-amber-500/20"><div><h1 class="font-display font-bold text-lg text-white">SolTrend</h1><p class="text-[10px] text-slate-400 uppercase tracking-wider">Pro v2.1</p></div></div><span class="notif-bell-slot">' + renderNotifBell() + '</span></div></div>' +
              // Completed projects stay in this switcher (labeled, not
              // hidden) so finishing a project never makes it unreachable -
              // see buildCompanyDashboardWidgets()/renderActiveProjectsTable()
              // below for the other half of this: completed projects stay
              // navigable here but drop out of every company-wide rollup.
              // on_hold projects are still filtered out on purpose - that
              // status has no "resume" affordance elsewhere yet, so
              // surfacing it here would be a dead end.
              (state.projects.length > 0 ? '<div class="p-3 border-b border-slate-700/50"><label class="text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1.5 block">Active Project</label><select id="projectSelect" onchange="var v=this.value; switchToProject(state.projects.find(function(p) { return p.id === v; }));" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white">' + state.projects.filter(p => p.status === 'active' || p.status === 'completed').map(p => '<option value="' + p.id + '"' + (state.currentProject?.id === p.id ? ' selected' : '') + '>' + p.name + (p.status === 'completed' ? ' (Completed)' : '') + '</option>').join('') + '</select></div>' : '') +
              '<nav class="flex-1 py-3 overflow-y-auto">' + navSections.map(section => '<div class="mb-4"><h3 class="px-5 mb-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">' + section.title + '</h3>' + section.items.map(item => '<button onclick="navigateTo(\\'' + item.id + '\\')" class="nav-item w-full flex items-center gap-3 px-5 py-2.5 text-left text-sm ' + (state.currentView === item.id ? 'active' : 'text-slate-400 hover:text-slate-200') + '">' + icon(item.icon, 'w-4 h-4') + '<span>' + item.label + '</span></button>').join('') + '</div>').join('') + '</nav>' +
              '<div class="p-4 border-t border-slate-700/50 space-y-3"><div class="flex items-center gap-3"><div class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">' + (state.currentUser.name || '?').split(' ').map(function(n){return n[0]||'';}).join('').slice(0,2).toUpperCase() + '</div><div class="flex-1 min-w-0"><p class="text-sm font-medium text-white truncate">' + state.currentUser.name + '</p><p class="text-xs text-slate-400 capitalize">' + state.currentUser.role + '</p></div><a href="/api/auth/signout" title="Sign out" class="text-slate-400 hover:text-red-400 transition-colors p-1">' + icon('log-out', 'w-4 h-4') + '</a></div></div>' +
            '</aside>';
          }

          // DASHBOARD CUSTOM LAYOUT (Company + Project Dashboard tiles)
          // Glen's "free feedback on what tiles people actually use" idea,
          // scoped down per his own call: per-browser only (localStorage,
          // not synced to the server or visible company-wide), covering
          // both the Company Dashboard and Project Dashboard, dashboard
          // first with no analytics view yet on what people do with it.
          //
          // Each dashboard has a fixed set of widget ids
          // (DEFAULT_DASHBOARD_LAYOUT, declared up near \`const state\` -
          // see the comment there for why it has to live before state's
          // own initializer) and a person's chosen order + hidden set,
          // loaded once at startup (see dashboardLayout in state) and
          // written back to localStorage on every change. A widget id
          // added in a later release just gets appended to the end of a
          // saved order that doesn't already have it
          // (normalizeDashboardLayout) rather than silently vanishing for
          // someone who'd already customized.
          function cloneDefaultDashboardLayout() {
            return JSON.parse(JSON.stringify(DEFAULT_DASHBOARD_LAYOUT));
          }
          function normalizeDashboardLayout(dashKey, saved) {
            const validIds = DEFAULT_DASHBOARD_LAYOUT[dashKey].order;
            const savedOrder = (saved && Array.isArray(saved.order)) ? saved.order.filter(function(id) { return validIds.indexOf(id) !== -1; }) : [];
            const order = savedOrder.concat(validIds.filter(function(id) { return savedOrder.indexOf(id) === -1; }));
            const hidden = (saved && Array.isArray(saved.hidden)) ? saved.hidden.filter(function(id) { return validIds.indexOf(id) !== -1; }) : [];
            return { order: order, hidden: hidden };
          }
          function loadDashboardLayout() {
            const result = cloneDefaultDashboardLayout();
            try {
              const raw = localStorage.getItem('soltrend_dashboardLayout');
              if (raw) {
                const parsed = JSON.parse(raw);
                result.company = normalizeDashboardLayout('company', parsed.company);
                result.project = normalizeDashboardLayout('project', parsed.project);
              }
            } catch (e) {}
            return result;
          }
          function saveDashboardLayout() {
            try { localStorage.setItem('soltrend_dashboardLayout', JSON.stringify(state.dashboardLayout)); } catch (e) {}
          }
          // Renders one dashboard's widgets in the person's saved order.
          // Outside customize mode, a hidden widget is simply left out;
          // inside it, every widget stays in place (so reordering doesn't
          // jump around) but a hidden one renders dimmed with a "Show"
          // button instead of "Hide" - no separate tray to keep track of.
          // widgetDefs is only the widgets that actually apply THIS render
          // (buildProjectDashboardWidgets leaves Refusal Remediation out
          // entirely when a project has no refusals yet) - an id that's in
          // the saved order/hidden list but not in widgetDefs this time is
          // just skipped, never dropped from the saved layout itself.
          function renderDashboardWidgetGrid(dashKey, widgetDefs) {
            const layout = state.dashboardLayout[dashKey];
            const customizing = !!state.dashboardCustomizing[dashKey];
            const byId = {};
            widgetDefs.forEach(function(w) { byId[w.id] = w; });
            const presentIds = widgetDefs.map(function(w) { return w.id; });
            const orderedPresent = layout.order.filter(function(id) { return presentIds.indexOf(id) !== -1; });
            const shownIds = orderedPresent.filter(function(id) { return customizing || layout.hidden.indexOf(id) === -1; });
            const cards = shownIds.map(function(id) {
              const w = byId[id];
              const isHidden = layout.hidden.indexOf(id) !== -1;
              const dragAttrs = customizing ? (' draggable="true" ondragstart="handleWidgetDragStart(event,\\'' + dashKey + '\\',\\'' + id + '\\')" ondragover="handleWidgetDragOver(event)" ondrop="handleWidgetDrop(event,\\'' + dashKey + '\\',\\'' + id + '\\')" ondragend="handleWidgetDragEnd(event)"') : '';
              const toolbar = customizing ? ('<div class="flex items-center gap-2 mb-2 pb-2 border-b border-slate-700/50">' +
                  '<span class="text-slate-500 cursor-grab" title="Drag to reorder">' + icon('grip-vertical', 'w-4 h-4') + '</span>' +
                  '<span class="text-xs font-semibold text-slate-300 flex-1">' + w.title + (isHidden ? ' (hidden)' : '') + '</span>' +
                  (isHidden ?
                    '<button onclick="showDashboardWidget(\\'' + dashKey + '\\',\\'' + id + '\\')" class="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1" title="Show this widget">' + icon('eye', 'w-3.5 h-3.5') + 'Show</button>' :
                    '<button onclick="hideDashboardWidget(\\'' + dashKey + '\\',\\'' + id + '\\')" class="text-xs text-slate-400 hover:text-white flex items-center gap-1" title="Hide this widget">' + icon('eye-off', 'w-3.5 h-3.5') + 'Hide</button>') +
                '</div>') : '';
              return '<div class="dash-widget' + (isHidden ? ' opacity-40' : '') + '" data-widget-id="' + id + '"' + dragAttrs + '>' + toolbar + w.html + '</div>';
            }).join('');
            const toolbarBar = '<div class="flex items-center justify-end gap-2 mb-3">' +
                (customizing ? '<button onclick="resetDashboardLayout(\\'' + dashKey + '\\')" class="text-xs text-slate-400 hover:text-white">Reset to default</button>' : '') +
                '<button onclick="toggleDashboardCustomize(\\'' + dashKey + '\\')" class="text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5 ' + (customizing ? 'bg-amber-400 text-slate-900' : 'bg-slate-800 border border-slate-700 text-slate-300 hover:text-white') + '">' + icon(customizing ? 'check' : 'layout-grid', 'w-3.5 h-3.5') + (customizing ? 'Done' : 'Customize') + '</button>' +
              '</div>';
            return '<div id="dashWidgetGrid-' + dashKey + '">' + toolbarBar + '<div class="space-y-6">' + cards + '</div></div>';
          }
          // Surgical re-render of just the widget grid on drag/hide/show/
          // customize-toggle - same reasoning as updateActiveProjectsTable
          // above: a full render() replaces sidebar/header/everything via
          // one big innerHTML swap, which would blink the whole screen for
          // what's otherwise a small in-place change.
          function refreshDashboardWidgetGrid(dashKey) {
            const host = document.getElementById('dashWidgetGrid-' + dashKey);
            if (!host) { render(); return; }
            const widgetDefs = dashKey === 'company' ? buildCompanyDashboardWidgets() : buildProjectDashboardWidgets();
            host.outerHTML = renderDashboardWidgetGrid(dashKey, widgetDefs);
            if (window.lucide) lucide.createIcons();
          }
          function toggleDashboardCustomize(dashKey) {
            state.dashboardCustomizing[dashKey] = !state.dashboardCustomizing[dashKey];
            refreshDashboardWidgetGrid(dashKey);
          }
          function hideDashboardWidget(dashKey, id) {
            const layout = state.dashboardLayout[dashKey];
            if (layout.hidden.indexOf(id) === -1) layout.hidden.push(id);
            saveDashboardLayout();
            refreshDashboardWidgetGrid(dashKey);
          }
          function showDashboardWidget(dashKey, id) {
            const layout = state.dashboardLayout[dashKey];
            const idx = layout.hidden.indexOf(id);
            if (idx !== -1) layout.hidden.splice(idx, 1);
            saveDashboardLayout();
            refreshDashboardWidgetGrid(dashKey);
          }
          function resetDashboardLayout(dashKey) {
            state.dashboardLayout[dashKey] = normalizeDashboardLayout(dashKey, null);
            saveDashboardLayout();
            refreshDashboardWidgetGrid(dashKey);
          }
          // Native HTML5 drag and drop - draggedWidget tracks what's being
          // dragged across the dragover/drop events (dataTransfer.getData
          // doesn't reliably read back mid-drag in every browser, so this
          // module-level variable is the real source of truth; the
          // dataTransfer.setData call below is just there so the drag
          // still shows the OS's own drag affordance).
          let draggedWidget = null;
          function handleWidgetDragStart(e, dashKey, id) {
            draggedWidget = { dashKey: dashKey, id: id };
            try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id); } catch (err) {}
            e.currentTarget.classList.add('opacity-50');
          }
          function handleWidgetDragOver(e) {
            e.preventDefault();
            try { e.dataTransfer.dropEffect = 'move'; } catch (err) {}
          }
          function handleWidgetDrop(e, dashKey, targetId) {
            e.preventDefault();
            if (!draggedWidget || draggedWidget.dashKey !== dashKey || draggedWidget.id === targetId) return;
            const layout = state.dashboardLayout[dashKey];
            const from = layout.order.indexOf(draggedWidget.id);
            const to = layout.order.indexOf(targetId);
            if (from === -1 || to === -1) return;
            layout.order.splice(from, 1);
            layout.order.splice(to, 0, draggedWidget.id);
            saveDashboardLayout();
            refreshDashboardWidgetGrid(dashKey);
          }
          function handleWidgetDragEnd(e) {
            e.currentTarget.classList.remove('opacity-50');
            draggedWidget = null;
          }

          // COMPANY DASHBOARD
          function renderCompanyDashboard() {
            if (!state.company) {
              return '<div class="flex items-center justify-center min-h-[50vh]"><div class="text-center"><div class="animate-pulse text-amber-400 mb-2">' + icon('loader', 'w-6 h-6 mx-auto') + '</div><p class="text-slate-400 text-sm">Loading SolTrend Pro...</p></div></div>';
            }
            const activeProjects = state.projects.filter(p => p.status === 'active');
            return '<div class="space-y-6 stagger-children">' +
              '<div class="flex items-center justify-between"><div><h1 class="font-display text-2xl font-bold text-white">' + state.company.name + '</h1><p class="text-slate-400 text-sm">' + activeProjects.length + ' active projects · ' + state.users.length + ' team members</p></div></div>' +
              renderDashboardWidgetGrid('company', buildCompanyDashboardWidgets()) +
            '</div>';
          }
          // Builds the Company Dashboard's customizable widgets - the same
          // numbers/markup that used to sit directly inside
          // renderCompanyDashboard() in a fixed order, just cut into the 4
          // pieces a person can show/hide/reorder (see
          // renderDashboardWidgetGrid above). Kept self-contained (reads
          // straight off state, same inputs as before) so
          // refreshDashboardWidgetGrid can rebuild just this list without
          // re-running the rest of renderCompanyDashboard.
          function buildCompanyDashboardWidgets() {
            // Completed projects stay fully visible/editable everywhere
            // else (Settings, the sidebar switcher, their own dashboard),
            // but a finished site's piles/tables/modules/pass-fail numbers
            // shouldn't keep inflating the COMPANY-wide rollup forever -
            // Glen's call, since a growing pile of completed projects would
            // otherwise make this dashboard's totals less meaningful over
            // time, not more. metricsProjects is every reduce below's input
            // instead of state.projects directly, so a finished project's
            // historical numbers simply drop out of these cards the moment
            // its status flips to 'completed' - they still exist, they just
            // don't count here.
            const metricsProjects = state.projects.filter(p => p.status !== 'completed');
            const totalPiles = metricsProjects.reduce((sum, p) => sum + p.totalPiles, 0);
            const installedPiles = metricsProjects.reduce((sum, p) => sum + p.installedPiles, 0);
            // Tables/Modules mirror the Piles rollup - cached totals on each
            // project, kept in sync by /api/production's delta update.
            const totalTables = metricsProjects.reduce((sum, p) => sum + (p.totalTables || 0), 0);
            const tablesInstalled = metricsProjects.reduce((sum, p) => sum + (p.tablesInstalled || 0), 0);
            const totalModules = metricsProjects.reduce((sum, p) => sum + (p.totalModules || 0), 0);
            const modulesInstalled = metricsProjects.reduce((sum, p) => sum + (p.modulesInstalled || 0), 0);
            const tablesPct = totalTables > 0 ? Math.round((tablesInstalled / totalTables) * 100) : 0;
            const modulesPct = totalModules > 0 ? Math.round((modulesInstalled / totalModules) * 100) : 0;
            const pilesPct = totalPiles > 0 ? Math.round((installedPiles / totalPiles) * 100) : 0;
            // localDateStr(), not .toISOString() - production dates are the
            // calendar day the user picked, so "today" has to mean the same
            // thing the user's clock means, not whatever day UTC is
            // currently on (those disagree for several hours every evening
            // west of UTC, which made today's production vanish from this
            // card after dark).
            const todayStr = localDateStr(Date.now());
            const todayProd = state.production.find(p => p.date === todayStr);
            const weekProdEntries = state.production.slice(-7);
            const monthProdEntries = state.production.slice(-30);
            const weekProd = weekProdEntries.reduce((s, p) => s + p.piles, 0);
            const monthProd = monthProdEntries.reduce((s, p) => s + p.piles, 0);
            // Was a hardcoded "94.2%" / "+2.1% from last month" literal -
            // now computed from the real pass/fail counts across projects.
            const totalPassed = metricsProjects.reduce((sum, p) => sum + (p.passedInspections || 0), 0);
            const totalFailed = metricsProjects.reduce((sum, p) => sum + (p.failedInspections || 0), 0);
            const companyPassRate = (totalPassed + totalFailed) > 0 ? Math.round((totalPassed / (totalPassed + totalFailed)) * 100) : 0;
            return [
              {
                id: 'stats', title: 'Key Stats',
                html: '<div class="grid grid-cols-2 lg:grid-cols-4 gap-4">' +
                  '<div class="card rounded-xl p-5"><div class="flex items-center justify-between mb-3"><span class="text-slate-400 text-sm">Total Piles</span>' + icon('database', 'w-4 h-4 text-slate-400') + '</div><p class="font-display text-3xl font-bold text-white">' + formatNumber(installedPiles) + '</p><p class="text-xs text-slate-400 mt-1">of ' + formatNumber(totalPiles) + ' planned</p></div>' +
                  '<div class="card rounded-xl p-5"><div class="flex items-center justify-between mb-3"><span class="text-slate-400 text-sm">Pass Rate</span>' + icon('check-circle', 'w-4 h-4 text-slate-400') + '</div><p class="font-display text-3xl font-bold text-blue-400">' + companyPassRate + '%</p><p class="text-xs text-slate-400 mt-1"><span class="text-green-400 font-medium">' + formatNumber(totalPassed) + ' passed</span> · <span class="text-red-400 font-medium">' + formatNumber(totalFailed) + ' failed</span></p></div>' +
                  '<div class="card rounded-xl p-5"><div class="flex items-center justify-between mb-3"><span class="text-slate-400 text-sm">Refusals</span>' + icon('alert-triangle', 'w-4 h-4 text-slate-400') + '</div><p class="font-display text-3xl font-bold text-orange-400">' + metricsProjects.reduce((sum, p) => sum + (p.refusalCount || 0), 0) + '</p><p class="text-xs text-slate-400 mt-1">total logged</p></div>' +
                  '<div class="card rounded-xl p-5"><div class="flex items-center justify-between mb-3"><span class="text-slate-400 text-sm">Active Crews</span>' + icon('users', 'w-4 h-4 text-slate-400') + '</div><p class="font-display text-3xl font-bold text-green-400">' + state.crews.length + '</p><p class="text-xs text-slate-400 mt-1">' + (state.crews.length * 8) + ' workers</p></div>' +
                '</div>'
              },
              {
                id: 'progress', title: 'Installation Progress',
                html: '<div class="card rounded-xl p-5">' +
                  '<h3 class="font-display font-semibold text-white mb-4">Installation Progress</h3>' +
                  '<div class="space-y-4">' +
                    '<div><div class="flex justify-between text-sm mb-1.5"><span class="text-slate-300 flex items-center gap-1.5"><span class="text-amber-400">●</span> Piles</span><span class="text-white font-medium">' + formatNumber(installedPiles) + ' / ' + formatNumber(totalPiles) + ' <span class="text-slate-400 font-normal">· ' + pilesPct + '%</span></span></div><div class="h-2 bg-slate-700 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full" style="width: ' + pilesPct + '%"></div></div></div>' +
                    '<div><div class="flex justify-between text-sm mb-1.5"><span class="text-slate-300 flex items-center gap-1.5"><span class="text-sky-400">●</span> Tables</span><span class="text-white font-medium">' + formatNumber(tablesInstalled) + ' / ' + formatNumber(totalTables) + ' <span class="text-slate-400 font-normal">· ' + tablesPct + '%</span></span></div><div class="h-2 bg-slate-700 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-sky-500 to-sky-400 rounded-full" style="width: ' + tablesPct + '%"></div></div></div>' +
                    '<div><div class="flex justify-between text-sm mb-1.5"><span class="text-slate-300 flex items-center gap-1.5"><span class="text-purple-400">●</span> Modules</span><span class="text-white font-medium">' + formatNumber(modulesInstalled) + ' / ' + formatNumber(totalModules) + ' <span class="text-slate-400 font-normal">· ' + modulesPct + '%</span></span></div><div class="h-2 bg-slate-700 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-purple-500 to-purple-400 rounded-full" style="width: ' + modulesPct + '%"></div></div></div>' +
                  (totalTables === 0 && totalModules === 0 ? '<p class="text-xs text-slate-400 pt-1">Set planned Tables/Modules totals per project in Settings to see progress here.</p>' : '') +
                  '</div>' +
                '</div>'
              },
              {
                id: 'periods', title: 'Production Snapshot',
                html: '<div class="grid grid-cols-3 gap-4">' +
                  '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Today</p><p class="font-display text-2xl font-bold text-white">' + (todayProd?.piles || 0) + ' <span class="text-sm font-normal text-slate-400">piles</span></p><p class="text-xs text-slate-400 mt-1">' + (todayProd?.tables || 0) + ' tables · ' + (todayProd?.modules || 0) + ' modules</p></div>' +
                  '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase tracking-wider mb-1">This Week</p><p class="font-display text-2xl font-bold text-white">' + weekProd + ' <span class="text-sm font-normal text-slate-400">piles</span></p><p class="text-xs text-slate-400 mt-1">' + weekProdEntries.reduce((s, p) => s + (p.tables || 0), 0) + ' tables · ' + weekProdEntries.reduce((s, p) => s + (p.modules || 0), 0) + ' modules</p></div>' +
                  '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase tracking-wider mb-1">This Month</p><p class="font-display text-2xl font-bold text-white">' + monthProd + ' <span class="text-sm font-normal text-slate-400">piles</span></p><p class="text-xs text-slate-400 mt-1">' + monthProdEntries.reduce((s, p) => s + (p.tables || 0), 0) + ' tables · ' + monthProdEntries.reduce((s, p) => s + (p.modules || 0), 0) + ' modules</p></div>' +
                '</div>'
              },
              {
                id: 'activeProjects', title: 'Active Projects',
                html: renderActiveProjectsTable()
              }
            ];
          }
          // ACTIVE PROJECTS TABLE (Company Dashboard) - replaced both the
          // old project-cards grid and a separate Site Schedule panel
          // (approved away in review - schedule status/phase/finish live
          // as columns here now, so a standalone panel would just repeat
          // the same numbers in a second place). Sortable columns, a
          // Needs-Attention/On-Track filter, and a row expands in place to
          // show the real open RFIs/Submittals/Punch items for that site -
          // not just counts - via project.rfis/submittals/punchItems,
          // which /api/settings now returns pre-filtered to "still open"
          // for every project company-wide (see the route for why it's
          // filtered server-side rather than here).
          function renderActiveProjectsTable() {
            // 'archived' is a leftover guard (nothing in Settings can set it
            // today) - 'completed' is the status that actually needs
            // excluding here: this card is titled "Active Projects" and
            // rolls up schedule/RFI/submittal/punch data company-wide, so a
            // finished project's numbers shouldn't keep sitting in it. It's
            // still fully visible - just in Settings > Projects, or via the
            // sidebar switcher - this only drops it from this one rollup.
            const projects = state.projects.filter(p => p.status !== 'archived' && p.status !== 'completed');
            if (projects.length === 0) return '';
            const now = Date.now();

            let rows = projects.map(project => {
              const scheduleStatus = projectScheduleStatus(project.milestones);
              const phase = currentMilestonePhase(project.milestones);
              const timing = scheduleTiming(project);
              const rfis = project.rfis || [];
              const submittals = project.submittals || [];
              const punchItems = project.punchItems || [];
              const rfiBlocking = rfis.some(function(r) { return r.blocking; });
              const subOverdue = submittals.some(function(s) { return s.dueDate && parseLocalDate(s.dueDate).getTime() < now; });
              const punchOverdue = punchItems.some(function(p) { return p.dueDate && parseLocalDate(p.dueDate).getTime() < now; });
              const pilesPct = project.totalPiles > 0 ? Math.round((project.installedPiles / project.totalPiles) * 100) : 0;
              const tablesPct = project.totalTables > 0 ? Math.round((project.tablesInstalled / project.totalTables) * 100) : 0;
              const modulesPct = project.totalModules > 0 ? Math.round((project.modulesInstalled / project.totalModules) * 100) : 0;
              return { project: project, scheduleStatus: scheduleStatus, phase: phase, timing: timing, rfis: rfis, submittals: submittals, punchItems: punchItems, rfiBlocking: rfiBlocking, subOverdue: subOverdue, punchOverdue: punchOverdue, pilesPct: pilesPct, tablesPct: tablesPct, modulesPct: modulesPct };
            });

            rows = rows.filter(function(r) {
              if (state.companyTableFilter === 'attention') return r.scheduleStatus.label === 'Behind' || r.scheduleStatus.label === 'At Risk';
              if (state.companyTableFilter === 'ontrack') return r.scheduleStatus.label === 'On Track';
              return true;
            });

            const sorters = {
              name: function(r) { return r.project.name; },
              piles: function(r) { return r.pilesPct; },
              finish: function(r) { return r.timing ? r.timing.days : 1e9; },
              rfi: function(r) { return r.rfis.length; },
              sub: function(r) { return r.submittals.length; },
              punch: function(r) { return r.punchItems.length; },
            };
            const sortFn = sorters[state.companyTableSortCol] || sorters.name;
            rows.sort(function(a, b) {
              const va = sortFn(a), vb = sortFn(b);
              if (va < vb) return -1 * state.companyTableSortDir;
              if (va > vb) return 1 * state.companyTableSortDir;
              return 0;
            });

            function th(label, col) {
              const active = state.companyTableSortCol === col;
              const arrow = active ? (state.companyTableSortDir === 1 ? '▲' : '▼') : '▲';
              return '<th onclick="sortCompanyTable(\\'' + col + '\\')" class="text-left text-[10px] uppercase tracking-wider p-3 cursor-pointer select-none whitespace-nowrap ' + (active ? 'text-amber-400' : 'text-slate-400 hover:text-slate-300') + '">' + label + '<span class="ml-1 text-[9px] ' + (active ? 'text-amber-400' : 'text-slate-600') + '">' + arrow + '</span></th>';
            }
            function detailColumn(label, itemsHtml, emptyLabel) {
              return '<div><h4 class="text-[10px] uppercase tracking-wider text-slate-400 mb-2">' + label + '</h4>' + (itemsHtml.length ? itemsHtml.join('') : '<div class="text-xs text-slate-400 italic">' + emptyLabel + '</div>') + '</div>';
            }
            // Mirrors the colors used in the company-wide Installation
            // Progress card above (amber piles / sky tables / purple
            // modules) so the same metric reads the same color everywhere
            // on this dashboard.
            function progressRow(label, dotClass, fromClass, toClass, installed, total) {
              const pct = total > 0 ? Math.round((installed / total) * 100) : 0;
              return '<div><div class="flex justify-between text-xs mb-1"><span class="text-slate-400 flex items-center gap-1"><span class="' + dotClass + '">●</span> ' + label + '</span><span class="text-slate-300">' + formatNumber(installed) + ' / ' + formatNumber(total) + ' <span class="text-slate-400">· ' + pct + '%</span></span></div><div class="h-1.5 bg-slate-700 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r ' + fromClass + ' ' + toClass + ' rounded-full" style="width:' + pct + '%"></div></div></div>';
            }

            // Below sm (~640px) the 8-column table has no room to breathe -
            // it just overflows sideways with no visible scrollbar on a
            // phone, so there was nothing telling you Finish/RFIs/Subs/
            // Punch even existed off-screen (Glen: "you can't tell that you
            // need to scroll over"). Rather than a scroll hint band-aid,
            // mobile gets a different collapsed row entirely - name, status,
            // piles%, and the one thing that matters most (a blocking RFI
            // count, or days left) - with everything else folded into the
            // same expand-to-detail panel the desktop table already uses.
            // Both renderings share detailInner()/isOpen so they stay in
            // sync off the same state.companyTableExpanded flag; only one
            // is ever visible at a time (hidden sm:block / sm:hidden below).
            let bodyRowsDesktop = '';
            let bodyRowsMobile = '';
            rows.forEach(function(r) {
              const p = r.project;
              const isOpen = !!state.companyTableExpanded[p.id];

              const rfiHtml = r.rfis.map(function(x) {
                return '<div class="text-xs py-1.5 border-t border-slate-700/50 first:border-t-0' + (x.blocking ? ' text-red-300' : ' text-slate-200') + '">' + x.number + ' · ' + x.subject + (x.blocking ? ' <span class="text-red-400">· blocking</span>' : '') + '<span class="block text-slate-400">' + daysElapsedSince(x.createdAt) + 'd open</span></div>';
              });
              const subHtml = r.submittals.map(function(x) {
                const overdue = x.dueDate && parseLocalDate(x.dueDate).getTime() < now;
                const sub = overdue ? Math.abs(Math.ceil((now - parseLocalDate(x.dueDate).getTime()) / 86400000)) + 'd overdue' : (x.dueDate ? 'due ' + formatDate(x.dueDate) : daysElapsedSince(x.createdAt) + 'd open');
                return '<div class="text-xs py-1.5 border-t border-slate-700/50 first:border-t-0' + (overdue ? ' text-red-300' : ' text-slate-200') + '">' + x.number + ' · ' + x.specSection + '<span class="block text-slate-400">' + sub + '</span></div>';
              });
              const punchHtml = r.punchItems.map(function(x) {
                const overdue = x.dueDate && parseLocalDate(x.dueDate).getTime() < now;
                return '<div class="text-xs py-1.5 border-t border-slate-700/50 first:border-t-0 whitespace-pre-wrap' + (overdue ? ' text-red-300' : ' text-slate-200') + '">' + escapeHtml(x.description) + (x.location ? ' <span class="text-slate-400">· ' + escapeHtml(x.location) + '</span>' : '') + (overdue ? '<span class="block text-red-400">overdue</span>' : '') + '</div>';
              });
              const hasAny = r.rfis.length || r.submittals.length || r.punchItems.length;
              const progressHtml = '<div class="sm:col-span-3 pt-4 border-t border-slate-700/50">' +
                '<h4 class="text-[10px] uppercase tracking-wider text-slate-400 mb-2">Progress</h4>' +
                '<div class="grid sm:grid-cols-3 gap-5">' +
                  progressRow('Piles', 'text-amber-400', 'from-amber-500', 'to-amber-400', p.installedPiles, p.totalPiles) +
                  progressRow('Tables', 'text-sky-400', 'from-sky-500', 'to-sky-400', p.tablesInstalled || 0, p.totalTables || 0) +
                  progressRow('Modules', 'text-purple-400', 'from-purple-500', 'to-purple-400', p.modulesInstalled || 0, p.totalModules || 0) +
                '</div>' +
              '</div>';
              // Shared by both renderings - "grid sm:grid-cols-3" only sets
              // the 3-column layout at sm and up, so on a phone this same
              // markup already stacks to one column with no changes needed.
              const detailInner = detailColumn('RFIs', rfiHtml, 'No open RFIs') +
                detailColumn('Submittals', subHtml, 'No open submittals') +
                detailColumn('Punch List', punchHtml, 'No open punch items') +
                progressHtml +
                (hasAny ? '<div class="sm:col-span-3"><button onclick="openProject(\\'' + p.id + '\\')" class="text-xs font-medium text-amber-400 hover:text-amber-300">Open ' + p.name + ' →</button></div>' : '');

              const main = '<tr onclick="toggleCompanyTableRow(\\'' + p.id + '\\')" class="cursor-pointer hover:bg-slate-700/10 border-t border-slate-700/50">' +
                '<td class="p-3"><span class="inline-block text-slate-400 text-[10px] mr-1.5 transition-transform' + (isOpen ? ' rotate-90' : '') + '">▶</span><span class="font-medium text-white">' + p.name + '</span><br><span class="text-xs text-slate-400 ml-4">' + p.location + '</span></td>' +
                '<td class="p-3 whitespace-nowrap"><span class="inline-block w-20 h-1.5 bg-slate-700 rounded-full overflow-hidden align-middle mr-2"><span class="block h-full bg-amber-400" style="width:' + r.pilesPct + '%"></span></span>' + r.pilesPct + '%</td>' +
                '<td class="p-3 text-slate-300">' + (r.phase ? r.phase.phase + ' <span class="text-slate-400">· ' + (r.phase.percentComplete || 0) + '%</span>' : '<span class="text-slate-400">No phase logged</span>') + '</td>' +
                '<td class="p-3">' + statusBadge(r.scheduleStatus.label, r.scheduleStatus.bg) + '</td>' +
                '<td class="p-3 whitespace-nowrap" style="color:' + (r.timing ? r.timing.hex : '#64748b') + '">' + (r.timing ? r.timing.text : '—') + '</td>' +
                '<td class="p-3 ' + (r.rfis.length === 0 ? 'text-slate-400' : r.rfiBlocking ? 'text-red-400 font-bold' : 'text-slate-200') + '">' + r.rfis.length + '</td>' +
                '<td class="p-3 ' + (r.submittals.length === 0 ? 'text-slate-400' : r.subOverdue ? 'text-red-400 font-bold' : 'text-slate-200') + '">' + r.submittals.length + '</td>' +
                '<td class="p-3 ' + (r.punchItems.length === 0 ? 'text-slate-400' : r.punchOverdue ? 'text-red-400 font-bold' : 'text-slate-200') + '">' + r.punchItems.length + '</td>' +
              '</tr>';
              const detail = '<tr class="' + (isOpen ? '' : 'hidden') + '"><td colspan="8" class="p-0"><div class="bg-slate-900/40 px-5 py-4 grid sm:grid-cols-3 gap-5">' + detailInner + '</div></td></tr>';
              bodyRowsDesktop += main + detail;

              const openCount = r.rfis.length + r.submittals.length + r.punchItems.length;
              const blockingCount = r.rfis.filter(function(x) { return x.blocking; }).length;
              const mobileSummary = blockingCount > 0
                ? '<span class="text-red-400 font-semibold">' + blockingCount + ' blocking RFI' + (blockingCount > 1 ? 's' : '') + '</span>'
                : (openCount > 0 ? openCount + ' open item' + (openCount > 1 ? 's' : '') : '<span class="text-slate-400">No open items</span>');
              const mobileMain = '<div onclick="toggleCompanyTableRow(\\'' + p.id + '\\')" class="p-3 cursor-pointer active:bg-slate-700/10 border-t border-slate-700/50">' +
                '<div class="flex items-start justify-between gap-2">' +
                  '<div class="min-w-0 flex items-start gap-1.5"><span class="text-slate-400 text-[10px] mt-0.5 flex-shrink-0 transition-transform' + (isOpen ? ' rotate-90' : '') + '">▶</span><div class="min-w-0"><span class="font-medium text-white truncate block">' + p.name + '</span><span class="text-xs text-slate-400 truncate block">' + p.location + '</span></div></div>' +
                  '<span class="flex-shrink-0">' + statusBadge(r.scheduleStatus.label, r.scheduleStatus.bg) + '</span>' +
                '</div>' +
                '<div class="flex items-center gap-2 mt-2 ml-4 text-xs">' +
                  '<span class="inline-block w-14 h-1.5 bg-slate-700 rounded-full overflow-hidden flex-shrink-0"><span class="block h-full bg-amber-400" style="width:' + r.pilesPct + '%"></span></span>' +
                  '<span class="text-slate-300 flex-shrink-0">' + r.pilesPct + '% piles</span>' +
                  '<span class="ml-auto text-right truncate">' + mobileSummary + (r.timing ? ' <span class="text-slate-600">·</span> <span style="color:' + r.timing.hex + '">' + r.timing.text + '</span>' : '') + '</span>' +
                '</div>' +
              '</div>';
              const mobileDetail = '<div class="' + (isOpen ? '' : 'hidden') + ' bg-slate-900/40 px-4 py-4 grid sm:grid-cols-3 gap-5">' + detailInner + '</div>';
              bodyRowsMobile += mobileMain + mobileDetail;
            });

            const counts = {
              all: projects.length,
              attention: projects.filter(function(p) { const s = projectScheduleStatus(p.milestones).label; return s === 'Behind' || s === 'At Risk'; }).length,
              ontrack: projects.filter(function(p) { return projectScheduleStatus(p.milestones).label === 'On Track'; }).length,
            };
            function chip(id, label) {
              return '<button onclick="setCompanyTableFilter(\\'' + id + '\\')" class="text-xs font-semibold px-3 py-1.5 rounded-full ' + (state.companyTableFilter === id ? 'bg-amber-400 text-slate-900' : 'bg-slate-900/50 border border-slate-700 text-slate-400 hover:text-slate-200') + '">' + label + '</button>';
            }

            const noMatch = rows.length === 0;
            return '<div id="activeProjectsCard">' +
              '<h2 class="font-display font-semibold text-white mb-4">Active Projects</h2>' +
              '<div class="card rounded-xl overflow-hidden">' +
                '<div class="flex items-center justify-between gap-3 flex-wrap p-3">' +
                  '<div class="flex items-center gap-2">' + chip('all', 'All (' + counts.all + ')') + chip('attention', 'Needs Attention (' + counts.attention + ')') + chip('ontrack', 'On Track (' + counts.ontrack + ')') + '</div>' +
                  '<span class="text-xs text-slate-400 hidden sm:inline">Click a column to sort · click a row to expand</span>' +
                  '<span class="text-xs text-slate-400 sm:hidden">Tap a project for details</span>' +
                '</div>' +
                '<div class="overflow-x-auto hidden sm:block"><table class="w-full text-sm"><thead><tr>' +
                  th('Project', 'name') + '<th class="text-left text-[10px] uppercase tracking-wider text-slate-400 p-3">Piles</th><th class="text-left text-[10px] uppercase tracking-wider text-slate-400 p-3">Current Phase</th><th class="text-left text-[10px] uppercase tracking-wider text-slate-400 p-3">Schedule</th>' + th('Finish', 'finish') + th('RFIs', 'rfi') + th('Subs', 'sub') + th('Punch', 'punch') +
                '</tr></thead><tbody>' + (bodyRowsDesktop || '<tr><td colspan="8" class="p-5 text-center text-slate-400 text-sm">No projects match this filter.</td></tr>') + '</tbody></table></div>' +
                '<div class="sm:hidden">' + (noMatch ? '<div class="p-5 text-center text-slate-400 text-sm">No projects match this filter.</div>' : bodyRowsMobile) + '</div>' +
              '</div>' +
            '</div>';
          }
          // Sorting, filtering, and expanding a row only ever change this
          // one card, but calling render() rebuilds the *entire* app -
          // sidebar, header, stat tiles, the lot - via one big innerHTML
          // swap. That's correct for a real navigation, but for a click
          // inside this table it meant every image and element on the page
          // got torn down and recreated, which is the "blink" - a visible
          // full-page flash for a change that only ever touches this card.
          // updateActiveProjectsTable() re-renders just the card (same
          // pattern as updateNotifUI() above) so the rest of the page -
          // and the browser's paint - never moves.
          function updateActiveProjectsTable() {
            const host = document.getElementById('activeProjectsCard');
            if (!host) { render(); return; }
            host.outerHTML = renderActiveProjectsTable();
          }
          function setCompanyTableFilter(f) { state.companyTableFilter = f; updateActiveProjectsTable(); }
          function sortCompanyTable(col) {
            if (state.companyTableSortCol === col) state.companyTableSortDir *= -1;
            else { state.companyTableSortCol = col; state.companyTableSortDir = 1; }
            updateActiveProjectsTable();
          }
          function toggleCompanyTableRow(id) {
            state.companyTableExpanded[id] = !state.companyTableExpanded[id];
            updateActiveProjectsTable();
          }

          // Weights Piles/Tables/Modules completion by each phase's planned
          // SCHEDULE DURATION (from the real Milestone dates on the
          // Schedule tab) instead of raw unit count. Unit-count weighting
          // (1484 piles / 9766 total units) undercounts how much piles
          // actually represent, because piles are the slow, hard phase -
          // Hogan's schedule gives Pile Installation 30 days for 1484
          // piles but PV Module Installation only 21 days for 7797
          // modules. Matches milestones by phase-name keyword rather than
          // an exact string, since each project's schedule was parsed
          // from a separate PDF and wording can vary slightly project to
          // project. Returns null (not 0) when a project has no matching
          // milestone dates at all, so the caller can fall back to
          // unit-count weighting instead of reporting a false 0%.
          function scheduleWeightedCompletion(project, pilesPct, tablesPct, modulesPct) {
            const milestones = project.milestones || [];
            const find = (re) => milestones.find(function(m) { return re.test(m.phase || ''); });
            const pileM = find(/pile.*install|install.*pile/i);
            const tableM = find(/rack/i);
            const moduleM = find(/pv.*module|module.*install/i);
            function phaseDays(m) {
              if (!m || !m.plannedStart || !m.plannedEnd) return 0;
              const d = Math.round((new Date(m.plannedEnd).getTime() - new Date(m.plannedStart).getTime()) / 86400000);
              return d > 0 ? d : 0;
            }
            const pD = phaseDays(pileM), tD = phaseDays(tableM), mD = phaseDays(moduleM);
            const totalD = pD + tD + mD;
            if (totalD === 0) return null;
            return Math.round(((pilesPct / 100) * pD + (tablesPct / 100) * tD + (modulesPct / 100) * mD) / totalD * 100);
          }

          // PROJECT DASHBOARD
          function renderProjectDashboard() {
            const project = state.currentProject; if(!project) return '';
            // pilesPct is what the Piles row below reports - piles only.
            // completionPct (the big bar/header number) used to just be
            // this same piles-only number relabeled as overall project
            // completion, so a project with 1484/1484 piles installed but
            // 0/485 tables and 0/7797 modules still built showed "100%
            // Complete" at the top. Prefer weighting the three phases by
            // their real planned SCHEDULE DURATION (scheduleWeightedCompletion,
            // above) since piles take disproportionately longer per unit
            // than tables/modules; fall back to unit-count weighting when
            // a project has no matching milestone dates to weight by, and
            // further to piles-only when it hasn't set Tables/Modules
            // totals either (totalUnits === totalPiles then) - so this is
            // a no-op for any project tracking neither.
            const pilesPct = Math.round((project.installedPiles / project.totalPiles) * 100);
            const tablesPctForWeight = project.totalTables > 0 ? Math.round(((project.tablesInstalled || 0) / project.totalTables) * 100) : 0;
            const modulesPctForWeight = project.totalModules > 0 ? Math.round(((project.modulesInstalled || 0) / project.totalModules) * 100) : 0;
            const scheduleCompletionPct = scheduleWeightedCompletion(project, pilesPct, tablesPctForWeight, modulesPctForWeight);
            const totalUnits = project.totalPiles + (project.totalTables || 0) + (project.totalModules || 0);
            const installedUnits = project.installedPiles + (project.tablesInstalled || 0) + (project.modulesInstalled || 0);
            const completionPct = scheduleCompletionPct !== null ? scheduleCompletionPct : (totalUnits > 0 ? Math.round((installedUnits / totalUnits) * 100) : 0);
            // Was a hardcoded "45 days remaining" regardless of actual
            // progress - now derived from the real installedPiles count and
            // the project's actual startDate (avg piles/day so far,
            // extrapolated forward). Shows "—" rather than a fake number
            // when there's not yet enough data (no installs logged yet).
            const daysRemainingEst = estimateDaysRemaining(project);
            return '<div class="space-y-6 stagger-children">' +
              '<div class="card rounded-xl p-5">' +
                '<div class="flex items-start justify-between mb-4"><div><div class="flex items-center gap-2"><h1 class="font-display text-2xl font-bold text-white">' + project.name + '</h1><span class="px-2 py-0.5 text-xs font-medium rounded bg-green-500/10 text-green-400">' + project.status + '</span></div><p class="text-slate-400 text-sm">' + project.client + ' · ' + project.location + '</p></div><div class="text-right"><p class="text-xs text-slate-400">Project Manager</p><p class="text-sm text-white font-medium">' + project.projectManager + '</p></div></div>' +
                '<div class="h-2 bg-slate-700 rounded-full overflow-hidden mt-4"><div class="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all" style="width: ' + completionPct + '%"></div></div>' +
                // estimateDaysRemaining() is pile-install-pace only (see
                // its own comment), so now that the % to its left covers
                // all three phases, a finished-piles project showed the
                // confusing pairing "15% Complete ... Complete". Labeled
                // explicitly as piles so the two numbers stop looking like
                // they contradict each other.
                '<div class="flex justify-between mt-1 text-xs"><span class="text-green-400">' + completionPct + '% Complete</span><span class="text-slate-400">' + (daysRemainingEst === null ? 'Not enough data yet' : daysRemainingEst === 0 ? 'Piles complete' : daysRemainingEst + ' days to finish piles (est.)') + '</span></div>' +
              '</div>' +
              renderDashboardWidgetGrid('project', buildProjectDashboardWidgets()) +
            '</div>';
          }
          // Builds the Project Dashboard's customizable widgets - same
          // numbers/markup that used to sit directly inside
          // renderProjectDashboard() in a fixed order, cut into 4 pieces
          // (3 when there are no refusals logged yet - Refusal Remediation
          // is left out of the returned list entirely, same as the
          // conditional rendering this replaced) that a person can show/
          // hide/reorder. Kept self-contained so refreshDashboardWidgetGrid
          // can rebuild just this list without re-running the rest of
          // renderProjectDashboard.
          function buildProjectDashboardWidgets() {
            const project = state.currentProject; if (!project) return [];
            const pilesPct = Math.round((project.installedPiles / project.totalPiles) * 100);
            // Was a hardcoded "28" - now the real total logged for today
            // via Production Entry (0 if nothing's been logged yet today).
            // localDateStr(), not .toISOString() - see the matching note on
            // the Company Dashboard's todayStr for why: UTC's calendar day
            // rolls over before the user's local one does, so this card
            // showed 0 piles for today's already-logged production for a
            // few hours every evening.
            const todayStr = localDateStr(Date.now());
            const todayActual = state.production.find(p => p.date === todayStr)?.piles || 0;
            const todayTarget = project.dailyTarget || 35;
            const passRate = project.passedInspections > 0 ? Math.round((project.passedInspections / (project.passedInspections + project.failedInspections)) * 100) : 0;
            // Was project.refusals - the real field the API returns is
            // refusalCount (state.refusals is a separate local array of
            // refusal records). The typo made this NaN on every real
            // project, which then propagated into the Needs Attention badge
            // below since it reuses this same value.
            // refusalCount is an all-time cumulative counter (see POST
            // /api/refusals) - it never goes back down once a refusal is
            // resolved, so this badge kept counting resolved refusals as
            // still "needing attention" forever. Now that loadRefusals()
            // actually carries status through, count only the ones that
            // are genuinely still open.
            const openRefusalsCount = state.refusals.filter(function(r) { return r.status === 'open'; }).length;
            const resolvedRefusalsCount = state.refusals.filter(function(r) { return r.status === 'resolved'; }).length;
            const redesignRefusalsCount = state.refusals.filter(function(r) { return r.status === 'redesign_required'; }).length;
            const totalRefusalsCount = state.refusals.length;
            const resolvedRefusalsPct = totalRefusalsCount > 0 ? Math.round((resolvedRefusalsCount / totalRefusalsCount) * 100) : 0;
            const openIssues = project.failedInspections + openRefusalsCount;
            // Tables/Modules progress for this one project - same shape as
            // the Company Dashboard rollup, just not summed across projects.
            const tablesPct = project.totalTables > 0 ? Math.round(((project.tablesInstalled || 0) / project.totalTables) * 100) : 0;
            const modulesPct = project.totalModules > 0 ? Math.round(((project.modulesInstalled || 0) / project.totalModules) * 100) : 0;
            const widgets = [
              {
                id: 'today', title: "Today's Progress & Quick Actions",
                html: '<div class="grid lg:grid-cols-3 gap-4">' +
                  '<div class="lg:col-span-2 card rounded-xl p-5">' +
                    '<div class="flex items-center justify-between mb-4"><h3 class="font-display font-semibold text-white">Today\\'s Progress</h3></div>' +
                    '<div class="grid grid-cols-2 gap-4">' +
                      '<div class="bg-slate-800/50 rounded-lg p-4 text-center"><p class="text-xs text-slate-400 uppercase mb-1">Target</p><p class="font-display text-3xl font-bold text-white">' + todayTarget + '</p></div>' +
                      '<div class="bg-slate-800/50 rounded-lg p-4 text-center"><p class="text-xs text-slate-400 uppercase mb-1">Actual</p><p class="font-display text-3xl font-bold text-amber-400">' + todayActual + '</p></div>' +
                    '</div>' +
                    // Height was uncapped - (piles/50)*100 - so a bulk
                    // catch-up entry (e.g. backfilling hundreds of piles in
                    // one day from a QA/QC import) produced a bar several
                    // hundred percent tall with nothing to stop it, blowing
                    // out of the card. Clamped to 100% and labeled with the
                    // real count on hover so an outlier day still reads as
                    // "pegged at max", not a missing/broken bar.
                    '<div class="mt-4"><p class="text-xs text-slate-400 mb-2">Last 7 Days</p><div class="sparkline">' + state.production.slice(-7).map(p => { const h = Math.min(100, Math.max(20, (p.piles / 50) * 100)); return '<div class="sparkline-bar" style="height: ' + h + '%" title="' + p.date + ': ' + p.piles + ' piles"></div>'; }).join('') + '</div></div>' +
                  '</div>' +
                  '<div class="card rounded-xl p-5 flex flex-col justify-center gap-3">' +
                    '<button onclick="navigateTo(\\'inspection\\')" class="w-full py-3 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-colors">' + icon('clipboard-check', 'w-5 h-5') + ' Start QC</button>' +
                    '<button onclick="navigateTo(\\'refusal\\')" class="w-full py-3 bg-orange-600 hover:bg-orange-500 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-colors">' + icon('alert-triangle', 'w-5 h-5') + ' Log Refusal</button>' +
                    '<button onclick="navigateTo(\\'dailylog\\')" class="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-colors">' + icon('truck', 'w-5 h-5') + ' Daily Log</button>' +
                    '<button onclick="navigateTo(\\'heatmap\\')" class="w-full py-3 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-colors">' + icon('map', 'w-5 h-5') + ' View Map</button>' +
                  '</div>' +
                '</div>'
              },
              {
                id: 'installProgress', title: 'Installation Progress',
                html: '<div class="card rounded-xl p-5">' +
                  '<h3 class="font-display font-semibold text-white mb-3">Installation Progress</h3>' +
                  '<div class="space-y-4">' +
                    '<div><div class="flex justify-between text-sm mb-1.5"><span class="text-slate-300 flex items-center gap-1.5"><span class="text-amber-400">●</span> Piles</span><span class="text-white font-medium">' + formatNumber(project.installedPiles) + ' / ' + formatNumber(project.totalPiles) + ' <span class="text-slate-400 font-normal">· ' + pilesPct + '%</span></span></div><div class="h-2 bg-slate-700 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full" style="width: ' + pilesPct + '%"></div></div></div>' +
                    '<div><div class="flex justify-between text-sm mb-1.5"><span class="text-slate-300 flex items-center gap-1.5"><span class="text-sky-400">●</span> Tables</span><span class="text-white font-medium">' + formatNumber(project.tablesInstalled || 0) + ' / ' + formatNumber(project.totalTables || 0) + ' <span class="text-slate-400 font-normal">· ' + tablesPct + '%</span></span></div><div class="h-2 bg-slate-700 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-sky-500 to-sky-400 rounded-full" style="width: ' + tablesPct + '%"></div></div></div>' +
                    '<div><div class="flex justify-between text-sm mb-1.5"><span class="text-slate-300 flex items-center gap-1.5"><span class="text-purple-400">●</span> Modules</span><span class="text-white font-medium">' + formatNumber(project.modulesInstalled || 0) + ' / ' + formatNumber(project.totalModules || 0) + ' <span class="text-slate-400 font-normal">· ' + modulesPct + '%</span></span></div><div class="h-2 bg-slate-700 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-purple-500 to-purple-400 rounded-full" style="width: ' + modulesPct + '%"></div></div></div>' +
                  (!project.totalTables && !project.totalModules ? '<p class="text-xs text-slate-400 pt-1">Set planned Tables/Modules totals for this project in Settings to see progress here.</p>' : '') +
                  '</div>' +
                '</div>'
              }
            ];
            // Refusal Remediation - tracks refusals from logged to
            // resolved. Deliberately separate from the Piles/Tables/
            // Modules progress above: this is rework on piles already
            // installed, not a new construction phase, so it doesn't
            // belong blended into that completion math. Left out of the
            // list entirely when there are no refusals yet, same as the
            // conditional rendering this replaced.
            if (totalRefusalsCount > 0) {
              widgets.push({
                id: 'refusalRemediation', title: 'Refusal Remediation',
                html: '<div class="card rounded-xl p-5">' +
                  '<div class="flex items-center justify-between mb-1"><h3 class="font-display font-semibold text-white">Refusal Remediation</h3><button onclick="navigateTo(\\'refusalList\\')" class="text-xs text-amber-400 hover:text-amber-300 font-medium">View List →</button></div>' +
                  '<div class="flex justify-between text-sm mb-1.5 mt-3"><span class="text-slate-300 flex items-center gap-1.5"><span class="text-green-400">●</span> Resolved</span><span class="text-white font-medium">' + resolvedRefusalsCount + ' / ' + totalRefusalsCount + ' <span class="text-slate-400 font-normal">· ' + resolvedRefusalsPct + '%</span></span></div>' +
                  '<div class="h-2 bg-slate-700 rounded-full overflow-hidden mb-4"><div class="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full" style="width: ' + resolvedRefusalsPct + '%"></div></div>' +
                  '<div class="grid grid-cols-3 gap-2 text-center">' +
                    '<div class="bg-slate-800/50 rounded-lg p-2"><p class="text-lg font-bold text-red-400">' + openRefusalsCount + '</p><p class="text-[10px] text-slate-400 uppercase">Open</p></div>' +
                    '<div class="bg-slate-800/50 rounded-lg p-2"><p class="text-lg font-bold text-green-400">' + resolvedRefusalsCount + '</p><p class="text-[10px] text-slate-400 uppercase">Resolved</p></div>' +
                    '<div class="bg-slate-800/50 rounded-lg p-2"><p class="text-lg font-bold text-purple-400">' + redesignRefusalsCount + '</p><p class="text-[10px] text-slate-400 uppercase">Redesign</p></div>' +
                  '</div>' +
                '</div>'
              });
            }
            widgets.push({
              id: 'qualityAndActivity', title: 'Quality & Activity',
              html: '<div class="grid lg:grid-cols-3 gap-4">' +
                '<div class="space-y-3">' +
                  '<div class="card rounded-xl p-4 flex items-center justify-between"><div><p class="text-xs text-slate-400">Pass Rate</p><p class="font-display text-xl font-bold text-white">' + passRate + '%</p><p class="text-[11px] text-slate-400 mt-0.5"><span class="text-green-400">' + (project.passedInspections || 0) + ' pass</span> · <span class="text-red-400">' + (project.failedInspections || 0) + ' fail</span></p></div><div class="w-12 h-12 rounded-full border-4 border-green-500 flex items-center justify-center text-green-400 font-bold">' + passRate + '</div></div>' +
                  '<div class="card rounded-xl p-4 flex items-center justify-between"><div><p class="text-xs text-slate-400">Open Issues</p><p class="font-display text-xl font-bold text-white">' + openIssues + '</p></div><div class="w-12 h-12 rounded-full border-4 border-red-500 flex items-center justify-center text-red-400 font-bold">' + openIssues + '</div></div>' +
                  '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 mb-2">Active Profile</p><p class="text-sm font-medium text-white">' + (state.rackingProfiles.find(r => r.id === project.rackingProfileId)?.name || 'N/A') + '</p></div>' +
                '</div>' +
                '<div class="card rounded-xl p-5"><h3 class="font-display font-semibold text-white mb-3 flex items-center justify-between">Needs Attention <span class="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-400">' + openIssues + '</span></h3><div class="space-y-2 max-h-48 overflow-y-auto">' + state.inspections.filter(i => i.status === 'fail').slice(0, 3).map(i => '<div class="flex items-center justify-between p-2 bg-slate-800/50 rounded-lg text-xs"><span class="text-slate-300">' + i.pileId + '</span><span class="text-red-400">Failed</span></div>').join('') + state.refusals.filter(function(r) { return r.status === 'open'; }).slice(0, 2).map(r => '<div class="flex items-center justify-between p-2 bg-slate-800/50 rounded-lg text-xs"><span class="text-slate-300">' + r.pileId + '</span><span class="text-orange-400">Refusal</span></div>').join('') + '</div></div>' +
                '<div class="card rounded-xl p-5"><h3 class="font-display font-semibold text-white mb-3">Recent Activity</h3><div class="space-y-3 max-h-48 overflow-y-auto">' + (function() { const feed = computeRecentActivity(); return feed.length > 0 ? feed.map(a => '<div class="activity-item ' + a.type + ' pl-4 py-1"><p class="text-sm text-slate-300">' + a.message + '</p><p class="text-xs text-slate-400">' + a.user + ' · ' + a.time + '</p></div>').join('') : '<p class="text-sm text-slate-400">No activity logged yet.</p>'; })() + '</div></div>' +
              '</div>'
            });
            return widgets;
          }

          // ANALYTICS - FULL IMPLEMENTATION
          function renderAnalytics() {
            const tabs = [ { id: 'production', label: 'Production', icon: 'trending-up' }, { id: 'quality', label: 'Quality', icon: 'check-circle' }, { id: 'refusals', label: 'Refusals', icon: 'alert-triangle' }, { id: 'subcontractors', label: 'Subcontractors', icon: 'briefcase' }, { id: 'schedule', label: 'Schedule', icon: 'calendar' }, { id: 'field', label: 'Field Ops', icon: 'smartphone' }, { id: 'predictive', label: 'Insights', icon: 'brain' } ];
            return '<div class="space-y-6 animate-fade-in"><div class="flex items-center justify-between"><div><h1 class="font-display text-2xl font-bold text-white">Analytics</h1><p class="text-slate-400">Performance insights</p></div></div><div class="flex gap-1 p-1 bg-slate-800/50 rounded-xl overflow-x-auto">' + tabs.map(t => '<button onclick="setAnalyticsTab(\\'' + t.id + '\\')" class="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ' + (state.analyticsTab === t.id ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white hover:bg-slate-700/50') + '">' + icon(t.icon, 'w-4 h-4') + t.label + '</button>').join('') + '</div><div id="analyticsContent">' + renderAnalyticsContent() + '</div></div>';
          }

          function renderAnalyticsContent() {
            switch(state.analyticsTab) {
              case 'production': return renderProductionAnalytics();
              case 'quality': return renderQualityAnalytics();
              case 'refusals': return renderRefusalAnalytics();
              case 'subcontractors': return renderSubcontractorAnalytics();
              case 'schedule': return renderScheduleAnalytics();
              case 'field': return renderFieldOpsAnalytics();
              case 'predictive': return renderPredictiveAnalytics();
              default: return renderProductionAnalytics();
            }
          }

          function renderProductionAnalytics() {
            const last14 = state.production.slice(-14);
            // Was dividing by a fixed 14 regardless of how many days
            // actually have entries - diluted the average for a project
            // that hasn't been logging long. Divide by the real count.
            const avgDaily = last14.length > 0 ? Math.round(last14.reduce((s, p) => s + p.piles, 0) / last14.length) : 0;
            const actualWeek = state.production.slice(-7).reduce((s, p) => s + p.piles, 0);
            const prevWeek = state.production.slice(-14, -7).reduce((s, p) => s + p.piles, 0);
            // Math.max(...[]) / Math.min(...[]) are -Infinity/Infinity with
            // no production logged yet - show "—" instead of a fake extreme.
            const bestDay = last14.length > 0 ? Math.max(...last14.map(p => p.piles)) : null;
            const worstDay = last14.length > 0 ? Math.min(...last14.map(p => p.piles)) : null;
            const trendPercent = prevWeek > 0 ? Math.round(((actualWeek - prevWeek) / prevWeek) * 100) : 0;
            
            return '<div class="space-y-6 stagger-children">' +
              '<div class="grid grid-cols-2 lg:grid-cols-4 gap-4">' +
                '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase mb-1">Avg Daily</p><p class="font-display text-2xl font-bold text-white">' + avgDaily + '</p><p class="text-xs ' + (trendPercent >= 0 ? 'text-green-400' : 'text-red-400') + '">' + (trendPercent >= 0 ? '+' : '') + trendPercent + '% vs last week</p></div>' +
                '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase mb-1">Weekly Total</p><p class="font-display text-2xl font-bold text-white">' + actualWeek + '</p><p class="text-xs text-slate-400">this week</p></div>' +
                '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase mb-1">Best Day</p><p class="font-display text-2xl font-bold text-green-400">' + (bestDay === null ? '—' : bestDay) + '</p><p class="text-xs text-slate-400">piles</p></div>' +
                '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase mb-1">Low Day</p><p class="font-display text-2xl font-bold text-red-400">' + (worstDay === null ? '—' : worstDay) + '</p><p class="text-xs text-slate-400">piles</p></div>' +
              '</div>' +
              '<div class="card rounded-xl p-5"><h3 class="font-display font-semibold text-white mb-4">14-Day Production Trend</h3><div class="h-48 flex items-end gap-1">' + state.production.slice(-14).map(p => { const h = Math.max(10, (p.piles / 60) * 100); return '<div class="flex-1 relative group"><div class="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-700 px-1.5 py-0.5 rounded text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">' + p.piles + '</div><div class="chart-bar w-full bg-amber-500 rounded-t" style="height: ' + h + '%"></div></div>'; }).join('') + '</div><div class="flex justify-between mt-2 text-xs text-slate-400"><span>14 days ago</span><span>Today</span></div></div>' +
              '<div class="grid lg:grid-cols-2 gap-4">' +
                (function() {
                  // Was Math.random()-based fake piles/day per crew with a
                  // fixed bar-width formula. Production Entries already
                  // record crew (by name, via crewId) and pile counts, so
                  // this computes each crew's real average over the last 14
                  // logged days - crews with no logged production show '-'
                  // instead of a number the bar can't back up.
                  const crewAvgs = state.crews.map(function(c) {
                    const entries = last14.filter(function(p) { return p.crew === c.name; });
                    const total = entries.reduce(function(s, p) { return s + p.piles; }, 0);
                    return { crew: c, avg: entries.length > 0 ? total / entries.length : null };
                  });
                  const maxAvg = Math.max(1, ...crewAvgs.filter(function(x) { return x.avg !== null; }).map(function(x) { return x.avg; }));
                  return '<div class="card rounded-xl p-5"><h3 class="font-semibold text-white mb-3">Crew Performance</h3><div class="space-y-3">' + crewAvgs.map(function(x) {
                    const pctWidth = x.avg === null ? 0 : Math.round((x.avg / maxAvg) * 100);
                    return '<div><div class="flex justify-between text-sm mb-1"><span class="text-slate-300">' + x.crew.name + '</span><span class="text-white font-medium">' + (x.avg === null ? '—' : x.avg.toFixed(1) + ' piles/day') + '</span></div><div class="h-2 bg-slate-700 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" style="width: ' + pctWidth + '%"></div></div></div>';
                  }).join('') + '</div></div>';
                })() +
                (function() {
                  const passRates = dayOfWeekPassRates();
                  const avgProd = dayOfWeekAvgProduction();
                  const maxAvg = Math.max(1, ...avgProd.filter(function(v) { return v !== null; }));
                  return '<div class="card rounded-xl p-5"><h3 class="font-semibold text-white mb-3">Day of Week Analysis</h3>' +
                    '<p class="text-xs text-slate-400 mb-2">Pass Rate</p><div class="space-y-2 mb-4">' +
                    DOW_DISPLAY_ORDER.map(function(dow) {
                      const pct = passRates[dow];
                      const barColor = pct === null ? 'bg-slate-700' : pct > 80 ? 'bg-green-500' : pct > 50 ? 'bg-amber-500' : 'bg-slate-500';
                      return '<div class="flex items-center gap-2"><span class="w-8 text-xs text-slate-400">' + DOW_LABELS[dow] + '</span><div class="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden"><div class="h-full ' + barColor + ' rounded-full" style="width: ' + (pct || 0) + '%"></div></div><span class="text-xs text-slate-400 w-8">' + (pct === null ? '—' : pct + '%') + '</span></div>';
                    }).join('') +
                    '</div>' +
                    '<p class="text-xs text-slate-400 mb-2">Avg Piles Installed</p><div class="space-y-2">' +
                    DOW_DISPLAY_ORDER.map(function(dow) {
                      const avg = avgProd[dow];
                      const pctWidth = avg === null ? 0 : Math.round((avg / maxAvg) * 100);
                      return '<div class="flex items-center gap-2"><span class="w-8 text-xs text-slate-400">' + DOW_LABELS[dow] + '</span><div class="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden"><div class="h-full bg-indigo-500 rounded-full" style="width: ' + pctWidth + '%"></div></div><span class="text-xs text-slate-400 w-10">' + (avg === null ? '—' : avg) + '</span></div>';
                    }).join('') +
                    '</div></div>';
                })() +
              '</div>' +
            '</div>';
          }

          function renderQualityAnalytics() {
            const totalInspections = state.inspections.length;
            const passed = state.inspections.filter(i => i.status === 'pass').length;
            const failed = state.inspections.filter(i => i.status === 'fail').length;
            const passRate = totalInspections > 0 ? Math.round((passed / totalInspections) * 100) : 0;
            const failReasonMeta = [
              { key: 'plumb', label: 'Plumb Failure', color: 'bg-red-500' },
              { key: 'twist', label: 'Twist Defect', color: 'bg-orange-500' },
              { key: 'height', label: 'Height Issue', color: 'bg-amber-500' },
              { key: 'alignment', label: 'Alignment Issue', color: 'bg-indigo-500' },
              { key: 'spacing', label: 'Spacing Issue', color: 'bg-cyan-500' },
              { key: 'other', label: 'Other', color: 'bg-slate-500' },
            ];
            const failReasons = {};
            failReasonMeta.forEach(m => { failReasons[m.key] = 0; });
            state.inspections.filter(i => i.status === 'fail').forEach(i => { if(i.failReason) failReasons[i.failReason] = (failReasons[i.failReason] || 0) + 1; });
            
            return '<div class="space-y-6 stagger-children">' +
              '<div class="grid grid-cols-3 gap-4">' +
                '<div class="card rounded-xl p-4 text-center"><p class="text-xs text-slate-400 uppercase mb-1">Total</p><p class="font-display text-2xl font-bold text-white">' + totalInspections + '</p><p class="text-xs text-slate-400">inspections</p></div>' +
                '<div class="card rounded-xl p-4 text-center"><p class="text-xs text-slate-400 uppercase mb-1">Pass Rate</p><p class="font-display text-2xl font-bold text-green-400">' + passRate + '%</p></div>' +
                '<div class="card rounded-xl p-4 text-center"><p class="text-xs text-slate-400 uppercase mb-1">Failed</p><p class="font-display text-2xl font-bold text-red-400">' + failed + '</p></div>' +
              '</div>' +
              '<div class="card rounded-xl p-5"><h3 class="font-semibold text-white mb-4">Pass Rate Distribution</h3><div class="flex items-center justify-center gap-4 py-4">' +
                '<div class="text-center"><div class="w-24 h-24 rounded-full border-8 border-green-500 flex items-center justify-center"><div><p class="text-2xl font-bold text-white">' + passRate + '%</p><p class="text-xs text-slate-400">Pass</p></div></div></div>' +
                '<div class="text-center"><div class="w-24 h-24 rounded-full border-8 border-red-500 flex items-center justify-center"><div><p class="text-2xl font-bold text-white">' + (100 - passRate) + '%</p><p class="text-xs text-slate-400">Fail</p></div></div></div>' +
              '</div></div>' +
              '<div class="card rounded-xl p-5"><h3 class="font-semibold text-white mb-3">Failure Breakdown</h3><div class="space-y-3">' +
                failReasonMeta.map(m => '<div class="flex items-center justify-between"><div class="flex items-center gap-2"><div class="w-3 h-3 rounded ' + m.color + '"></div><span class="text-slate-300">' + m.label + '</span></div><span class="text-white font-medium">' + failReasons[m.key] + '</span></div>').join('') +
              '</div></div>' +
              (function() {
                // Was Math.random()-based fake inspection counts/pass rates
                // per crew lead. Inspections carry the inspecting user's
                // name, and crew.lead is that same name, so this matches on
                // it directly and computes real counts - a lead with zero
                // inspections just doesn't render a row rather than showing
                // fabricated activity.
                const leadStats = state.crews.map(function(c) {
                  const theirs = state.inspections.filter(function(i) { return i.user === c.lead; });
                  const passed = theirs.filter(function(i) { return i.status === 'pass'; }).length;
                  return { lead: c.lead, count: theirs.length, rate: theirs.length > 0 ? Math.round((passed / theirs.length) * 100) : null };
                }).filter(function(x) { return x.count > 0; }).sort(function(a, b) { return b.count - a.count; }).slice(0, 3);
                return '<div class="card rounded-xl p-5"><h3 class="font-semibold text-white mb-3">Inspector Performance</h3><div class="space-y-2">' + (leadStats.length > 0 ? leadStats.map(function(x) {
                  return '<div class="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg"><div class="flex items-center gap-3"><div class="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-medium">' + x.lead.split(' ').map(function(n) { return n[0]; }).join('') + '</div><div><p class="text-sm text-white">' + x.lead + '</p><p class="text-xs text-slate-400">' + x.count + ' inspections</p></div></div><div class="text-right"><p class="text-lg font-bold text-green-400">' + x.rate + '%</p><p class="text-xs text-slate-400">pass rate</p></div></div>';
                }).join('') : '<p class="text-slate-400 text-sm text-center py-4">No inspections logged yet</p>') + '</div></div>';
              })() +
            '</div>';
          }

          function renderRefusalAnalytics() {
            const totalRefusals = state.refusals.length;
            const reasons = {};
            state.refusals.forEach(r => { reasons[r.reason] = (reasons[r.reason] || 0) + 1; });
            const avgDepth = state.refusals.length > 0 ? Math.round(state.refusals.reduce((s, r) => s + (r.achievedDepth || 0), 0) / state.refusals.length) : 0;
            const avgShortfall = state.refusals.length > 0 ? Math.round(state.refusals.reduce((s, r) => s + ((r.targetDepth || 72) - (r.achievedDepth || 0)), 0) / state.refusals.length) : 0;

            return '<div class="space-y-6 stagger-children">' +
              '<div class="grid grid-cols-2 gap-4">' +
                '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase mb-1">Total Refusals</p><p class="font-display text-2xl font-bold text-orange-400">' + totalRefusals + '</p></div>' +
                '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase mb-1">Avg Depth</p><p class="font-display text-2xl font-bold text-white">' + avgDepth + '"</p></div>' +
              '</div>' +
              '<div class="card rounded-xl p-5"><h3 class="font-semibold text-white mb-4">Refusal Reasons</h3><div class="space-y-3">' +
                // Was falling back to a fabricated 50/30/20 Bedrock/Cobble/
                // Obstruction split (via "|| demoHtml") whenever a project
                // had zero refusals, instead of actually saying so - a
                // brand-new project with no refusals logged yet showed
                // fake data that looked completely real.
                (totalRefusals > 0
                  ? Object.entries(reasons).map(([reason, count]) => { const pct = Math.round((count / totalRefusals) * 100); return '<div><div class="flex justify-between text-sm mb-1"><span class="text-slate-300 capitalize">' + reason + '</span><span class="text-white">' + count + ' (' + pct + '%)</span></div><div class="h-2 bg-slate-700 rounded-full overflow-hidden"><div class="h-full bg-orange-500 rounded-full" style="width: ' + pct + '%"></div></div></div>'; }).join('')
                  : '<p class="text-slate-400 text-sm text-center py-4">No refusals logged yet.</p>') +
              '</div></div>' +
              '<div class="card rounded-xl p-5"><h3 class="font-semibold text-white mb-3">Avg Shortfall</h3><div class="flex items-center gap-4"><div class="flex-1 h-4 bg-slate-700 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-green-500 via-amber-500 to-red-500" style="width: 100%"></div></div><span class="text-lg font-bold text-amber-400">' + avgShortfall + '"</span></div><p class="text-xs text-slate-400 mt-2">Average depth shortfall from target</p></div>' +
            '</div>';
          }

          // SUBCONTRACTOR SCORECARDS - piles/tables/modules and pace derived
          // from ProductionEntry, the one place a subcontractor is actually
          // attributed today. Inspections/refusals are tied to the
          // inspecting USER, not a subcontractor, so QC pass rate and
          // refusal rate can't be broken out per-sub yet without adding a
          // subcontractor picker to those field-entry screens - noted below
          // rather than guessed at.
          function renderSubcontractorAnalytics() {
            const bySub = {};
            state.production.forEach(function(p) {
              const key = p.subcontractor || 'Unassigned';
              if (!bySub[key]) bySub[key] = { name: key, days: 0, piles: 0, tables: 0, modules: 0, lastDate: null, belowTarget: 0 };
              const s = bySub[key];
              s.days++;
              s.piles += p.piles || 0;
              s.tables += p.tables || 0;
              s.modules += p.modules || 0;
              if (!s.lastDate || p.date > s.lastDate) s.lastDate = p.date;
              if (state.currentProject && state.currentProject.dailyTarget > 0 && p.piles < state.currentProject.dailyTarget * 0.5) s.belowTarget++;
            });
            const rows = Object.values(bySub).sort(function(a, b) { return b.piles - a.piles; });
            const maxPiles = Math.max(1, ...rows.map(function(r) { return r.piles; }));
            return '<div class="space-y-6 stagger-children">' +
              (rows.length === 0 ? '<div class="card rounded-xl p-8 text-center text-slate-400 text-sm">No production logged with a subcontractor attached yet.</div>' :
              '<div class="card rounded-xl p-5"><h3 class="font-semibold text-white mb-4">Piles Installed by Subcontractor</h3><div class="space-y-4">' +
                rows.map(function(r) {
                  const pct = Math.round((r.piles / maxPiles) * 100);
                  const avg = r.days > 0 ? (r.piles / r.days).toFixed(1) : '0';
                  return '<div><div class="flex justify-between text-sm mb-1"><span class="text-slate-300">' + r.name + '</span><span class="text-white font-medium">' + r.piles + ' piles</span></div><div class="h-2 bg-slate-700 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" style="width: ' + pct + '%"></div></div><div class="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-slate-400"><span>' + r.days + ' day' + (r.days === 1 ? '' : 's') + ' logged</span><span>' + avg + ' piles/day avg</span>' + (r.belowTarget > 0 ? '<span class="text-red-400">' + r.belowTarget + ' day' + (r.belowTarget === 1 ? '' : 's') + ' under 50% target</span>' : '') + '<span>Last: ' + formatDate(r.lastDate) + '</span></div></div>';
                }).join('') + '</div></div>') +
              '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400">Pace and schedule adherence only — QC pass rate and refusal rate aren\\'t attributed to a specific subcontractor yet, since inspections and refusals aren\\'t tagged with one today.</p></div>' +
            '</div>';
          }

          function renderScheduleAnalytics() {
            const project = state.currentProject;
            const totalPiles = project?.totalPiles || 750;
            // Was state.inspections.length (QC inspections, not installs) -
            // the project's real installedPiles count, kept in sync with
            // Production Entry, is what "progress" actually means here.
            const installed = project?.installedPiles || 0;
            const progress = Math.round((installed / totalPiles) * 100);
            const daysElapsed = daysElapsedSince(project?.startDate);
            const daysRemaining = estimateDaysRemaining(project);
            const expectedEnd = (daysRemaining !== null && daysRemaining > 0)
              ? new Date(Date.now() + daysRemaining * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
              : null;

            return '<div class="space-y-6 stagger-children">' +
              '<div class="card rounded-xl p-5"><h3 class="font-semibold text-white mb-4">S-Curve Progress</h3>' +
              '<div class="relative h-32 bg-slate-800 rounded-lg overflow-hidden">' +
              '<svg class="w-full h-full" viewBox="0 0 100 50" preserveAspectRatio="none">' +
              '<path d="M0,50 Q25,50 50,25 T100,0" fill="none" stroke="#475569" stroke-width="0.5" stroke-dasharray="1"/>' +
              '<path d="M0,50 Q25,48 50,30 T' + progress + ',' + (50 - progress/2) + '" fill="none" stroke="#f59e0b" stroke-width="1"/>' +
              '</svg>' +
              '<div class="absolute bottom-2 left-2 text-xs text-slate-400">Start</div>' +
              '<div class="absolute bottom-2 right-2 text-xs text-slate-400">End</div>' +
              '<div class="absolute top-2 left-1/2 -translate-x-1/2 bg-amber-500 px-2 py-0.5 rounded text-xs text-black font-medium">' + progress + '%</div>' +
              '</div></div>' +
              '<div class="grid grid-cols-2 gap-4">' +
              '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase mb-1">Days Elapsed</p><p class="font-display text-2xl font-bold text-white">' + (daysElapsed === null ? '—' : daysElapsed) + '</p></div>' +
              '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase mb-1">Days Remaining</p><p class="font-display text-2xl font-bold text-amber-400">' + (daysRemaining === null ? '—' : daysRemaining) + '</p></div>' +
              '</div>' +
              '<div class="card rounded-xl p-5"><h3 class="font-semibold text-white mb-3">Key Milestones</h3><div class="space-y-3">' +
              [25, 50, 75, 100].map(function(pct) {
                const achieved = progress >= pct;
                const label = pct === 100 ? 'Final Completion' : pct + '% Complete';
                const status = achieved ? 'Achieved' : (pct === 100 && expectedEnd ? 'Est. ' + expectedEnd : 'Pending');
                return '<div class="flex items-center gap-3"><div class="w-3 h-3 rounded-full ' + (achieved ? 'bg-green-500' : 'bg-slate-600') + '"></div><div class="flex-1"><p class="text-sm text-white">' + label + '</p><p class="text-xs text-slate-400">' + status + '</p></div></div>';
              }).join('') +
              '</div></div>' +
            '</div>';
          }

          function renderFieldOpsAnalytics() {
            const weekCounts = inspectionsThisWeek();
            const maxCount = Math.max(1, ...weekCounts);
            return '<div class="space-y-6 stagger-children">' +
              '<div class="card rounded-xl p-5"><h3 class="font-semibold text-white mb-4">Daily Inspections This Week</h3><div class="h-32 flex items-end gap-2">' + weekCounts.map((v, i) => { const h = v > 0 ? Math.max(8, Math.round((v / maxCount) * 100)) : 2; return '<div class="flex-1 flex flex-col items-center"><div class="chart-bar w-full bg-indigo-500 rounded-t" style="height: ' + h + '%"></div><span class="text-[10px] text-slate-400 mt-1">' + ['M','T','W','T','F','S','S'][i] + '</span></div>'; }).join('') + '</div></div>' +
              (function() {
                // Was a fake (85 - i*5) count in whatever order state.crews
                // happened to be in. Ranks crews by their lead's real
                // inspection count instead, so "Top Performers" actually
                // means top performers.
                const ranked = state.crews.map(function(c) {
                  return { crew: c, count: state.inspections.filter(function(i) { return i.user === c.lead; }).length };
                }).sort(function(a, b) { return b.count - a.count; }).slice(0, 3);
                return '<div class="card rounded-xl p-5"><h3 class="font-semibold text-white mb-3">Top Performers</h3><div class="space-y-2">' + (ranked.length > 0 ? ranked.map(function(x, i) {
                  return '<div class="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg"><div class="w-8 h-8 rounded-full flex items-center justify-center ' + (i === 0 ? 'bg-amber-500 text-black' : i === 1 ? 'bg-gray-400 text-black' : 'bg-amber-700 text-white') + ' font-bold">' + (i + 1) + '</div><div class="flex-1"><p class="text-sm text-white">' + x.crew.lead + '</p><p class="text-xs text-slate-400">' + x.crew.name + '</p></div><div class="text-right"><p class="text-lg font-bold text-white">' + x.count + '</p><p class="text-xs text-slate-400">inspections</p></div></div>';
                }).join('') : '<p class="text-slate-400 text-sm text-center py-4">No inspections logged yet</p>') + '</div></div>';
              })() +
            '</div>';
          }

          function renderPredictiveAnalytics() {
            const project = state.currentProject;
            const rate = avgInstallRate(project);
            const daysRemaining = estimateDaysRemaining(project);
            const projectedCompletion = (daysRemaining !== null && daysRemaining > 0)
              ? new Date(Date.now() + daysRemaining * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
              : null;
            const targetRate = project?.dailyTarget || 35;

            // Rule-based checks against real data instead of hardcoded
            // "On Track"/"Weather Alert" cards and invented recommendations
            // (the old copy referenced a "Zone C" that doesn't exist
            // anywhere else in this app).
            const risks = [];
            if (rate === null) {
              risks.push({ level: 'slate', title: 'Not Enough Data', detail: 'Log a few days of production to get a real pace estimate.' });
            } else if (rate < targetRate * 0.85) {
              risks.push({ level: 'amber', title: 'Behind Target Pace', detail: 'Averaging ' + rate.toFixed(1) + ' piles/day vs a ' + targetRate + '/day target.' });
            } else {
              risks.push({ level: 'green', title: 'On Track', detail: 'Averaging ' + rate.toFixed(1) + ' piles/day against a ' + targetRate + '/day target.' });
            }
            const totalInsp = (project?.passedInspections || 0) + (project?.failedInspections || 0);
            const failRate = totalInsp > 0 ? Math.round(((project.failedInspections || 0) / totalInsp) * 100) : null;
            if (failRate !== null && failRate > 15) {
              risks.push({ level: 'amber', title: 'Elevated Fail Rate', detail: failRate + '% of inspections are failing on this project - worth a closer look.' });
            }
            if (state.predictiveWeather === null) {
              risks.push({ level: 'slate', title: 'Loading Forecast…', detail: '' });
            } else if (state.predictiveWeather && state.predictiveWeather.daily) {
              const probs = state.predictiveWeather.daily.precipitation_probability_max || [];
              const dates = state.predictiveWeather.daily.time || [];
              const badIdx = probs.findIndex(function(p) { return p >= 60; });
              if (badIdx >= 0 && dates[badIdx]) {
                const d = new Date(dates[badIdx] + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long' });
                risks.push({ level: 'amber', title: 'Weather Risk', detail: probs[badIdx] + '% chance of rain ' + d + ' - potential install delay.' });
              }
            }
            const dotColor = { green: 'bg-green-500', amber: 'bg-amber-500', slate: 'bg-slate-500' };
            const cardBg = { green: 'bg-green-500/10 border-green-500/20', amber: 'bg-amber-500/10 border-amber-500/20', slate: 'bg-slate-500/10 border-slate-500/20' };

            return '<div class="space-y-6 stagger-children">' +
              '<div class="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-5 text-white"><div class="flex items-center gap-2 mb-2">' + icon('brain', 'w-5 h-5') + '<h3 class="font-semibold">Schedule Projection</h3></div><p class="text-sm text-indigo-200 mb-3">Based on actual production logged so far</p>' +
              '<div class="bg-white/10 rounded-xl p-4"><p class="text-xs text-indigo-200">Estimated Completion</p><p class="text-2xl font-bold">' + (projectedCompletion || 'Not enough data yet') + '</p><p class="text-xs text-indigo-200 mt-1">' + (daysRemaining === null ? 'Log production entries to get an estimate' : daysRemaining === 0 ? 'Complete' : daysRemaining + ' working days remaining (est.)') + '</p></div></div>' +
              '<div class="card rounded-xl p-5"><h3 class="font-semibold text-white mb-3">Risk Assessment</h3><div class="space-y-3">' +
              risks.map(function(r) {
                return '<div class="flex items-center gap-3 p-3 ' + (cardBg[r.level] || cardBg.slate) + ' border rounded-lg"><div class="w-2 h-2 rounded-full ' + (dotColor[r.level] || dotColor.slate) + '"></div><div class="flex-1"><p class="text-sm text-white">' + r.title + '</p><p class="text-xs text-slate-400">' + r.detail + '</p></div></div>';
              }).join('') +
              '</div></div>' +
            '</div>';
          }

          function setAnalyticsTab(tab) {
            state.analyticsTab = tab;
            render();
            // AI Predictions' weather risk needs a real forecast - fetch it
            // once when the tab is first opened (fetchWeatherData has its
            // own 30-minute cache) and re-render when it lands, rather than
            // blocking the tab switch on a network round trip.
            if (tab === 'predictive' && state.predictiveWeather === null) {
              fetchWeatherData().then(function(w) { state.predictiveWeather = w || false; render(); });
            }
          }

          // REPORTS - FULL IMPLEMENTATION WITH WORKING PDF GENERATION
          function renderReports() {
            // Glen's request: a Punch List report that always lists every
            // item in full detail (number, status, priority, location,
            // assignedTo, dates, notes, both photo sets) with status
            // filtering done via toggle chips rather than a date range -
            // this list isn't scoped to a time window like the other
            // reports, it's scoped to status. "All Statuses" is both a
            // Replaced the segmented-bar version (Option 1 from the
            // mockups) after Glen tried it for real and flagged exactly
            // the ambiguity that design risked: a row of pills that are
            // ALL lit by default reads as "pick one," not "everything
            // checked, click to exclude one" - there's no visual cue a
            // highlighted pill means "included" rather than "available to
            // select." Checkboxes carry that meaning on their own (checked
            // = included in the report, the universal filter convention),
            // so there's nothing to learn. "Select all" is a plain text
            // button, deliberately NOT styled as a fourth option in the
            // same group, so it can't be mistaken for a status toggle the
            // way the old "All" segment was.
            const punchSel = state.reportOptions.punchStatuses;
            const punchAllOn = punchSel.open && punchSel.in_progress && punchSel.resolved;
            const punchCheckbox = function(key, label) {
              return '<label class="flex items-center gap-2.5 text-sm text-slate-200 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 cursor-pointer transition-colors">' +
                '<input type="checkbox" ' + (punchSel[key] ? 'checked' : '') + ' onchange="setPunchReportStatus(\\'' + key + '\\', this.checked)" class="rounded border-slate-600 bg-slate-800 text-teal-500 focus:ring-teal-500">' +
                label +
              '</label>';
            };
            const punchCheckboxGroup = '<div class="flex flex-col gap-2 mb-4">' +
              punchCheckbox('open', 'Open') +
              punchCheckbox('in_progress', 'In Progress') +
              punchCheckbox('resolved', 'Resolved') +
            '</div>';
            // Refusal Report status + method filters - same checkbox
            // pattern as the Punch List's above. Glen: "I'd like to be
            // able to toggle any combination of refusals for the refusal
            // report." Status checkboxes are fixed, known keys (open /
            // redesign_required / resolved - a Refusal's own three
            // states), so they're safe to put straight into onclick like
            // the punch list's are. The method sub-filter (only shown
            // once Resolved is checked AND the project has methods
            // configured) is index-based instead, same reasoning as the
            // Pile Map's method filter and the swatch picker - a method's
            // own text never goes into onclick markup.
            const refusalSel = state.reportOptions.refusalStatuses;
            const refusalAllOn = refusalSel.open && refusalSel.redesign_required && refusalSel.resolved;
            const refusalCheckbox = function(key, label) {
              return '<label class="flex items-center gap-2.5 text-sm text-slate-200 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 cursor-pointer transition-colors">' +
                '<input type="checkbox" ' + (refusalSel[key] ? 'checked' : '') + ' onchange="setRefusalReportStatus(\\'' + key + '\\', this.checked)" class="rounded border-slate-600 bg-slate-800 text-orange-500 focus:ring-orange-500">' +
                label +
              '</label>';
            };
            const refusalCheckboxGroup = '<div class="flex flex-col gap-2 mb-2">' +
              refusalCheckbox('open', 'Open') +
              refusalCheckbox('redesign_required', 'Redesign Required') +
              refusalCheckbox('resolved', 'Resolved') +
            '</div>';
            const refusalReportMethods = remediationMethodsFor(state.currentProject);
            const refusalMethodsOff = state.reportOptions.refusalMethodsOff || {};
            const refusalMethodGroup = (!refusalSel.resolved || refusalReportMethods.length === 0) ? '' :
              '<div class="flex flex-wrap gap-1.5 mb-3 pl-1">' + refusalReportMethods.map(function(m, idx) {
                const on = !refusalMethodsOff[idx];
                return '<button onclick="toggleRefusalReportMethod(' + idx + ')" class="text-xs px-2 py-1 rounded-full border ' + (on ? 'border-orange-500/50 bg-orange-500/10 text-orange-300' : 'border-slate-700 bg-slate-800/50 text-slate-500') + '">' + escapeHtml(m) + '</button>';
              }).join('') + '</div>';
            return '<div class="space-y-6 animate-fade-in">' +
              '<div class="flex items-center justify-between"><div><h1 class="font-display text-2xl font-bold text-white">Reports</h1><p class="text-slate-400">Generate and export reports</p></div></div>' +
              '<p class="text-xs text-slate-500 flex items-center gap-1.5 -mt-3"><span class="w-1.5 h-1.5 rounded-full bg-green-400 inline-block"></span> on a calendar below marks a day with data already recorded</p>' +
              '<div class="card rounded-xl p-5">' +
                '<div class="flex items-center gap-3 mb-4">' + icon('layers', 'w-8 h-8 text-indigo-400') + '<div><h3 class="font-display font-semibold text-white">Portfolio Report</h3><p class="text-xs text-slate-400">Company-wide rollup across every active project, as of right now</p></div></div>' +
                '<button onclick="generatePortfolioReport()" class="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('download', 'w-4 h-4') + ' Export PDF</button>' +
              '</div>' +
              '<div class="grid md:grid-cols-3 gap-4 stagger-children">' +
                '<div class="card rounded-xl p-5">' +
                  '<div class="flex items-center gap-3 mb-4">' + icon('file-text', 'w-8 h-8 text-amber-400') + '<div><h3 class="font-display font-semibold text-white">Daily Report</h3><p class="text-xs text-slate-400">Production summary</p></div></div>' +
                  '<div class="mb-3">' + calendarField('reportDates.daily') + '</div>' +
                  '<button onclick="generateDailyReport()" class="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('download', 'w-4 h-4') + ' Export PDF</button>' +
                '</div>' +
                '<div class="card rounded-xl p-5">' +
                  '<div class="flex items-center gap-3 mb-4">' + icon('calendar', 'w-8 h-8 text-blue-400') + '<div><h3 class="font-display font-semibold text-white">Weekly Report</h3><p class="text-xs text-slate-400">7-day analysis</p></div></div>' +
                  '<div class="mb-3">' + calendarField('reportDates.weekly') + '</div>' +
                  '<label class="flex items-center gap-2 mb-3 text-xs text-slate-300"><input type="checkbox" ' + (state.reportOptions.weeklyPhotos ? 'checked' : '') + ' onchange="state.reportOptions.weeklyPhotos=this.checked" class="rounded border-slate-600 bg-slate-800 text-blue-500 focus:ring-blue-500"> Include photos from this week</label>' +
                  '<button onclick="generateWeeklyReport()" class="w-full py-2.5 bg-blue-500 hover:bg-blue-400 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('download', 'w-4 h-4') + ' Export PDF</button>' +
                '</div>' +
                '<div class="card rounded-xl p-5">' +
                  '<div class="flex items-center gap-3 mb-4">' + icon('bar-chart', 'w-8 h-8 text-green-400') + '<div><h3 class="font-display font-semibold text-white">Monthly Report</h3><p class="text-xs text-slate-400">Full month analysis</p></div></div>' +
                  '<div class="mb-3">' + calendarField('reportDates.monthly') + '</div>' +
                  '<label class="flex items-center gap-2 mb-3 text-xs text-slate-300"><input type="checkbox" ' + (state.reportOptions.monthlyPhotos ? 'checked' : '') + ' onchange="state.reportOptions.monthlyPhotos=this.checked" class="rounded border-slate-600 bg-slate-800 text-green-500 focus:ring-green-500"> Include photos from this month</label>' +
                  '<button onclick="generateMonthlyReport()" class="w-full py-2.5 bg-green-500 hover:bg-green-400 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('download', 'w-4 h-4') + ' Export PDF</button>' +
                '</div>' +
              '</div>' +
              '<div class="grid md:grid-cols-3 gap-4">' +
                '<div class="card rounded-xl p-5">' +
                  '<div class="flex items-center gap-3 mb-4">' + icon('clipboard-check', 'w-8 h-8 text-purple-400') + '<div><h3 class="font-display font-semibold text-white">QC Report</h3><p class="text-xs text-slate-400">Inspection summary</p></div></div>' +
                  '<div class="grid grid-cols-2 gap-2 mb-3">' +
                    '<div><label class="text-xs text-slate-400 mb-1 block">Start</label>' + calendarField('reportDates.qcStart') + '</div>' +
                    '<div><label class="text-xs text-slate-400 mb-1 block">End</label>' + calendarField('reportDates.qcEnd') + '</div>' +
                  '</div>' +
                  '<button onclick="generateQCReport()" class="w-full py-2.5 bg-purple-500 hover:bg-purple-400 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('download', 'w-4 h-4') + ' Export PDF</button>' +
                '</div>' +
                '<div class="card rounded-xl p-5">' +
                  '<div class="flex items-center gap-3 mb-4">' + icon('map', 'w-8 h-8 text-cyan-400') + '<div><h3 class="font-display font-semibold text-white">Pile Status Report</h3><p class="text-xs text-slate-400">Current status map</p></div></div>' +
                  '<button onclick="generatePileStatusReport()" class="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('download', 'w-4 h-4') + ' Export PDF</button>' +
                '</div>' +
                '<div class="card rounded-xl p-5">' +
                  '<div class="flex items-center gap-3 mb-4">' + icon('alert-triangle', 'w-8 h-8 text-orange-400') + '<div><h3 class="font-display font-semibold text-white">Refusal Report</h3><p class="text-xs text-slate-400">Refusal analysis</p></div></div>' +
                  '<div class="grid grid-cols-2 gap-2 mb-3">' +
                    '<div><label class="text-xs text-slate-400 mb-1 block">Start</label>' + calendarField('reportDates.refusalStart') + '</div>' +
                    '<div><label class="text-xs text-slate-400 mb-1 block">End</label>' + calendarField('reportDates.refusalEnd') + '</div>' +
                  '</div>' +
                  '<div class="flex items-center justify-between mb-2"><label class="text-xs text-slate-400">Include</label>' + (refusalAllOn ? '' : '<button onclick="setRefusalReportStatusAll()" class="text-xs font-medium text-orange-400 hover:text-orange-300">Select all</button>') + '</div>' +
                  refusalCheckboxGroup +
                  refusalMethodGroup +
                  '<button onclick="generateRefusalReport()" class="w-full py-2.5 bg-orange-500 hover:bg-orange-400 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('download', 'w-4 h-4') + ' Export PDF</button>' +
                '</div>' +
              '</div>' +
              '<div class="card rounded-xl p-5">' +
                '<div class="flex items-center gap-3 mb-4">' + icon('layout-grid', 'w-8 h-8 text-purple-400') + '<div><h3 class="font-display font-semibold text-white">Module Report</h3><p class="text-xs text-slate-400">Reconciliation + row status</p></div></div>' +
                '<button onclick="generateModuleReport()" class="w-full py-2.5 bg-purple-500 hover:bg-purple-400 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('download', 'w-4 h-4') + ' Export PDF</button>' +
              '</div>' +
              '<div class="card rounded-xl p-5">' +
                '<div class="flex items-center gap-3 mb-4">' + icon('list-checks', 'w-8 h-8 text-teal-400') + '<div><h3 class="font-display font-semibold text-white">Punch List Report</h3><p class="text-xs text-slate-400">Every item, fully detailed and numbered</p></div></div>' +
                '<div class="flex items-center justify-between mb-2"><label class="text-xs text-slate-400">Include statuses</label>' + (punchAllOn ? '' : '<button onclick="setPunchReportStatusAll()" class="text-xs font-medium text-teal-400 hover:text-teal-300">Select all</button>') + '</div>' +
                punchCheckboxGroup +
                '<button onclick="generatePunchListReport()" class="w-full py-2.5 bg-teal-500 hover:bg-teal-400 text-black rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('download', 'w-4 h-4') + ' Export PDF</button>' +
              '</div>' +
              '<div class="card rounded-xl p-5">' +
                '<div class="flex items-center gap-3 mb-4">' + icon('table', 'w-8 h-8 text-slate-400') + '<div><h3 class="font-display font-semibold text-white">Data Export</h3><p class="text-xs text-slate-400">Raw data as CSV, for Excel or Sheets</p></div></div>' +
                '<div class="grid md:grid-cols-2 lg:grid-cols-4 gap-3">' +
                  '<button onclick="exportProductionCSV()" class="w-full py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('download', 'w-4 h-4') + ' Production Log</button>' +
                  '<button onclick="exportInspectionsCSV()" class="w-full py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('download', 'w-4 h-4') + ' Inspections</button>' +
                  '<button onclick="exportRefusalsCSV()" class="w-full py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('download', 'w-4 h-4') + ' Refusals</button>' +
                  '<button onclick="exportModuleSerialsCSV()" class="w-full py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('download', 'w-4 h-4') + ' Module Serials</button>' +
                '</div>' +
              '</div>' +
            '</div>';
          }

          // DATA EXPORT (CSV)
          // Separate from the five formatted PDF-style reports above - these
          // hand back the raw rows so they can be dropped into Excel/Sheets
          // for further analysis instead of a print-formatted document.
          function csvEscape(v) {
            if (v === null || v === undefined) return '';
            const s = String(v);
            return /[",\\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
          }
          function toCSV(rows, headers) {
            const lines = [headers.join(',')];
            rows.forEach(function(r) { lines.push(headers.map(function(h) { return csvEscape(r[h]); }).join(',')); });
            return lines.join('\\n');
          }
          function downloadCSV(filename, csvString) {
            const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }
          function exportFilePrefix() {
            return (state.currentProject?.name || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
          }
          function exportProductionCSV() {
            const rows = state.production.map(function(p) {
              return { date: p.date, piles: p.piles, tables: p.tables || 0, modules: p.modules || 0, crew: p.crew || '', user: p.user || '', notes: p.notes || '' };
            });
            downloadCSV(exportFilePrefix() + '-production-log.csv', toCSV(rows, ['date', 'piles', 'tables', 'modules', 'crew', 'user', 'notes']));
          }
          function exportInspectionsCSV() {
            const rows = state.inspections.map(function(i) {
              return { pileId: i.pileId, status: i.status, date: localDateStr(i.timestamp), user: i.user, depth: i.depth ?? '', plumbNS: i.plumbNS ?? '', plumbEW: i.plumbEW ?? '', failReason: i.failReason || '' };
            });
            downloadCSV(exportFilePrefix() + '-inspections.csv', toCSV(rows, ['pileId', 'status', 'date', 'user', 'depth', 'plumbNS', 'plumbEW', 'failReason']));
          }
          // Pulls the per-pile readings bulk-imported via the QA/QC CSV
          // import (see parseQaqcCsvText) back out of a Refusal's single
          // notes string into their own columns, for the CSV export only.
          // parseQaqcCsvText folds Drive time/Predrilled depth/Stickup/
          // Plumb N-S/Plumb E-W/Final interval into notes (in that order,
          // joined by \\u2014) because the Refusal model has no columns of
          // its own for them - that's fine for the on-screen notes field,
          // but it buries real numbers inside one text blob for anyone
          // trying to sort/filter/pivot the export in Excel or Sheets. A
          // manually-logged refusal's free-text notes won't match any of
          // these label patterns, so they pass through untouched into the
          // comments column.
          function parseRefusalNotesForExport(notes) {
            const out = { driveTime: '', predrilledDepthFt: '', stickupHeightIn: '', plumbNS: '', plumbEW: '', finalIntervalIn: '', comments: '' };
            if (!notes) return out;
            const parts = String(notes).split(' \\u2014 ');
            const leftover = [];
            parts.forEach(function(part) {
              let m;
              if ((m = part.match(/^Drive time: (.+)$/))) { out.driveTime = m[1]; }
              else if ((m = part.match(/^Predrilled depth: ([\\d.]+) ft$/))) { out.predrilledDepthFt = m[1]; }
              else if ((m = part.match(/^Stickup: ([\\d.]+) in$/))) { out.stickupHeightIn = m[1]; }
              else if ((m = part.match(/^Plumb N-S: ([\\d.]+)\\u00b0$/))) { out.plumbNS = m[1]; }
              else if ((m = part.match(/^Plumb E-W: ([\\d.]+)\\u00b0$/))) { out.plumbEW = m[1]; }
              else if ((m = part.match(/^Final interval: ([\\d.]+) in$/))) { out.finalIntervalIn = m[1]; }
              else { leftover.push(part); }
            });
            out.comments = leftover.join(' \\u2014 ');
            return out;
          }
          function exportRefusalsCSV() {
            const rows = state.refusals.map(function(r) {
              const parsed = parseRefusalNotesForExport(r.notes);
              return {
                pileId: r.pileId, reason: r.reason, date: localDateStr(r.timestamp), user: r.user,
                targetDepth: r.targetDepth, achievedDepth: r.achievedDepth ?? '',
                stickupHeightIn: parsed.stickupHeightIn, plumbNS: parsed.plumbNS, plumbEW: parsed.plumbEW,
                finalIntervalIn: parsed.finalIntervalIn, driveTime: parsed.driveTime, predrilledDepthFt: parsed.predrilledDepthFt,
                comments: parsed.comments
              };
            });
            downloadCSV(exportFilePrefix() + '-refusals.csv', toCSV(rows, ['pileId', 'reason', 'date', 'user', 'targetDepth', 'achievedDepth', 'stickupHeightIn', 'plumbNS', 'plumbEW', 'finalIntervalIn', 'driveTime', 'predrilledDepthFt', 'comments']));
          }
          // Just row + serial, one line per installed module, in scan
          // position order within each row - deliberately NOT the same
          // shape as the Module Report PDF (which stays at the row/count
          // level): this is the raw list for whoever wants to pivot/filter
          // every individual barcode in Excel or Sheets, same as the three
          // CSV exports above.
          function exportModuleSerialsCSV() {
            const rows = state.moduleRows.slice().sort(function(a, b) { return (a.rowId + '').localeCompare(b.rowId + '', undefined, { numeric: true }); });
            const out = [];
            rows.forEach(function(r) {
              (r.slots || []).slice().sort(function(a, b) { return (a.position || 0) - (b.position || 0); }).forEach(function(s) {
                if (!s.barcode) return;
                out.push({ row: r.rowId, serial: s.barcode });
              });
            });
            downloadCSV(exportFilePrefix() + '-module-serials.csv', toCSV(out, ['row', 'serial']));
          }

          // WEATHER API INTEGRATION
          let weatherCache = null;
          let weatherCacheTime = 0;
          let weatherCacheKey = null;

          // Was hardcoded to Phoenix, AZ regardless of which project was
          // open. Projects can now carry their own latitude/longitude
          // (set in Settings); this uses those when present and falls back
          // to the same Phoenix default otherwise. The cache is keyed by
          // coordinates so switching to a project at a different location
          // doesn't keep serving a stale forecast for the previous one.
          async function fetchWeatherData() {
            const lat = state.currentProject?.latitude ?? 33.4484;
            const lon = state.currentProject?.longitude ?? -112.0740;
            const cacheKey = lat + ',' + lon;
            if (weatherCache && weatherCacheKey === cacheKey && (Date.now() - weatherCacheTime) < 1800000) {
              return weatherCache;
            }
            try {
              const response = await fetch(
                'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
                '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,uv_index' +
                '&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,precipitation_probability_max' +
                '&temperature_unit=fahrenheit&wind_speed_unit=mph' +
                '&timezone=auto&forecast_days=7'
              );
              const data = await response.json();
              weatherCache = data;
              weatherCacheTime = Date.now();
              weatherCacheKey = cacheKey;
              return data;
            } catch (error) {
              console.error('Weather API error:', error);
              return null;
            }
          }

          // Daily Report for any past date always showed "Historical data
          // not available" - generateDailyReport() only ever called the
          // forecast endpoint above, and gated it on isToday, so a report
          // for yesterday (or any earlier date) never even tried to fetch
          // anything. Open-Meteo's separate archive endpoint holds actual
          // recorded (ERA5 reanalysis) weather for any past date at the
          // same lat/lon, no API key needed - this just wasn't wired up.
          // Cached per lat/lon/date since a report for the same date can be
          // regenerated more than once in a session.
          const historicalWeatherCache = {};
          async function fetchHistoricalWeatherData(lat, lon, dateStr) {
            const cacheKey = lat + ',' + lon + ',' + dateStr;
            if (historicalWeatherCache[cacheKey]) return historicalWeatherCache[cacheKey];
            try {
              const response = await fetch(
                'https://archive-api.open-meteo.com/v1/archive?latitude=' + lat + '&longitude=' + lon +
                '&start_date=' + dateStr + '&end_date=' + dateStr +
                '&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,relative_humidity_2m_mean' +
                '&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto'
              );
              const data = await response.json();
              if (data.error || !data.daily || !Array.isArray(data.daily.weather_code) || data.daily.weather_code.length === 0) return null;
              const result = {
                weatherCode: data.daily.weather_code[0],
                tempMax: data.daily.temperature_2m_max?.[0] ?? null,
                tempMin: data.daily.temperature_2m_min?.[0] ?? null,
                windSpeedMax: data.daily.wind_speed_10m_max?.[0] ?? null,
                // Not every archive response includes this field (older
                // dates / some locations) - humidity just shows "-" when
                // it's missing rather than treating the whole call as failed.
                humidityMean: data.daily.relative_humidity_2m_mean?.[0] ?? null,
              };
              historicalWeatherCache[cacheKey] = result;
              return result;
            } catch (error) {
              console.error('Historical weather API error:', error);
              return null;
            }
          }

          function getWeatherIcon(code) {
            const icons = {
              0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
              45: '🌫️', 48: '🌫️',
              51: '🌦️', 53: '🌦️', 55: '🌧️',
              61: '🌧️', 63: '🌧️', 65: '🌧️',
              71: '🌨️', 73: '🌨️', 75: '🌨️',
              80: '🌦️', 81: '🌧️', 82: '⛈️',
              95: '⛈️', 96: '⛈️', 99: '⛈️'
            };
            return icons[code] || '☀️';
          }
          // Print-safe stand-in for getWeatherIcon(), used only inside the
          // generated PDF reports (Daily/Weekly). Emoji look fine on screen
          // but Chrome/Edge's Print-to-PDF path - Windows especially -
          // regularly fails to embed the color emoji font and substitutes a
          // symbol/dingbat font instead, which is why weather icons were
          // showing up as garbled "Wingdings" characters or blank boxes on
          // downloaded reports. Plain inline SVG has no font dependency, so
          // it prints identically everywhere. Six shapes cover every Open-
          // Meteo weather code the app uses; unknown codes fall back to sun.
          function weatherIconSvg(code, opts) {
            const size = (opts && opts.size) || 40;
            const color = (opts && opts.color) || '#f59e0b';
            const cloudColor = (opts && opts.cloudColor) || '#94a3b8';
            const wrap = function(inner) {
              return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
            };
            const sun = '<circle cx="12" cy="12" r="4.5" fill="' + color + '"/>' +
              [0, 45, 90, 135, 180, 225, 270, 315].map(function(deg) {
                const r1 = 8, r2 = 10.5;
                const rad = deg * Math.PI / 180;
                const x1 = 12 + r1 * Math.cos(rad), y1 = 12 + r1 * Math.sin(rad);
                const x2 = 12 + r2 * Math.cos(rad), y2 = 12 + r2 * Math.sin(rad);
                return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + color + '" stroke-width="1.6" stroke-linecap="round"/>';
              }).join('');
            const cloud = '<path d="M6.5 18a3.5 3.5 0 0 1-.5-6.96A4.5 4.5 0 0 1 14.5 9.5a3.5 3.5 0 0 1 2 6.4A3 3 0 0 1 15.5 18h-9z" fill="' + cloudColor + '"/>';
            const smallSun = '<circle cx="8" cy="8" r="3" fill="' + color + '"/>';
            const fogLines = [15, 18, 21].map(function(y) { return '<line x1="5" y1="' + y + '" x2="19" y2="' + y + '" stroke="' + cloudColor + '" stroke-width="1.5" stroke-linecap="round"/>'; }).join('');
            const rainDrops = [8, 12, 16].map(function(x) { return '<line x1="' + x + '" y1="18" x2="' + (x - 1) + '" y2="21.5" stroke="' + color + '" stroke-width="1.6" stroke-linecap="round"/>'; }).join('');
            const snowDots = [8, 12, 16].map(function(x) { return '<circle cx="' + x + '" cy="19.5" r="1.1" fill="' + cloudColor + '"/>'; }).join('');
            const bolt = '<path d="M13 15.5h-3l1.5-4.5L9 12.5h3l-1.5 4.5L13 15.5z" fill="' + color + '"/>';
            const shapes = {
              0: wrap(sun), 1: wrap(smallSun + cloud),
              2: wrap(smallSun + cloud), 3: wrap(cloud),
              45: wrap(cloud + fogLines), 48: wrap(cloud + fogLines),
              51: wrap(cloud + rainDrops), 53: wrap(cloud + rainDrops), 55: wrap(cloud + rainDrops),
              61: wrap(cloud + rainDrops), 63: wrap(cloud + rainDrops), 65: wrap(cloud + rainDrops),
              71: wrap(cloud + snowDots), 73: wrap(cloud + snowDots), 75: wrap(cloud + snowDots),
              80: wrap(cloud + rainDrops), 81: wrap(cloud + rainDrops),
              82: wrap(cloud + bolt), 95: wrap(cloud + bolt), 96: wrap(cloud + bolt), 99: wrap(cloud + bolt),
            };
            return shapes[code] || wrap(sun);
          }
          
          function getWeatherDescription(code) {
            const descriptions = {
              0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
              45: 'Fog', 48: 'Depositing rime fog',
              51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
              61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
              71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow',
              80: 'Slight showers', 81: 'Moderate showers', 82: 'Violent showers',
              95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail'
            };
            return descriptions[code] || 'Clear';
          }

          // REPORT CHART HELPERS - small inline-styled HTML bar charts shared
          // by the QC, Pile Status, and Refusal reports below. Plain
          // flex/div bars rather than SVG or canvas: they render exactly
          // the same in the on-screen print preview and in the PDF the
          // browser's print dialog produces, with no library dependency.
          // Status colors (pass/fail/refusal/pending) match the palette
          // already used everywhere else in the app (Pile Map, badges) -
          // reports should look like they belong to the same product.
          // REPORT_CATEGORICAL is a separate fixed-order set (used for
          // fail-reason / refusal-reason / pile-type / zone breakdowns) so
          // those never collide visually with the status colors.
          const REPORT_STATUS_COLORS = { pass: '#22c55e', fail: '#ef4444', refusal: '#f97316', redesign: '#a855f7', resolved: '#06b6d4', pending: '#94a3b8' };
          const REPORT_CATEGORICAL = ['#2a78d6', '#1baf7a', '#eda100', '#e87ba4', '#4a3aa7', '#94a3b8'];
          function reportColorFor(index) { return REPORT_CATEGORICAL[index % REPORT_CATEGORICAL.length]; }
          // A single horizontal bar split into proportional colored
          // segments (e.g. Passed/Failed/Refusal/Pending out of all
          // piles), with a legend row underneath. segments: [{label,
          // value, color}]. A segment's own %-label only renders when
          // it's wide enough to hold it without crowding its neighbors.
          // Just the bar itself (no legend) - used inline where many small
          // bars appear in a list (e.g. one per zone) and repeating a full
          // legend under each would be noise. showLabels defaults on; pass
          // false for a compact bar too narrow for in-bar %s to matter.
          function reportMiniBar(segments, heightPx, showLabels) {
            const height = heightPx || 22;
            const total = segments.reduce(function(s, x) { return s + x.value; }, 0);
            const visible = segments.filter(function(s) { return s.value > 0; });
            if (total <= 0 || visible.length === 0) return '<div style="height:' + height + 'px;border-radius:' + Math.round(height / 4) + 'px;background:#e2e8f0;"></div>';
            return '<div style="display:flex;height:' + height + 'px;border-radius:' + Math.round(height / 4) + 'px;overflow:hidden;background:#e2e8f0;">' +
                visible.map(function(s, i) {
                  const pct = (s.value / total) * 100;
                  const showLabel = showLabels !== false && pct >= 12 && height >= 18;
                  const marginRight = i < visible.length - 1 ? '2px' : '0';
                  return '<div style="flex:0 0 ' + pct.toFixed(2) + '%;background:' + s.color + ';margin-right:' + marginRight + ';display:flex;align-items:center;justify-content:center;">' +
                    (showLabel ? '<span style="color:#fff;font-size:10px;font-weight:700;">' + Math.round(pct) + '%</span>' : '') +
                  '</div>';
                }).join('') +
              '</div>';
          }
          // The full version: the bar above plus a legend row underneath
          // (color dot, label, count, share) - the primary chart for a
          // report's headline status breakdown.
          function reportStackedBar(segments) {
            const total = segments.reduce(function(s, x) { return s + x.value; }, 0);
            const legend = '<div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:10px;">' +
              segments.map(function(s) {
                const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
                return '<div style="display:flex;align-items:center;gap:6px;font-size:11px;color:#475569;"><span style="width:10px;height:10px;border-radius:2px;background:' + s.color + ';display:inline-block;"></span>' + s.label + ': <strong style="color:#1e293b;">' + s.value + '</strong> (' + pct + '%)</div>';
              }).join('') +
            '</div>';
            return reportMiniBar(segments) + legend;
          }
          // A ranked list of horizontal bars, all scaled against the same
          // max so lengths are directly comparable (not each normalized to
          // its own 100%). rows: [{label, value, color, sub?}]; sub is an
          // optional secondary note shown after the value (e.g. a percent).
          function reportBarList(rows, emptyText) {
            const real = rows.filter(function(r) { return r.value > 0; });
            if (real.length === 0) return '<p style="color:#94a3b8;font-size:12px;">' + (emptyText || 'No data yet.') + '</p>';
            const max = real.reduce(function(m, r) { return Math.max(m, r.value); }, 0) || 1;
            return '<div style="display:flex;flex-direction:column;gap:10px;">' +
              real.map(function(r) {
                const pct = (r.value / max) * 100;
                return '<div style="display:flex;align-items:center;gap:10px;">' +
                  '<div style="width:120px;font-size:12px;color:#475569;text-align:right;flex-shrink:0;text-transform:capitalize;">' + r.label + '</div>' +
                  '<div style="flex:1;background:#f1f5f9;border-radius:4px;height:18px;">' +
                    '<div style="width:' + pct.toFixed(1) + '%;height:100%;background:' + r.color + ';border-radius:4px;"></div>' +
                  '</div>' +
                  '<div style="width:80px;font-size:12px;color:#1e293b;font-weight:600;flex-shrink:0;">' + r.value + (r.sub ? ' <span style="color:#94a3b8;font-weight:400;">(' + r.sub + ')</span>' : '') + '</div>' +
                '</div>';
              }).join('') +
            '</div>';
          }
          // "Needs Attention" callout - the thing every report was missing:
          // a place that surfaces exceptions instead of making a reader
          // find them by scanning every table. items: an array of plain-
          // text strings, already worded as complete sentences. Renders
          // nothing when there's nothing to flag - an empty box would just
          // repeat what the rest of the report already implies (all clear).
          function reportAttentionHtml(items) {
            if (!items || items.length === 0) return '';
            return '<div style="background:#fef2f2;border:1px solid #fecaca;border-left:4px solid #ef4444;border-radius:8px;padding:16px 20px;margin-bottom:25px;">' +
              '<div style="font-size:13px;font-weight:700;color:#991b1b;margin-bottom:8px;">&#9888; Needs Attention</div>' +
              '<ul style="margin:0;padding-left:18px;">' +
                items.map(function(it) { return '<li style="font-size:12.5px;color:#7f1d1d;line-height:1.7;">' + it + '</li>'; }).join('') +
              '</ul>' +
            '</div>';
          }
          // Open RFIs/Submittals/Punch items, flagged the same way the
          // Active Projects table on the Company Dashboard already flags
          // them (a blocking RFI, an overdue submittal or punch item) - that
          // data (project.rfis/submittals/punchItems, pre-filtered to
          // "still open" by /api/settings) already drives a red highlight
          // there, but no generated report ever mentioned it. Used by every
          // single-project report's attention section, plus the Portfolio
          // Report rolls this up across every project.
          function projectAttentionItems(project) {
            if (!project) return [];
            const now = Date.now();
            const items = [];
            (project.rfis || []).filter(function(r) { return r.blocking; }).forEach(function(r) {
              items.push('RFI ' + r.number + ' (' + r.subject + ') is marked blocking and still open &mdash; ' + daysElapsedSince(r.createdAt) + ' days.');
            });
            (project.submittals || []).filter(function(s) { return s.dueDate && parseLocalDate(s.dueDate).getTime() < now; }).forEach(function(s) {
              items.push('Submittal ' + s.number + ' (' + s.specSection + ') is overdue &mdash; was due ' + formatDate(s.dueDate) + '.');
            });
            (project.punchItems || []).filter(function(p) { return p.dueDate && parseLocalDate(p.dueDate).getTime() < now; }).forEach(function(p) {
              items.push('Punch item overdue: ' + p.description + (p.location ? ' (' + p.location + ')' : '') + '.');
            });
            return items;
          }
          // The Pile Status, Refusal, and QC reports are specifically
          // about piles and refusals - Glen: "that has nothing to do with
          // refusals or piles, that should stay on the punch list report
          // and the daily/weekly/monthly" (about projectAttentionItems'
          // RFI/submittal/punch items showing up here). Those three
          // reports' Needs Attention box uses this instead: only
          // pile/refusal-level exceptions - open refusals, piles marked
          // Redesign Required, and failed inspections - never project-
          // level RFI/submittal/punch items. Not date-scoped, same as
          // projectAttentionItems and QC's own qcStuckFails below: this is
          // about what's outstanding right now, not what happened in a
          // selected range.
          function pileAttentionItems(project) {
            const items = [];
            const openRefusals = state.refusals.filter(function(r) { return (r.status || 'open') === 'open'; });
            const redesignPiles = state.refusals.filter(function(r) { return r.status === 'redesign_required'; });
            const failedInspections = state.inspections.filter(function(i) { return i.status === 'fail'; });
            if (openRefusals.length > 0) {
              items.push(openRefusals.length + ' pile' + (openRefusals.length === 1 ? ' has' : 's have') + ' an open refusal awaiting resolution: ' + openRefusals.slice(0, 5).map(function(r) { return r.pileId; }).join(', ') + (openRefusals.length > 5 ? ' (+' + (openRefusals.length - 5) + ' more)' : '') + '.');
            }
            if (redesignPiles.length > 0) {
              items.push(redesignPiles.length + ' pile' + (redesignPiles.length === 1 ? ' is' : 's are') + ' marked Redesign Required: ' + redesignPiles.slice(0, 5).map(function(r) { return r.pileId; }).join(', ') + (redesignPiles.length > 5 ? ' (+' + (redesignPiles.length - 5) + ' more)' : '') + '.');
            }
            if (failedInspections.length > 0) {
              items.push(failedInspections.length + ' pile' + (failedInspections.length === 1 ? '' : 's') + ' failed QC with no passing re-inspection on record: ' + failedInspections.slice(0, 5).map(function(i) { return i.pileId; }).join(', ') + (failedInspections.length > 5 ? ' (+' + (failedInspections.length - 5) + ' more)' : '') + '.');
            }
            return items;
          }
          // Richer schedule info for a report banner: current phase + %
          // complete and the real finish-date timing (scheduleTiming), next
          // to the on_track/at_risk/behind badge every report already
          // showed. A flat "BEHIND" badge with nothing behind it was the
          // single biggest thing standing between these reports and an
          // actual executive schedule update - this is the fix for every
          // report that has a project-banner.
          function reportScheduleBlockHtml(project) {
            if (!project) return '';
            const status = projectScheduleStatus(project.milestones);
            const phase = currentMilestonePhase(project.milestones);
            const timing = scheduleTiming(project);
            return '<div style="text-align:right;">' +
              '<div style="background:' + status.bg + ';color:' + status.fg + ';padding:7px 16px;border-radius:20px;font-size:12px;font-weight:700;text-transform:uppercase;display:inline-block;">' + status.label + '</div>' +
              (phase ? '<div style="font-size:12px;color:#cbd5e1;margin-top:6px;">' + phase.phase + ' &middot; ' + (phase.percentComplete || 0) + '%</div>' : '') +
              (timing ? '<div style="font-size:11px;color:' + timing.hex + ';margin-top:2px;">' + timing.text + '</div>' : '') +
            '</div>';
          }
          // Same schedule detail as reportScheduleBlockHtml, as a single
          // plain-text line - for the five reports (QC, Pile Status,
          // Refusal) whose header is a simple centered block rather than
          // the dark project-banner the other three use.
          function reportScheduleLineText(project) {
            if (!project) return '';
            const status = projectScheduleStatus(project.milestones);
            const phase = currentMilestonePhase(project.milestones);
            const timing = scheduleTiming(project);
            const parts = [status.label];
            if (phase) parts.push(phase.phase + ' (' + (phase.percentComplete || 0) + '%)');
            if (timing) parts.push(timing.text);
            return parts.join(' &middot; ');
          }
          // Kruger Energy header lockup for the four reports that use the
          // two-column report-header (Daily/Weekly/Monthly/Portfolio).
          // Option A from the branding review Glen picked: one plain mark
          // (not the full wordmark - a second full logo right next to a
          // text company name just repeats the same name twice) paired
          // with ONE title, "Kruger Energy" as a quiet subhead underneath
          // rather than a separate eyebrow label. Every report that used
          // to hand-roll its own company-name-then-h1 block now calls this
          // instead, so this fix lands once instead of four times with
          // four chances to drift apart later.
          function reportBrandHtml(title) {
            return '<div class="company-brand">' +
              '<img class="company-mark" src="/kruger-mark.png" alt="Kruger Energy">' +
              '<div class="company-info">' +
                '<h1>' + title + '</h1>' +
                '<div class="company-name">Kruger Energy</div>' +
              '</div>' +
            '</div>';
          }
          // Same lockup, re-flowed for the other five reports (QC, Pile
          // Status, Module, Refusal, Punch List), which use a single
          // centered masthead instead of the two-column report-header -
          // these never had any company branding at all (just a bare
          // title + subtitle), not the duplicate-name problem Option A
          // above was fixing, but going out branded on four reports and
          // unbranded on five looks worse than the thing Option A fixed.
          // Mark and "Kruger Energy" subhead both just stack and center
          // via the existing .header{text-align:center}, no flex wrapper
          // needed the way the two-column version needs one.
          function reportBrandHtmlCentered(title) {
            return '<img class="company-mark-centered" src="/kruger-mark.png" alt="Kruger Energy">' +
              '<h1>' + title + '</h1>' +
              '<div class="company-name-centered">Kruger Energy</div>';
          }
          // A small in-report control bar (Print + Close, plus a guaranteed
          // link back to the app) injected into every generated report by
          // openReportWindow below. "no-print" so it never shows up in the
          // actual printed/saved-PDF output.
          // The Print button used to call window.print() directly. Report
          // photos render into this window as plain <img> tags pulled from
          // /api/photos/<key> (a real server round-trip per photo, not a
          // static asset) - there's no guarantee every photo has actually
          // finished downloading by the moment someone clicks Print,
          // especially right after the report window opens or on a slow
          // connection. window.print()/"Save as PDF" captures whatever is
          // painted at that instant - an image that hasn't loaded yet
          // paints as nothing, leaving just the gray .photo-item
          // placeholder box behind it in the output, even though the real
          // photo shows up fine a moment later on screen. soltrendPrepareAndPrint()
          // waits for every photo in the gallery to actually finish (load
          // OR error, so one broken photo can't block the rest) before
          // calling print(), with an 8s cap so a single stuck request
          // can't prevent printing altogether.
          function reportToolbarHtml() {
            return '<div class="report-toolbar no-print" style="position:sticky;top:0;z-index:9999;display:flex;align-items:center;gap:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 14px;margin-bottom:24px;">' +
              '<a href="/" style="color:#64748b;font-size:13px;font-weight:600;text-decoration:none;margin-right:auto;">&larr; Back to SolTrend Pro</a>' +
              '<button type="button" id="reportPrintBtn" onclick="soltrendPrepareAndPrint(this)" style="background:#f59e0b;color:#000;border:none;border-radius:6px;padding:8px 16px;font-size:13px;font-weight:700;cursor:pointer;">Print / Save PDF</button>' +
              '<button type="button" onclick="(function(){ try { window.close(); } catch(e) {} setTimeout(function(){ location.href = \\'/\\'; }, 200); })()" style="background:#e2e8f0;color:#1e293b;border:none;border-radius:6px;padding:8px 16px;font-size:13px;font-weight:700;cursor:pointer;">Close</button>' +
            '</div>' +
            '<script>' +
              'function soltrendPrepareAndPrint(btn) {' +
                'var imgs = Array.prototype.slice.call(document.querySelectorAll(".photo-gallery img"));' +
                'var pending = imgs.filter(function(img) { return !img.complete; });' +
                'if (pending.length === 0) { window.print(); return; }' +
                'var total = pending.length, remaining = total, finished = false;' +
                'if (btn) { btn.disabled = true; btn.textContent = "Loading photos (0/" + total + ")\\u2026"; }' +
                'function done() {' +
                  'if (finished) return; finished = true;' +
                  'if (btn) { btn.disabled = false; btn.textContent = "Print / Save PDF"; }' +
                  'window.print();' +
                '}' +
                'function onOne() {' +
                  'remaining--;' +
                  'if (btn && remaining > 0) { btn.textContent = "Loading photos (" + (total - remaining) + "/" + total + ")\\u2026"; }' +
                  'if (remaining <= 0) done();' +
                '}' +
                'pending.forEach(function(img) { img.addEventListener("load", onOne); img.addEventListener("error", onOne); });' +
                // Used to be a flat 8s cap regardless of how many photos
                // were still loading - fine for one or two, but a report
                // with 15-20 photos on a weak cell connection (a real field
                // report, not a desktop view) routinely needs longer than
                // that to pull every /api/photos/<key> round-trip down, so
                // the cap fired first and print() fired with photos still
                // mid-fetch - each one baked into the printed/saved PDF as a
                // permanent broken-image placeholder, with no way to retry
                // after the fact since a saved PDF has no network access at
                // all. Scaling the cap with the photo count (and starting
                // from a higher floor) gives a slow connection room to
                // actually finish before print() captures the page, while a
                // report with only a couple of photos still prints almost
                // immediately once they load.
                // Per-photo budget bumped alongside the capture resize fix
                // above, twice now: once when photos went from a 720px-tall
                // sliver to a 1920px long edge, and again here now that the
                // cap is 2560px - each step up in resolution means the same
                // weak connection needs more time per photo to pull it down.
                'setTimeout(done, Math.min(75000, 14000 + total * 4500));' +
              '}' +
            '</script>';
          }
          // Every generate*Report() function used to repeat the same
          // open-a-tab-and-print three-liner. Centralizing it here so the
          // reports that call it can't drift - and so this is the one place
          // that needed fixing for two real bugs:
          //   1. It auto-called .print() on open. That's not our call to
          //      make - showing the report and letting the person decide
          //      whether to print it is.
          //   2. window.open('', '_blank') + document.write() is fragile on
          //      mobile Safari in particular: when it can't actually open a
          //      new tab (common in a home-screen/standalone PWA context,
          //      or just depending on iOS Safari's mood that day), it
          //      silently hands back the CURRENT window, and document.write
          //      then overwrites the live SolTrend Pro app in place - no
          //      new history entry, no back gesture, no way out short of
          //      force-quitting. Opening a real blob: URL instead of an
          //      empty '' URL gets treated as an actual navigation/new tab
          //      far more reliably, and the toolbar's "Back to SolTrend
          //      Pro" link is a guaranteed manual escape hatch even in
          //      whatever edge case still manages to reuse the same tab.
          function openReportWindow(html) {
            const printHideStyle = '<style>@media print { .no-print { display: none !important; } }</style>';
            // Every colored visual these reports draw - the pile map
            // (reportPileGrid), bar charts (reportMiniBar/reportStackedBar/
            // reportBarList), and legend swatches - is pure background-color
            // on a plain span/div with no border or text to hold the ink.
            // Browsers strip background colors/images when printing or
            // "Save as PDF" by default (to save ink) unless the person
            // manually ticks "Background graphics" in the print dialog - an
            // easy-to-miss option most people never see. That's what Glen
            // hit: the Pile Status/Refusal map rendered fine on screen, then
            // came out blank once saved/printed, because every cell in it is
            // nothing but a background color. Forcing print-color-adjust on
            // everything makes the browser print backgrounds regardless of
            // that checkbox, matching what's actually on screen.
            const printColorStyle = '<style>* { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }</style>';
            // None of the report templates declare a charset, which never
            // mattered under the old document.write() approach - that
            // inherited the already-open window's encoding. A blob: URL is
            // a fresh document with no encoding hint anywhere, so the
            // browser has to guess, and mobile Safari and some Windows
            // browsers guess wrong: every non-ASCII character (degree
            // signs, the bullet in the project sub-header, etc.) comes out
            // as mojibake like "Â°" or "â€¢". Meta charset has to be the
            // first thing inside <head> to reliably take effect, and the
            // blob's own MIME type needs it too so there's no window where
            // the browser is sniffing before it reaches that tag.
            const withToolbar = html
              .replace('<head>', '<head><meta charset="utf-8">')
              .replace('</head>', printHideStyle + printColorStyle + '</head>')
              .replace('<body>', '<body>' + reportToolbarHtml());
            // Third approach here, after two real bugs in the first two:
            //   1. blob: URL, revoked on a timer - broke in Safari outright
            //      ("WebKitBlobResource error 1"), a cross-process access
            //      bug no revoke timing could fix (Safari's per-tab process
            //      model can hand the new tab a different process than the
            //      one holding the blob).
            //   2. data: URL - fixed Safari, but Chrome and Edge have
            //      BLOCKED top-level navigation to data: URLs since ~2020
            //      as an anti-phishing measure (a data: URL can render a
            //      full fake login page with no real address to check).
            //      window.open(dataUrl) opens an empty tab and the
            //      navigation itself gets silently blocked - exactly the
            //      "about:blank" Glen hit on Edge.
            // No URL scheme survives being opened as a brand-new top-level
            // navigation in every browser. Writing straight into an
            // already-open window's document sidesteps the whole problem:
            // no blob registry to lose access to, no special URL scheme
            // for a navigation-blocking policy to catch.
            // The one real failure mode here is iOS Safari in standalone
            // PWA mode (added to the home screen, no browser chrome): it
            // can't actually open a second tab, so window.open('', '_blank')
            // silently hands back the SAME window instead - document.write
            // into that would overwrite the live app in place with no way
            // back short of force-quitting. Detect that one case (the
            // returned window === the opener) and fall back to a plain
            // file download instead, which needs no new window at all.
            const reportWin = window.open('', '_blank');
            if (!reportWin || reportWin === window) {
              const blob = new Blob([withToolbar], { type: 'text/html;charset=utf-8' });
              const downloadUrl = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = downloadUrl;
              // Same project-name-collision problem as the "Save as PDF"
              // filename below, just for this one iOS-standalone-PWA
              // fallback path, which downloads a plain .html file instead
              // of going through the print dialog at all: derive the name
              // from the report's own <title> (already project-specific -
              // see each generate*Report()) instead of the old hardcoded
              // "report.html" every report produced here.
              const titleMatch = /<title>([^<]*)<\\/title>/.exec(html);
              const safeName = (titleMatch ? titleMatch[1] : 'Report').replace(/[\\\\/:*?"<>|]/g, '-').replace(/\\s+/g, ' ').trim();
              a.download = (safeName || 'Report') + '.html';
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              setTimeout(function() { URL.revokeObjectURL(downloadUrl); }, 30000);
              showToast(reportWin
                ? 'This app is not able to open a new tab here, so the report downloaded as a file instead - open it from your Downloads to print or save as PDF.'
                : 'Your browser blocked the report from opening - allow pop-ups for this site and try again.', 'error');
              return;
            }
            reportWin.document.open();
            reportWin.document.write(withToolbar);
            reportWin.document.close();
          }
          // Fixed category orders, hoisted so the QC/Refusal reports' bar
          // charts and pile maps always color the same reason the same way.
          const QC_REASON_ORDER = ['plumb', 'twist', 'height', 'alignment', 'spacing', 'other'];
          const REFUSAL_REASON_ORDER = ['bedrock', 'cobble', 'obstruction', 'other'];

          // The same row/position layout the live Pile Map renders from -
          // the procedural totalRows x pilesPerRow rectangle for a project
          // still in "grid" mode, or the real state.piles rows (gaps and
          // all) once a project has a custom layout. Reports build their
          // own pile-map graphics from this rather than duplicating the
          // grid-vs-custom branch three times.
          function reportLayoutRows() {
            const project = state.currentProject;
            const isCustom = project?.pileLayoutMode === 'custom' && state.piles.length > 0;
            if (isCustom) {
              const byRow = {};
              state.piles.forEach(function(p) { (byRow[p.row] = byRow[p.row] || []).push(p); });
              return Object.keys(byRow).map(Number).sort(function(a, b) { return a - b; }).map(function(rowNum) {
                return { row: rowNum, piles: byRow[rowNum].slice().sort(function(a, b) { return a.position - b.position; }) };
              });
            }
            const totalRows = project?.totalRows || 0;
            const pilesPerRow = project?.pilesPerRow || 0;
            const rows = [];
            for (let row = 1; row <= totalRows; row++) {
              const piles = [];
              for (let pos = 1; pos <= pilesPerRow; pos++) piles.push({ pileId: row + '-' + pos, row: row, position: pos, skip: false });
              rows.push({ row: row, piles: piles });
            }
            return rows;
          }
          // A static, print-safe pile map: one row of small colored cells
          // per row of piles, same visual language as the live Pile Map -
          // but never in a scroll box, since a printed report has no
          // scrollbar; it just flows onto however many pages it needs.
          // Cell size auto-shrinks to the widest row so a large layout
          // never runs off the printed page width. cellStatus(pile) ->
          // {color} or {skip:true} for a gap/obstacle placeholder.
          //
          // Rotated 90deg clockwise from the field-row layout (Glen's
          // request - his boss wanted the printed map turned to match the
          // site orientation, on the QC/Pile Status/Refusal reports, which
          // all share this one function).
          //
          // An earlier version of this function did the rotation by
          // TRANSPOSING the data - iterating by position-in-row across all
          // rows to build new strips, each strip one pile position instead
          // of one field row. That's a correct 90deg matrix rotation *if*
          // every row's position index lines up with the same physical
          // spot across rows. It shipped, and Glen reported the printed
          // map as "completely fucked... moving piles around and adding
          // rows." Pulling Hogan Solar's real layout (project.pileLayoutMode
          // === 'custom') showed why: a custom layout packs several real
          // field rows into one visual grid row, padded with skip:true
          // placeholders at an offset that's different on every row (e.g.
          // one visual row has real piles starting at position 37 of 45,
          // the next at position 39 of 56). Position index isn't a
          // physical coordinate there, so transposing by position welded
          // together piles from unrelated real-world locations into
          // fictitious new rows.
          //
          // The fix rotates the PICTURE, not the data. Render each row's
          // cells in the exact original left-to-right order (the same
          // .map() a non-rotated grid would use - no transpose, no
          // position indexing, no row reversal), then turn the whole
          // rendered block 90deg clockwise with a CSS transform on a
          // correctly-sized wrapper. Every row's cell adjacency is
          // untouched by construction, so nothing can be reshuffled -
          // it's the same picture, just turned.
          function reportPileGrid(rows, cellStatus, legend) {
            if (rows.length === 0) return '<p style="color:#94a3b8;font-size:12px;">No pile layout data yet.</p>';
            const maxInRow = rows.reduce(function(m, r) { return Math.max(m, r.piles.length); }, 0) || 1;
            const usableWidth = 650; // print body is ~40px padding each side on a ~816px page
            // After rotation, the axis that must fit the printable page width is
            // the original ROW-COUNT axis (each row becomes one column once
            // turned), so size cells against rows.length rather than maxInRow.
            const cellSize = Math.max(3, Math.min(9, Math.floor(usableWidth / rows.length) - 1));
            const gridHtml = rows.map(function(r) {
              const cells = r.piles.map(function(p) {
                const info = cellStatus(p);
                return info.skip
                  ? '<span style="display:inline-block;width:' + cellSize + 'px;height:' + cellSize + 'px;margin:1px;"></span>'
                  : '<span style="display:inline-block;width:' + cellSize + 'px;height:' + cellSize + 'px;margin:1px;border-radius:1px;background:' + info.color + ';"></span>';
              }).join('');
              return '<div style="white-space:nowrap;line-height:0;">' +
                (cellSize >= 6 ? '<span style="display:inline-block;width:22px;font-size:7px;color:#94a3b8;vertical-align:top;">' + r.row + '</span>' : '') +
                cells +
              '</div>';
            }).join('');
            // Bounding box of the un-rotated picture, so the rotated wrapper
            // can be sized to its post-rotation (width/height swapped) box and
            // the inner block centered inside it - rotating a box 90deg about
            // its own center lines up naturally with a same-area, swapped-
            // dimension outer container, no corner-anchored transform-origin
            // math needed.
            const labelW = cellSize >= 6 ? 22 : 0;
            const origW = labelW + maxInRow * (cellSize + 2);
            const origH = rows.length * (cellSize + 2);
            const legendHtml = '<div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:10px;">' +
              legend.map(function(l) {
                return '<div style="display:flex;align-items:center;gap:6px;font-size:11px;color:#475569;"><span style="width:10px;height:10px;border-radius:2px;background:' + l.color + ';display:inline-block;"></span>' + l.label + '</div>';
              }).join('') +
            '</div>';
            return '<div style="width:' + origH + 'px;height:' + origW + 'px;display:flex;align-items:center;justify-content:center;">' +
              '<div style="width:' + origW + 'px;height:' + origH + 'px;transform:rotate(90deg);">' + gridHtml + '</div>' +
            '</div>' + legendHtml;
          }

          // PDF GENERATION FUNCTIONS
          // Reports render into a popup opened via window.open('', '_blank')
          // and filled with document.write() (see openReportWindow) - that
          // document's own URL is about:blank, which has no real path for a
          // root-relative URL like "/api/photos/xyz.jpg" to resolve against.
          // Absolutize against the real app origin so a photo's <img> tag
          // actually finds it. Shared by every report that embeds photos
          // (Daily, and now Weekly, Monthly, QC, Refusal) - was local to
          // generateDailyReport only.
          //
          // Photo tiles themselves were a plain div with the photo set as
          // a CSS background-image, not an <img> tag. Chrome (and most
          // browsers) only print/"Save as PDF" CSS background colors and
          // background-images when "Background graphics" is on - off by
          // default, and easy to miss - which is exactly why these came
          // out as flat gray boxes in the PDF even though they displayed
          // fine on screen in the report preview. Foreground <img> content
          // isn't subject to that toggle at all, so these are now real
          // <img> tags (object-fit: cover keeps the same cropped-to-fill
          // look the old background-size: cover had). Separately, since an
          // <img>'s load state is something script CAN actually observe
          // (unlike a CSS background-image), reportToolbarHtml()'s Print
          // button now waits for every photo to finish loading before
          // calling print(), so a slow photo that hasn't downloaded yet
          // doesn't get silently skipped either.
          const toAbsolutePhotoUrl = function(url) {
            if (!url) return url;
            if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
            return window.location.origin + (url.startsWith('/') ? url : '/' + url);
          };
          async function generateDailyReport() {
            const date = state.reportDates.daily || localDateStr(Date.now());
            const project = state.currentProject;
            // Was always state.production[state.production.length - 1] (the
            // most recent entry) regardless of which date was picked - now
            // looks up the entry for the actual selected date.
            const dayProd = state.production.find(p => p.date === date);
            // Compare via localDateStr() on both sides instead of
            // new Date(date).toDateString() - the old comparison parsed the
            // picker's plain date string as UTC midnight while rendering the
            // record's timestamp in local time, which disagree by a day west
            // of UTC (e.g. Phoenix) and silently dropped/misattributed rows.
            const dayInspections = state.inspections.filter(i => localDateStr(i.timestamp) === date);
            const passed = dayInspections.filter(i => i.status === 'pass').length;
            const failed = dayInspections.filter(i => i.status === 'fail').length;
            const totalInspected = passed + failed;
            const dayRefusalsList = state.refusals.filter(r => localDateStr(r.timestamp) === date);
            const dayRefusals = dayRefusalsList.length;
            // Real Delays log for this exact date (same source as the
            // Delays tab and the Weekly/Monthly reports' Delays section) -
            // defaults to "no delays" unless one was actually recorded.
            const dayDelaysList = (state.delays || []).filter(function(d) { return d.date === date; });
            // Supervisor's Daily Log for this date, when one was logged -
            // see renderDailyLog()/DailyLog in schema.prisma. Its crew,
            // weather, visitors and narrative replace the boilerplate notes
            // text below with what the supervisor actually recorded.
            const dayLog = (state.dailyLogs || []).find(function(l) { return l.date === date; }) || null;
            const refusalRate = totalInspected > 0 ? ((dayRefusals / (totalInspected + dayRefusals)) * 100).toFixed(1) : '0.0';
            // Was a fabricated guess (piles/4, piles*2) instead of the real
            // tables/modules counts the production entry actually recorded -
            // a day with only piles logged showed phantom racking/module
            // progress that never happened.
            const rackingToday = dayProd?.tables || 0;
            const modulesToday = dayProd?.modules || 0;
            // For today's report, live/forecast conditions from
            // fetchWeatherData(). For a past date, this used to just show
            // "Historical data not available" - it never actually asked
            // for historical data, only ever called the current-conditions
            // endpoint and skipped it outright for any non-today date. Now
            // pulls the real recorded weather for that date from Open-
            // Meteo's archive endpoint instead.
            const isToday = date === localDateStr(Date.now());
            const reportLat = state.currentProject?.latitude ?? 33.4484;
            const reportLon = state.currentProject?.longitude ?? -112.0740;
            const weather = isToday ? await fetchWeatherData() : null;
            const currentWeather = weather?.current;
            const historicalWeather = isToday ? null : await fetchHistoricalWeatherData(reportLat, reportLon, date);
            const weatherCode = isToday ? currentWeather?.weather_code : historicalWeather?.weatherCode;
            const weatherIcon = (weatherCode !== undefined && weatherCode !== null) ? weatherIconSvg(weatherCode, { size: 48 }) : '<div style="font-size:13px;color:#94a3b8;">No data</div>';
            const weatherHeading = isToday ? "Today's Weather" : 'Recorded Weather';
            // Today shows one current temp; a past date shows that day's
            // recorded high/low instead, since there's no single "current"
            // reading for a day that's already over.
            const tempDisplay = isToday
              ? (currentWeather ? Math.round(currentWeather.temperature_2m) + '°F' : '—')
              : (historicalWeather && historicalWeather.tempMax != null && historicalWeather.tempMin != null
                  ? Math.round(historicalWeather.tempMax) + '° / ' + Math.round(historicalWeather.tempMin) + '°F'
                  : '—');
            const humidity = isToday
              ? (currentWeather ? currentWeather.relative_humidity_2m : null)
              : (historicalWeather && historicalWeather.humidityMean != null ? Math.round(historicalWeather.humidityMean) : null);
            const windSpeed = isToday
              ? (currentWeather ? Math.round(currentWeather.wind_speed_10m) : null)
              : (historicalWeather && historicalWeather.windSpeedMax != null ? Math.round(historicalWeather.windSpeedMax) : null);
            const weatherDesc = (weatherCode !== undefined && weatherCode !== null)
              ? getWeatherDescription(weatherCode)
              : (isToday ? 'Unavailable' : 'Historical data not available for this date');
            // Photos are genuinely captured and uploaded for inspections,
            // refusals, and production entries (see uploadPendingPhotos) -
            // this report previously never showed any of them, just four
            // hardcoded "No photos captured" tiles regardless of what was
            // actually on file for the date. toAbsolutePhotoUrl is now a
            // shared top-level function (see just above generateDailyReport)
            // so Weekly/Monthly/QC/Refusal can reuse it too.
            // Pull from buildGalleryPhotos() - the one list already shared by
            // the Gallery tab - instead of hand-rolling inspection/refusal/
            // production photos here. Hand-rolling missed photos added
            // straight to the Gallery (GalleryPhoto rows with no inspection,
            // refusal, or production entry attached - e.g. a supervisor's
            // general site photos for the day), so a day with those photos
            // under-reported what was actually on file, independent of the
            // display cap below.
            const dayPhotos = buildGalleryPhotos()
              .filter(function(p) { return p.date === date; })
              .map(function(p) { return { url: toAbsolutePhotoUrl(p.url), label: p.label }; });
            // Daily Notes used to be fixed boilerplate text regardless of
            // what actually happened that day. When a supervisor has logged
            // a Daily Log for this date, lead with their real crew/weather/
            // visitors recap and narrative; only fall back to the generic
            // auto-summary when no log was taken.
            const dayCrewTotal = dayLog && Array.isArray(dayLog.crew) ? dayLog.crew.reduce(function(s, c) { return s + (parseInt(c.count) || 0); }, 0) : 0;
            const crewLine = dayLog && Array.isArray(dayLog.crew) && dayLog.crew.length > 0
              ? dayLog.crew.map(function(c) { return c.count + ' ' + escapeHtml(c.trade); }).join(', ') + ' (' + dayCrewTotal + ' total)'
              : null;
            const notesContent = dayLog
              ? '<div style="margin-bottom:' + ((crewLine || dayLog.weather || dayLog.visitors) ? '10px' : '0') + ';">' +
                  (crewLine ? '<div><strong>Crew:</strong> ' + crewLine + '</div>' : '') +
                  (dayLog.weather ? '<div><strong>Weather:</strong> ' + escapeHtml(dayLog.weather) + '</div>' : '') +
                  (dayLog.visitors ? '<div><strong>Visitors:</strong> ' + escapeHtml(dayLog.visitors) + '</div>' : '') +
                '</div>' +
                (dayLog.narrative ? '<div style="white-space:pre-wrap;">' + escapeHtml(dayLog.narrative) + '</div>' : '<em>No narrative notes entered for this date.</em>')
              : 'Weather conditions were favorable for pile driving operations. All crews operating at normal capacity. ' + (failed > 0 ? failed + ' piles failed QC and require remediation. ' : '') + (dayRefusals > 0 ? dayRefusals + ' refusal(s) logged - engineering notified for alternative pile locations.' : 'No refusals encountered today.') +
                '<div style="margin-top:8px;font-size:11px;color:#b45309;">No Daily Log was recorded for this date - showing an auto-generated summary instead.</div>';
            // Needs Attention - open blocking RFIs / overdue submittals and
            // punch items for this project (see projectAttentionItems), so
            // a daily report surfaces exceptions instead of only tallies.
            const dayAttentionItems = projectAttentionItems(project);

            const reportContent = \`
              <!DOCTYPE html>
              <html>
              <head>
                <title>\${project?.name || 'Project'} - Daily Report - \${date}</title>
                <style>
                  * { margin: 0; padding: 0; box-sizing: border-box; }
                  body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #1e293b; background: white; }
                  .report-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #007852; padding-bottom: 20px; margin-bottom: 25px; }
                  .company-brand { display: flex; align-items: center; gap: 14px; }
                  .company-mark { width: 40px; height: 40px; object-fit: contain; flex-shrink: 0; }
                  .company-info h1 { font-size: 28px; font-weight: 800; color: #1e293b; }
                  .company-info .company-name { font-size: 14px; color: #007852; font-weight: 600; text-transform: uppercase; }
                  .report-meta { text-align: right; }
                  .report-meta .report-type { font-size: 12px; color: #64748b; text-transform: uppercase; }
                  .report-meta .report-date { font-size: 20px; font-weight: 700; color: #1e293b; }
                  .project-banner { background: linear-gradient(135deg, #1e293b 0%, #334155 100%); border-radius: 12px; padding: 20px 25px; margin-bottom: 25px; display: flex; justify-content: space-between; align-items: center; }
                  .project-info h2 { font-size: 22px; font-weight: 700; color: white; }
                  .project-info .project-details { font-size: 13px; color: #94a3b8; }
                  .project-badge { background: #007852; color: white; padding: 8px 16px; border-radius: 20px; font-size: 12px; font-weight: 700; text-transform: uppercase; }
                  .weather-section { background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%); border-radius: 12px; padding: 15px 20px; margin-bottom: 25px; display: flex; align-items: center; gap: 20px; }
                  .weather-icon { font-size: 48px; }
                  .weather-info h3 { font-size: 14px; color: rgba(255,255,255,0.8); text-transform: uppercase; }
                  .weather-info .temp { font-size: 28px; font-weight: 700; color: white; }
                  .weather-info .conditions { font-size: 13px; color: rgba(255,255,255,0.9); }
                  .weather-details { display: flex; gap: 25px; margin-left: auto; }
                  .weather-detail { text-align: center; }
                  .weather-detail .label { font-size: 10px; color: rgba(255,255,255,0.7); text-transform: uppercase; }
                  .weather-detail .value { font-size: 16px; font-weight: 600; color: white; }
                  .section-title { font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 15px; }
                  .summary-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 15px; margin-bottom: 25px; }
                  .summary-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 15px; text-align: center; }
                  .summary-card .value { font-size: 28px; font-weight: 800; color: #1e293b; }
                  .summary-card .label { font-size: 11px; color: #64748b; text-transform: uppercase; }
                  .summary-card.highlight { background: linear-gradient(135deg, #1fa87d 0%, #007852 100%); border: none; }
                  .summary-card.highlight .value, .summary-card.highlight .label { color: white; }
                  .progress-container { background: #f8fafc; border-radius: 10px; padding: 20px; margin-bottom: 25px; }
                  .progress-bar { height: 24px; background: #e2e8f0; border-radius: 12px; overflow: hidden; }
                  .progress-fill { height: 100%; background: linear-gradient(90deg, #22c55e 0%, #4ade80 100%); border-radius: 12px; }
                  .qc-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 25px; }
                  .qc-card { border-radius: 10px; padding: 18px; text-align: center; }
                  .qc-card.pass { background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%); border: 2px solid #22c55e; }
                  .qc-card.fail { background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); border: 2px solid #ef4444; }
                  .qc-card.refusal { background: linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%); border: 2px solid #f97316; }
                  .qc-card.total { background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%); border: 2px solid #6366f1; }
                  .qc-card .value { font-size: 32px; font-weight: 800; }
                  .qc-card.pass .value { color: #16a34a; }
                  .qc-card.fail .value { color: #dc2626; }
                  .qc-card.refusal .value { color: #ea580c; }
                  .qc-card.total .value { color: #4f46e5; }
                  .qc-card .label { font-size: 11px; font-weight: 600; text-transform: uppercase; margin-top: 4px; }
                  .notes-section { background: #fefce8; border: 2px dashed #f59e0b; border-radius: 10px; padding: 20px; margin-bottom: 25px; }
                  .notes-section h3 { font-size: 14px; font-weight: 700; color: #92400e; margin-bottom: 10px; }
                  .notes-content { font-size: 13px; color: #78350f; line-height: 1.6; white-space: pre-wrap; }
                  .photo-gallery { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
                  .photo-item { aspect-ratio: 4/3; background: #e2e8f0; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #64748b; font-size: 12px; }
                  .photo-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
                  .qc-section { background: #f8fafc; border-radius: 10px; padding: 20px; }
                  .report-footer { border-top: 2px solid #e2e8f0; padding-top: 15px; margin-top: 30px; display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; }
                </style>
              </head>
              <body>
                <div class="report-header">
                  \${reportBrandHtml('Daily Field Report')}
                  <div class="report-meta">
                    <div class="report-date">\${parseLocalDate(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                  </div>
                </div>
                <div class="project-banner">
                  <div class="project-info">
                    <h2>\${project?.name || 'Desert Sun Solar Farm'}</h2>
                    <div class="project-details">\${project?.location || 'Phoenix, AZ'} • Client: \${project?.client || 'NextEra Energy'} • PM: \${project?.projectManager || 'Sarah K.'}</div>
                  </div>
                  \${reportScheduleBlockHtml(project)}
                </div>
                \${reportAttentionHtml(dayAttentionItems)}
                <div class="weather-section">
                  <div class="weather-icon">\${weatherIcon}</div>
                  <div class="weather-info">
                    <h3>\${weatherHeading}</h3>
                    <div class="temp">\${tempDisplay}</div>
                    <div class="conditions">\${weatherDesc}</div>
                  </div>
                  <div class="weather-details">
                    <div class="weather-detail"><div class="label">Humidity</div><div class="value">\${humidity !== null ? humidity + '%' : '—'}</div></div>
                    <div class="weather-detail"><div class="label">Wind</div><div class="value">\${windSpeed !== null ? windSpeed + ' mph' : '—'}</div></div>
                    <div class="weather-detail"><div class="label">Location</div><div class="value">\${(project?.location || 'Phoenix, AZ').split(',')[0]}</div></div>
                  </div>
                </div>
                <div class="section-title">Daily Summary</div>
                <div class="summary-grid">
                  <div class="summary-card highlight"><div class="value">\${Math.round(((project?.installedPiles || 0) / (project?.totalPiles || 1)) * 100)}%</div><div class="label">Completion</div></div>
                  <div class="summary-card"><div class="value">\${dayProd?.piles || 0}</div><div class="label">Piles Today</div></div>
                  <div class="summary-card"><div class="value">\${rackingToday}</div><div class="label">Racking Today</div></div>
                  <div class="summary-card"><div class="value">\${modulesToday}</div><div class="label">Modules Today</div></div>
                  <div class="summary-card"><div class="value">\${refusalRate}%</div><div class="label">Refusal Rate</div></div>
                </div>
                <div class="section-title">Project Progress</div>
                <div class="progress-container">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span style="font-size: 13px; color: #64748b;">Overall Completion</span>
                    <span style="font-size: 14px; font-weight: 700; color: #1e293b;">\${project?.installedPiles || 0} of \${project?.totalPiles || 0} piles</span>
                  </div>
                  <div class="progress-bar"><div class="progress-fill" style="width: \${Math.round(((project?.installedPiles || 0) / (project?.totalPiles || 1)) * 100)}%;"></div></div>
                </div>
                <div class="section-title">Quality Control Summary</div>
                <div class="qc-grid">
                  <div class="qc-card total"><div class="value">\${totalInspected}</div><div class="label">Inspected</div></div>
                  <div class="qc-card pass"><div class="value">\${passed}</div><div class="label">Passed</div></div>
                  <div class="qc-card fail"><div class="value">\${failed}</div><div class="label">Failed</div></div>
                  <div class="qc-card refusal"><div class="value">\${dayRefusals}</div><div class="label">Refusals</div></div>
                </div>
                <div class="section-title">Delays</div>
                <div class="qc-section" style="margin-bottom:25px;">
                  \${dayDelaysList.length > 0 ? dayDelaysList.map(function(d) { return '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:13px;"><span style="color:#475569;">' + d.reason.replace(/_/g, ' ') + (d.description ? ' &mdash; ' + d.description : '') + '</span><span style="font-weight:600;color:#1e293b;">' + (d.hoursLost ? d.hoursLost + 'h lost' : '') + '</span></div>'; }).join('') : '<p style="color:#94a3b8;font-size:13px;">No delays recorded today.</p>'}
                </div>
                <div class="notes-section">
                  <h3>Daily Notes</h3>
                  <div class="notes-content">\${notesContent}</div>
                </div>
                <div class="section-title">Photo Documentation</div>
                <div class="photo-gallery">\${dayPhotos.length > 0 ? dayPhotos.map(function(p) { return '<div class="photo-item"><img src="' + p.url + '" alt="' + p.label + '" title="' + p.label + '"></div>'; }).join('') : '<div class="photo-item">No photos captured</div>'}</div>
                \${dayPhotos.length > 0 ? '<p style="font-size:11px;color:#94a3b8;margin-top:8px;">' + dayPhotos.length + ' photo' + (dayPhotos.length === 1 ? '' : 's') + ' for this date</p>' : ''}
                <div class="report-footer">
                  <div>Kruger Energy &middot; via SolTrend Pro • Report verified by: \${state.currentUser?.name || 'Field Supervisor'}</div>
                  <div>Page 1 of 1</div>
                </div>
              </body>
              </html>
            \`;
            openReportWindow(reportContent);
          }

          async function generateWeeklyReport() {
            const project = state.currentProject;
            // Was entirely disconnected from the "Week ending" date picker -
            // always used the most recent 7/14 production entries by array
            // position and the most recent 50 inspections / 5 refusals by
            // count, none of which line up with an actual calendar week or
            // respond to the picked date at all. Now derives a real 7-day
            // window ending on the selected date.
            const endStr = state.reportDates.weekly;
            const startStr = addDaysStr(endStr, -6);
            const prevEndStr = addDaysStr(startStr, -1);
            const prevStartStr = addDaysStr(prevEndStr, -6);
            const weekProdEntries = state.production.filter(p => p.date >= startStr && p.date <= endStr);
            const prevWeekProdEntries = state.production.filter(p => p.date >= prevStartStr && p.date <= prevEndStr);
            const weekProd = weekProdEntries.reduce((s, p) => s + p.piles, 0);
            const prevWeekProd = prevWeekProdEntries.reduce((s, p) => s + p.piles, 0);
            const avgDaily = Math.round(weekProd / 7);
            const bestDay = weekProdEntries.length > 0 ? Math.max(...weekProdEntries.map(p => p.piles)) : 0;
            const weekChange = prevWeekProd > 0 ? Math.round(((weekProd - prevWeekProd) / prevWeekProd) * 100) : 0;
            // The Weekly Summary Notes below used to compare avgDaily against
            // a hardcoded "35 piles/day" regardless of what this project's
            // daily target actually is (Settings -> Projects -> Daily
            // Target), even though every other target-aware view in the app
            // (the dashboard pace card, Analytics, the AI Predictions tab)
            // already reads project.dailyTarget. A project whose target was
            // changed from the 35 default would report against the wrong
            // number.
            const dailyTarget = project?.dailyTarget || 35;
            const weekInspections = state.inspections.filter(i => { const d = localDateStr(i.timestamp); return d >= startStr && d <= endStr; });
            const weekPassed = weekInspections.filter(i => i.status === 'pass').length;
            const weekFailed = weekInspections.filter(i => i.status === 'fail').length;
            const weekRefusalsList = state.refusals.filter(r => { const d = localDateStr(r.timestamp); return d >= startStr && d <= endStr; });
            const weekRefusals = weekRefusalsList.length;
            const passRate = weekInspections.length > 0 ? Math.round((weekPassed / weekInspections.length) * 100) : 0;
            const includesToday = localDateStr(Date.now()) >= startStr && localDateStr(Date.now()) <= endStr;
            const weather = includesToday ? await fetchWeatherData() : null;
            const dailyWeather = weather?.daily;
            // Was a "Weather Impact Analysis" card: Clear Days/Avg Temp/
            // Weather Delays derived from the forecast, next to a "Favorable"
            // badge that was hardcoded on as long as any forecast existed at
            // all, regardless of what it actually said - a week full of rain
            // and a bone-dry week looked identical. Replaced with the real
            // Delays log for this date range (the Delays tab - weather,
            // permitting, equipment, materials, other), which only shows
            // something when a delay was actually recorded.
            const weekDelaysList = (state.delays || []).filter(function(d) { return d.date >= startStr && d.date <= endStr; });
            const weekAttentionItems = projectAttentionItems(project);
            // Refusal percentage - was a hardcoded "<=5 refusals = below avg"
            // threshold with no real average behind it. Now the real rate:
            // refusals as a share of piles actually installed this week.
            const weekRefusalPct = weekProd > 0 ? ((weekRefusals / weekProd) * 100).toFixed(1) : (weekRefusals > 0 ? 'N/A' : '0.0');
            // Opt-in via the "Include photos from this week" checkbox on the
            // Reports tab (state.reportOptions.weeklyPhotos) - unlike QC/
            // Refusal below, there's no single record type a week's photos
            // naturally belong to, so this pulls every photo in the date
            // range regardless of source (production, inspection, refusal,
            // daily log, or added straight to the Gallery).
            const weekPhotos = state.reportOptions.weeklyPhotos
              ? buildGalleryPhotos().filter(function(p) { return p.date >= startStr && p.date <= endStr; }).map(function(p) { return { url: toAbsolutePhotoUrl(p.url), label: p.label }; })
              : [];

            const reportContent = \`
              <!DOCTYPE html>
              <html>
              <head>
                <title>\${project?.name || 'Project'} - Weekly Report - \${startStr} to \${endStr}</title>
                <style>
                  * { margin: 0; padding: 0; box-sizing: border-box; }
                  body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #1e293b; background: white; }
                  .report-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #007852; padding-bottom: 20px; margin-bottom: 25px; }
                  .company-brand { display: flex; align-items: center; gap: 14px; }
                  .company-mark { width: 40px; height: 40px; object-fit: contain; flex-shrink: 0; }
                  .company-info h1 { font-size: 28px; font-weight: 800; color: #1e293b; }
                  .company-info .company-name { font-size: 14px; color: #007852; font-weight: 600; text-transform: uppercase; }
                  .report-meta { text-align: right; }
                  .report-meta .report-type { font-size: 12px; color: #64748b; text-transform: uppercase; }
                  .report-meta .report-date { font-size: 20px; font-weight: 700; color: #1e293b; }
                  .project-banner { background: linear-gradient(135deg, #1e293b 0%, #334155 100%); border-radius: 12px; padding: 20px 25px; margin-bottom: 25px; display: flex; justify-content: space-between; align-items: center; }
                  .project-info h2 { font-size: 22px; font-weight: 700; color: white; }
                  .project-info .project-details { font-size: 13px; color: #94a3b8; }
                  .project-badge { background: #007852; color: white; padding: 8px 16px; border-radius: 20px; font-size: 12px; font-weight: 700; text-transform: uppercase; }
                  .weather-week { display: flex; gap: 8px; margin-bottom: 25px; }
                  .weather-day { flex: 1; text-align: center; padding: 12px 8px; border-radius: 10px; }
                  .weather-day.sunny { background: linear-gradient(135deg, #fef3c7, #fde68a); }
                  .weather-day.cloudy { background: linear-gradient(135deg, #f1f5f9, #e2e8f0); }
                  .weather-day.rainy { background: linear-gradient(135deg, #dbeafe, #bfdbfe); }
                  .weather-day .icon { font-size: 28px; }
                  .weather-day .day { font-size: 12px; font-weight: 600; color: #475569; margin-top: 4px; }
                  .weather-day .temp { font-size: 14px; font-weight: 700; color: #1e293b; }
                  .section-title { font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 15px; }
                  .week-summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 25px; }
                  .week-card { background: linear-gradient(135deg, #1e293b 0%, #334155 100%); border-radius: 12px; padding: 20px; text-align: center; }
                  .week-card .value { font-size: 36px; font-weight: 800; color: white; }
                  .week-card .label { font-size: 11px; color: #94a3b8; text-transform: uppercase; margin-top: 4px; }
                  .week-card .change { font-size: 12px; margin-top: 8px; padding: 4px 8px; border-radius: 12px; display: inline-block; }
                  .week-card .change.up { background: rgba(34, 197, 94, 0.2); color: #4ade80; }
                  .week-card .change.down { background: rgba(239, 68, 68, 0.2); color: #f87171; }
                  .trend-chart { background: #f8fafc; border-radius: 12px; padding: 20px; margin-bottom: 25px; }
                  .trend-bars { display: flex; align-items: flex-end; gap: 8px; height: 150px; }
                  .trend-bar-group { flex: 1; display: flex; flex-direction: column; align-items: center; }
                  .trend-bar { width: 100%; background: linear-gradient(to top, #3b82f6, #60a5fa); border-radius: 4px 4px 0 0; }
                  .trend-label { font-size: 10px; color: #64748b; margin-top: 6px; }
                  .qc-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 25px; }
                  .qc-card { border-radius: 10px; padding: 15px; text-align: center; }
                  .qc-card.pass { background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%); border: 2px solid #22c55e; }
                  .qc-card.fail { background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); border: 2px solid #ef4444; }
                  .qc-card.refusal { background: linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%); border: 2px solid #f97316; }
                  .qc-card.total { background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%); border: 2px solid #6366f1; }
                  .qc-card .value { font-size: 28px; font-weight: 800; }
                  .qc-card.pass .value { color: #16a34a; }
                  .qc-card.fail .value { color: #dc2626; }
                  .qc-card.refusal .value { color: #ea580c; }
                  .qc-card.total .value { color: #4f46e5; }
                  .qc-card .label { font-size: 10px; font-weight: 600; text-transform: uppercase; margin-top: 4px; }
                  .progress-container { background: #f8fafc; border-radius: 10px; padding: 20px; margin-bottom: 25px; }
                  .progress-bar { height: 20px; background: #e2e8f0; border-radius: 10px; overflow: hidden; }
                  .progress-fill { height: 100%; background: linear-gradient(90deg, #22c55e 0%, #4ade80 100%); border-radius: 10px; }
                  .comparison-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 25px; }
                  .comparison-card { background: #f8fafc; border-radius: 10px; padding: 20px; }
                  .comparison-title { font-size: 14px; font-weight: 700; color: #1e293b; margin-bottom: 15px; }
                  .comparison-badge { font-size: 11px; padding: 4px 10px; border-radius: 12px; }
                  .comparison-badge.positive { background: #dcfce7; color: #166534; }
                  .comparison-badge.negative { background: #fee2e2; color: #991b1b; }
                  .comparison-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
                  .comparison-row:last-child { border-bottom: none; }
                  .comparison-label { color: #64748b; }
                  .comparison-value { font-weight: 600; color: #1e293b; }
                  .notes-section { background: #eff6ff; border: 2px dashed #3b82f6; border-radius: 10px; padding: 20px; margin-bottom: 25px; }
                  .notes-section h3 { font-size: 14px; font-weight: 700; color: #1e40af; margin-bottom: 10px; }
                  .notes-content { font-size: 13px; color: #1e3a8a; line-height: 1.6; white-space: pre-wrap; }
                  .photo-gallery { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
                  .photo-item { aspect-ratio: 4/3; background: #e2e8f0; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #64748b; font-size: 12px; }
                  .photo-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
                  .report-footer { border-top: 2px solid #e2e8f0; padding-top: 15px; margin-top: 30px; display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; }
                </style>
              </head>
              <body>
                <div class="report-header">
                  \${reportBrandHtml('Weekly Progress Report')}
                  <div class="report-meta">
                    <div class="report-date">\${new Date(startStr + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - \${new Date(endStr + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                  </div>
                </div>
                <div class="project-banner">
                  <div class="project-info">
                    <h2>\${project?.name || 'Desert Sun Solar Farm'}</h2>
                    <div class="project-details">\${project?.location || 'Phoenix, AZ'} • \${project?.totalPiles || 0} Total Piles</div>
                  </div>
                  \${reportScheduleBlockHtml(project)}
                </div>
                \${reportAttentionHtml(weekAttentionItems)}
                <div class="section-title">Weather Summary</div>
                <div class="weather-week">
                  \${dailyWeather ? dailyWeather.time.slice(0, 5).map((d, i) => {
                    const code = dailyWeather.weather_code[i];
                    const icon = weatherIconSvg(code, { size: 28 });
                    const maxT = Math.round(dailyWeather.temperature_2m_max[i]);
                    const minT = Math.round(dailyWeather.temperature_2m_min[i]);
                    const dayName = new Date(d).toLocaleDateString('en-US', { weekday: 'short' });
                    const bgClass = code <= 3 ? 'sunny' : code >= 51 ? 'rainy' : 'cloudy';
                    return '<div class="weather-day ' + bgClass + '"><div class="icon">' + icon + '</div><div class="day">' + dayName + '</div><div class="temp">' + maxT + '°F</div></div>';
                  }).join('') : '<div class="weather-day" style="background:#e2e8f0;"><div class="day" style="color:#475569;">' + (includesToday ? 'Forecast unavailable' : 'Historical weather not available for past date ranges') + '</div></div>'}
                </div>
                <div class="section-title">Week at a Glance</div>
                <div class="week-summary">
                  <div class="week-card"><div class="value">\${weekProd}</div><div class="label">Piles Installed</div><div class="change \${weekChange >= 0 ? 'up' : 'down'}">\${weekChange >= 0 ? '↑' : '↓'} \${Math.abs(weekChange)}% vs last week</div></div>
                  <div class="week-card"><div class="value">\${weekPassed}</div><div class="label">QC Passed</div><div class="change up">↑ \${passRate}% pass rate</div></div>
                  <div class="week-card"><div class="value">\${passRate}%</div><div class="label">Pass Rate</div><div class="change" style="background:rgba(148,163,184,0.2);color:#cbd5e1;">\${weekPassed} of \${weekInspections.length} inspected</div></div>
                  <div class="week-card"><div class="value">\${weekRefusals}</div><div class="label">Refusals</div><div class="change" style="background:rgba(148,163,184,0.2);color:#cbd5e1;">\${weekRefusalPct}% of installed</div></div>
                </div>
                <div class="section-title">Daily Production Trend</div>
                <div class="trend-chart">
                  <div class="trend-bars">
                    \${weekProdEntries.length > 0 ? weekProdEntries.map(p => {
                      const h = Math.max(20, (p.piles / 50) * 100);
                      return '<div class="trend-bar-group"><div class="trend-bar" style="height: ' + h + 'px;"></div><div class="trend-label">' + p.piles + '</div></div>';
                    }).join('') : '<p style="color:#94a3b8;font-size:13px;">No production logged for this week</p>'}
                  </div>
                </div>
                <div class="section-title">Quality Control Summary</div>
                <div class="qc-grid">
                  <div class="qc-card total"><div class="value">\${weekInspections.length}</div><div class="label">Inspected</div></div>
                  <div class="qc-card pass"><div class="value">\${weekPassed}</div><div class="label">Passed</div></div>
                  <div class="qc-card fail"><div class="value">\${weekFailed}</div><div class="label">Failed</div></div>
                  <div class="qc-card refusal"><div class="value">\${weekRefusals}</div><div class="label">Refusals</div></div>
                </div>
                <div class="section-title">Project Progress</div>
                <div class="progress-container">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span style="font-size: 13px; color: #64748b;">Overall Project Completion</span>
                    <span style="font-size: 14px; font-weight: 700; color: #1e293b;">\${project?.installedPiles || 0} of \${project?.totalPiles || 0} piles (\${Math.round(((project?.installedPiles || 0) / (project?.totalPiles || 1)) * 100)}%)</span>
                  </div>
                  <div class="progress-bar"><div class="progress-fill" style="width: \${Math.round(((project?.installedPiles || 0) / (project?.totalPiles || 1)) * 100)}%;"></div></div>
                </div>
                <div class="section-title">Week-over-Week Comparison</div>
                <div class="comparison-grid">
                  <div class="comparison-card">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
                      <span class="comparison-title">Production Comparison</span>
                      <span class="comparison-badge \${weekChange >= 0 ? 'positive' : 'negative'}">\${weekChange >= 0 ? '+' : ''}\${weekChange}%</span>
                    </div>
                    <div class="comparison-row"><span class="comparison-label">This Week</span><span class="comparison-value">\${weekProd} piles</span></div>
                    <div class="comparison-row"><span class="comparison-label">Last Week</span><span class="comparison-value">\${prevWeekProd} piles</span></div>
                    <div class="comparison-row"><span class="comparison-label">Difference</span><span class="comparison-value">\${weekProd - prevWeekProd > 0 ? '+' : ''}\${weekProd - prevWeekProd} piles</span></div>
                    <div class="comparison-row"><span class="comparison-label">Daily Average</span><span class="comparison-value">\${avgDaily} piles/day</span></div>
                    <div class="comparison-row"><span class="comparison-label">Best Production Day</span><span class="comparison-value">\${bestDay} piles</span></div>
                  </div>
                  <div class="comparison-card">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
                      <span class="comparison-title">Delays</span>
                      <span class="comparison-badge \${weekDelaysList.length > 0 ? 'negative' : 'positive'}">\${weekDelaysList.length} logged</span>
                    </div>
                    \${weekDelaysList.length > 0 ? weekDelaysList.map(function(d) { return '<div class="comparison-row"><span class="comparison-label">' + formatDate(d.date) + ' &middot; ' + d.reason.replace(/_/g, ' ') + '</span><span class="comparison-value">' + (d.hoursLost ? d.hoursLost + 'h lost' : '&mdash;') + '</span></div>'; }).join('') : '<div class="comparison-row"><span class="comparison-label">No delays recorded this week.</span></div>'}
                  </div>
                </div>
                <div class="notes-section">
                  <h3>Weekly Summary Notes</h3>
                  <div class="notes-content">Strong production week with crews operating at \${avgDaily >= dailyTarget ? 'full' : 'near'} capacity. Daily average of \${avgDaily} piles \${avgDaily >= dailyTarget ? 'exceeds' : 'approaches'} the target of \${dailyTarget} piles/day. QC pass rate for the week was \${passRate}%. Refusal rate was \${weekRefusalPct}% of piles installed. \${weekRefusals > 0 ? weekRefusals + ' refusal(s) logged this week, engineering notified for review.' : 'No refusals encountered this week.'}</div>
                </div>
                \${state.reportOptions.weeklyPhotos ? '<div class="section-title">Photo Documentation</div><div class="photo-gallery">' + (weekPhotos.length > 0 ? weekPhotos.map(function(p) { return '<div class="photo-item"><img src="' + p.url + '" alt="' + p.label + '" title="' + p.label + '"></div>'; }).join('') : '<div class="photo-item">No photos captured this week</div>') + '</div>' : ''}
                <div class="report-footer">
                  <div>Report prepared by: Project Management Team | Next report: \${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                  <div>\${state.company?.name || 'Kruger Energy'} • Confidential</div>
                </div>
              </body>
              </html>
            \`;
            openReportWindow(reportContent);
          }

          async function generateMonthlyReport() {
            const project = state.currentProject;
            // Was slice(-30)/slice(-60,-30) for production (arbitrary entry
            // counts, not a real calendar month) and, worse, the QC numbers
            // were state.inspections.length et al with NO filtering at all -
            // company-lifetime totals labeled as if they were that month's.
            // Now derives the actual selected calendar month's boundaries.
            const monthStr = state.reportDates.monthly;
            const monthParts = monthStr.split('-').map(Number);
            const my = monthParts[0], mm = monthParts[1];
            const monthStartStr = my + '-' + pad2(mm) + '-01';
            const monthEndStr = my + '-' + pad2(mm) + '-' + pad2(daysInMonth(my, mm));
            let py = my, pm = mm - 1; if (pm < 1) { pm = 12; py -= 1; }
            const prevMonthStartStr = py + '-' + pad2(pm) + '-01';
            const prevMonthEndStr = py + '-' + pad2(pm) + '-' + pad2(daysInMonth(py, pm));
            const monthProdEntries = state.production.filter(p => p.date >= monthStartStr && p.date <= monthEndStr);
            const prevMonthProdEntries = state.production.filter(p => p.date >= prevMonthStartStr && p.date <= prevMonthEndStr);
            const monthProd = monthProdEntries.reduce((s, p) => s + p.piles, 0);
            const prevMonthProd = prevMonthProdEntries.reduce((s, p) => s + p.piles, 0);
            // Was always monthProd / daysInMonth(my, mm) - the FULL month
            // length, even when pulling the report mid-month for the month
            // still in progress. Pull an October report on Oct 1st with only
            // one day's production logged and that divided by 31, reporting
            // a daily average of roughly 1/31st of the real rate. Only a
            // completed (or future, where monthProd is 0 anyway) month
            // divides by the full month; the current month divides by the
            // days that have actually elapsed in it.
            const todayStrForMonth = localDateStr(Date.now());
            const isCurrentMonth = todayStrForMonth >= monthStartStr && todayStrForMonth <= monthEndStr;
            const daysElapsedInMonth = isCurrentMonth ? Number(todayStrForMonth.split('-')[2]) : daysInMonth(my, mm);
            const avgDaily = Math.round(monthProd / daysElapsedInMonth);
            // Same dailyTarget field the Weekly report now reads (Settings ->
            // Projects -> Daily Target), used to turn "Performance: October
            // exceeded/missed production targets by X%" from a mislabeled
            // restatement of the month-over-month change (there was no
            // target in that sentence at all) into an actual target
            // comparison: target piles-to-date for the month vs what was
            // really logged.
            const monthDailyTarget = project?.dailyTarget || 35;
            const monthTarget = monthDailyTarget * daysElapsedInMonth;
            const monthTargetPct = monthTarget > 0 ? Math.round((monthProd / monthTarget) * 100) : null;
            const monthInspections = state.inspections.filter(i => { const d = localDateStr(i.timestamp); return d >= monthStartStr && d <= monthEndStr; });
            const totalInspections = monthInspections.length;
            const passedInspections = monthInspections.filter(i => i.status === 'pass').length;
            const failedInspections = monthInspections.filter(i => i.status === 'fail').length;
            const passRate = totalInspections > 0 ? Math.round((passedInspections / totalInspections) * 100) : 0;
            const monthRefusalsList = state.refusals.filter(r => { const d = localDateStr(r.timestamp); return d >= monthStartStr && d <= monthEndStr; });
            // Refusal percentage - real rate (refusals as a share of piles
            // actually installed this month), same as the Weekly report now
            // computes, instead of just a raw count with no context.
            const monthRefusalPct = monthProd > 0 ? ((monthRefusalsList.length / monthProd) * 100).toFixed(1) : (monthRefusalsList.length > 0 ? 'N/A' : '0.0');
            const monthChange = prevMonthProd > 0 ? Math.round(((monthProd - prevMonthProd) / prevMonthProd) * 100) : 0;
            const monthLabel = new Date(my, mm - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            // Real Delays log for this calendar month (Schedule's "On Track"
            // badge, below, pulls from the same place real data lives - see
            // projectScheduleStatus()).
            const monthDelaysList = (state.delays || []).filter(function(d) { return d.date >= monthStartStr && d.date <= monthEndStr; });
            const monthAttentionItems = projectAttentionItems(project);
            // Crew Performance Rankings - was hardcoded Alpha/Beta/Gamma
            // names with fixed 96.2/93.8/91.4% regardless of what crews
            // actually exist or how they performed. Ranks real crews by
            // their lead's pass rate on inspections logged this month;
            // crews with no inspections this month sort last and show
            // "No data" instead of a fabricated percentage.
            const crewRankings = state.crews.map(c => {
              const theirs = monthInspections.filter(i => i.user === c.lead);
              const passed = theirs.filter(i => i.status === 'pass').length;
              return { name: c.name, lead: c.lead, rate: theirs.length > 0 ? Math.round((passed / theirs.length) * 100) : null };
            }).sort((a, b) => {
              if (a.rate === null && b.rate === null) return 0;
              if (a.rate === null) return 1;
              if (b.rate === null) return -1;
              return b.rate - a.rate;
            }).slice(0, 3);
            // Opt-in via the "Include photos from this month" checkbox on
            // the Reports tab (state.reportOptions.monthlyPhotos) - every
            // source, same reasoning as Weekly's weekPhotos above.
            const monthPhotos = state.reportOptions.monthlyPhotos
              ? buildGalleryPhotos().filter(function(p) { return p.date >= monthStartStr && p.date <= monthEndStr; }).map(function(p) { return { url: toAbsolutePhotoUrl(p.url), label: p.label }; })
              : [];

            const reportContent = \`
              <!DOCTYPE html>
              <html>
              <head>
                <title>\${project?.name || 'Project'} - Monthly Report - \${monthStr}</title>
                <style>
                  * { margin: 0; padding: 0; box-sizing: border-box; }
                  body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #1e293b; background: white; }
                  .report-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #007852; padding-bottom: 20px; margin-bottom: 30px; }
                  .company-brand { display: flex; align-items: center; gap: 14px; }
                  .company-mark { width: 40px; height: 40px; object-fit: contain; flex-shrink: 0; }
                  .company-info h1 { font-size: 32px; font-weight: 800; color: #1e293b; }
                  .company-info .company-name { font-size: 14px; color: #007852; font-weight: 600; text-transform: uppercase; }
                  .report-meta { text-align: right; }
                  .report-meta .report-type { font-size: 12px; color: #64748b; text-transform: uppercase; }
                  .report-meta .report-date { font-size: 24px; font-weight: 700; color: #1e293b; }
                  .project-banner { background: linear-gradient(135deg, #1e293b 0%, #334155 100%); border-radius: 12px; padding: 20px 25px; margin-bottom: 25px; display: flex; justify-content: space-between; align-items: center; }
                  .project-info h2 { font-size: 22px; font-weight: 700; color: white; }
                  .project-info .project-details { font-size: 13px; color: #94a3b8; }
                  .project-badge { background: #007852; color: white; padding: 8px 16px; border-radius: 20px; font-size: 12px; font-weight: 700; text-transform: uppercase; }
                  .section-title { font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 15px; }
                  .kpi-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; margin-bottom: 30px; }
                  .kpi-card { background: white; border: 1px solid #e2e8f0; border-radius: 10px; padding: 15px; text-align: center; }
                  .kpi-card .value { font-size: 24px; font-weight: 800; color: #1e293b; }
                  .kpi-card .label { font-size: 10px; color: #64748b; text-transform: uppercase; margin-top: 4px; }
                  .kpi-card.highlight { background: linear-gradient(135deg, #e3f3ef 0%, #cde9e1 100%); border: 2px solid #007852; }
                  .kpi-card.highlight .value { color: #06432f; }
                  .progress-container { background: #f8fafc; border-radius: 10px; padding: 20px; margin-bottom: 25px; }
                  .progress-bar { height: 24px; background: #e2e8f0; border-radius: 12px; overflow: hidden; }
                  .progress-fill { height: 100%; background: linear-gradient(90deg, #22c55e 0%, #4ade80 100%); border-radius: 12px; }
                  .two-column { display: grid; grid-template-columns: 1fr 1fr; gap: 25px; }
                  .qc-section { background: #f8fafc; border-radius: 10px; padding: 20px; }
                  .qc-stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-bottom: 15px; }
                  .qc-stat { background: white; border-radius: 8px; border: 1px solid #e2e8f0; padding: 15px; text-align: center; }
                  .qc-stat .value { font-size: 28px; font-weight: 800; }
                  .qc-stat.pass .value { color: #16a34a; }
                  .qc-stat.fail .value { color: #dc2626; }
                  .qc-stat.refusal .value { color: #ea580c; }
                  .qc-stat .label { font-size: 11px; color: #64748b; margin-top: 4px; }
                  .crew-rankings { background: #f8fafc; border-radius: 10px; padding: 15px; }
                  .crew-item { display: flex; align-items: center; padding: 12px; border-radius: 8px; margin-bottom: 10px; }
                  .crew-item.gold { background: linear-gradient(135deg, #fef3c7, #fde68a); }
                  .crew-item.silver { background: white; border: 1px solid #e2e8f0; }
                  .crew-item.bronze { background: white; border: 1px solid #e2e8f0; }
                  .crew-rank { font-size: 20px; margin-right: 10px; }
                  .crew-info { flex: 1; }
                  .crew-name { font-weight: 700; color: #1e293b; }
                  .crew-lead { font-size: 11px; color: #64748b; }
                  .crew-stats { text-align: right; }
                  .crew-rate { font-weight: 700; color: #1e293b; }
                  .activity-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                  .activity-table th { background: #1e293b; color: white; padding: 10px 12px; text-align: left; font-size: 10px; font-weight: 600; text-transform: uppercase; }
                  .activity-table td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-size: 12px; color: #334155; }
                  .activity-table tr:nth-child(even) { background: #f8fafc; }
                  .comparison-badge { display: inline-block; padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 600; }
                  .comparison-badge.positive { background: #dcfce7; color: #166534; }
                  .comparison-badge.negative { background: #fee2e2; color: #991b1b; }
                  .notes-section { background: #f0fdf4; border: 2px dashed #22c55e; border-radius: 10px; padding: 20px; margin-top: 25px; }
                  .notes-section h3 { font-size: 14px; font-weight: 700; color: #166534; margin-bottom: 10px; }
                  .notes-content { font-size: 13px; color: #166534; line-height: 1.6; white-space: pre-wrap; }
                  .photo-gallery { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
                  .photo-item { aspect-ratio: 4/3; background: #e2e8f0; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #64748b; font-size: 12px; }
                  .photo-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
                  .report-footer { border-top: 2px solid #e2e8f0; padding-top: 15px; margin-top: 30px; display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; }
                </style>
              </head>
              <body>
                <div class="report-header">
                  \${reportBrandHtml('Monthly Project Report')}
                  <div class="report-meta">
                    <div class="report-type">Executive Summary</div>
                    <div class="report-date">\${monthLabel}</div>
                  </div>
                </div>
                <div class="project-banner">
                  <div class="project-info">
                    <h2>\${project?.name || 'Desert Sun Solar Farm'}</h2>
                    <div class="project-details">\${project?.location || 'Phoenix, AZ'} • Client: \${project?.client || 'NextEra Energy'}</div>
                  </div>
                  \${reportScheduleBlockHtml(project)}
                </div>
                \${reportAttentionHtml(monthAttentionItems)}
                <div class="section-title">Key Performance Indicators</div>
                <div class="kpi-grid">
                  <div class="kpi-card highlight"><div class="value">\${Math.round(((project?.installedPiles || 0) / (project?.totalPiles || 1)) * 100)}%</div><div class="label">Complete</div></div>
                  <div class="kpi-card"><div class="value">\${formatNumber(monthProd)}</div><div class="label">Piles Month</div></div>
                  <div class="kpi-card"><div class="value">\${passRate}%</div><div class="label">QC Pass</div></div>
                  <div class="kpi-card"><div class="value">\${avgDaily}</div><div class="label">Daily Avg</div></div>
                  <div class="kpi-card"><div class="value">\${monthRefusalsList.length}</div><div class="label">Refusals (\${monthRefusalPct}%)</div></div>
                  <div class="kpi-card"><div class="value">\${state.crews.filter(c => c.status === 'active').length}</div><div class="label">Active Crews</div></div>
                </div>
                <div class="section-title">Project Progress</div>
                <div class="progress-container">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span style="font-size: 13px; color: #64748b;">Overall Project Completion</span>
                    <span style="font-size: 14px; font-weight: 700; color: #1e293b;">\${project?.installedPiles || 0} of \${project?.totalPiles || 0} piles (\${Math.round(((project?.installedPiles || 0) / (project?.totalPiles || 1)) * 100)}%)</span>
                  </div>
                  <div class="progress-bar"><div class="progress-fill" style="width: \${Math.round(((project?.installedPiles || 0) / (project?.totalPiles || 1)) * 100)}%;"></div></div>
                </div>
                <div class="two-column">
                  <div>
                    <div class="section-title">Quality Control Analysis</div>
                    <div class="qc-section">
                      <div class="qc-stats">
                        <div class="qc-stat"><div class="value">\${totalInspections}</div><div class="label">Total Inspected</div></div>
                        <div class="qc-stat pass"><div class="value">\${passedInspections}</div><div class="label">Passed</div></div>
                        <div class="qc-stat fail"><div class="value">\${failedInspections}</div><div class="label">Failed</div></div>
                        <div class="qc-stat refusal"><div class="value">\${monthRefusalsList.length}</div><div class="label">Refusals</div></div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div class="section-title">Crew Performance Rankings</div>
                    <div class="crew-rankings">
                      \${crewRankings.length > 0 ? crewRankings.map((c, i) => {
                        // Plain numbered badge instead of a medal emoji - the
                        // same Windows Print-to-PDF font-substitution bug
                        // that garbled weather icons hits medal emoji too.
                        const rankColor = i === 0 ? '#d97706' : i === 1 ? '#94a3b8' : '#b45309';
                        const cls = i === 0 ? 'gold' : i === 1 ? 'silver' : 'bronze';
                        const medal = '<span style="display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:' + rankColor + ';color:#fff;font-weight:700;font-size:13px;">' + (i + 1) + '</span>';
                        return '<div class="crew-item ' + cls + '"><span class="crew-rank">' + medal + '</span><div class="crew-info"><div class="crew-name">' + c.name + '</div><div class="crew-lead">Lead: ' + (c.lead || 'Not assigned') + '</div></div><div class="crew-stats"><div class="crew-rate">' + (c.rate === null ? 'No data' : c.rate + '%') + '</div></div></div>';
                      }).join('') : '<p style="color:#94a3b8;font-size:13px;">No crews on file.</p>'}
                    </div>
                  </div>
                </div>
                <div class="section-title">Delays</div>
                <div class="qc-section" style="margin-bottom:25px;">
                  \${monthDelaysList.length > 0 ? monthDelaysList.map(function(d) { return '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:13px;"><span style="color:#475569;">' + formatDate(d.date) + ' &middot; ' + d.reason.replace(/_/g, ' ') + (d.description ? ' &mdash; ' + d.description : '') + '</span><span style="font-weight:600;color:#1e293b;">' + (d.hoursLost ? d.hoursLost + 'h lost' : '') + '</span></div>'; }).join('') : '<p style="color:#94a3b8;font-size:13px;">No delays recorded this month.</p>'}
                </div>
                <div class="notes-section">
                  <h3>Executive Summary</h3>
                  \${(function() {
                    // Was "exceeded/missed production targets by X%" where X%
                    // was actually monthChange (this month vs last month) -
                    // there was no target anywhere in that sentence, just the
                    // trend figure relabeled as if it were one. Now compares
                    // real production to this project's actual daily target
                    // (monthTarget, computed above). "with all crews
                    // demonstrating strong performance" was unconditional
                    // text printed every single time regardless of what the
                    // real crew rankings said - swapped for the actual
                    // top-ranked crew when this month's inspections produced
                    // one.
                    const topCrew = crewRankings.find(function(c) { return c.rate !== null; });
                    const paceText = monthTargetPct === null ? 'has no daily target set for this project' : (monthTargetPct >= 100 ? 'met its pace target, reaching ' + monthTargetPct + '% of the ' + formatNumber(monthTarget) + '-pile target to date' : 'is behind its pace target, at ' + monthTargetPct + '% of the ' + formatNumber(monthTarget) + '-pile target to date');
                    const crewText = topCrew ? (', with ' + topCrew.name + ' leading crews at a ' + topCrew.rate + '% QC pass rate') : '';
                    return '<div class="notes-content">Performance: ' + monthLabel.split(' ')[0] + ' production ' + paceText + crewText + '. QC pass rate for the month was ' + passRate + '%. Month-over-Month: <span class="comparison-badge ' + (monthChange >= 0 ? 'positive' : 'negative') + '">' + (monthChange >= 0 ? '+' : '') + monthChange + '%</span> compared to previous month.</div>';
                  })()}
                </div>
                \${state.reportOptions.monthlyPhotos ? '<div class="section-title">Photo Documentation</div><div class="photo-gallery">' + (monthPhotos.length > 0 ? monthPhotos.map(function(p) { return '<div class="photo-item"><img src="' + p.url + '" alt="' + p.label + '" title="' + p.label + '"></div>'; }).join('') : '<div class="photo-item">No photos captured this month</div>') + '</div>' : ''}
                <div class="report-footer">
                  <div>Report prepared for: \${project?.client || 'NextEra Energy'} | Submitted by: \${state.company?.name || 'Kruger Energy'} Project Management</div>
                  <div>Distribution: Client, PM, Field Supervisors</div>
                </div>
              </body>
              </html>
            \`;
            openReportWindow(reportContent);
          }

          function generateQCReport() {
            const startDate = state.reportDates.qcStart;
            const endDate = state.reportDates.qcEnd;
            const project = state.currentProject;
            // Was reading startDate/endDate only to print them in the header -
            // every number below (total/passed/failed and the failed-pile
            // table) was the company's all-time inspection history regardless
            // of what range was picked. Now actually scoped to it.
            const rangeInspections = state.inspections.filter(i => { const d = localDateStr(i.timestamp); return d >= startDate && d <= endDate; });
            const total = rangeInspections.length;
            const passed = rangeInspections.filter(i => i.status === 'pass').length;
            const failed = rangeInspections.filter(i => i.status === 'fail').length;
            const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;

            // Failures by reason - fixed order (not by first appearance) so
            // "plumb" is always the same color report to report.
            const failedInRange = rangeInspections.filter(i => i.status === 'fail');
            const reasonRows = QC_REASON_ORDER.map(function(reason, idx) {
              const count = failedInRange.filter(function(i) { return (i.failReason || 'other') === reason; }).length;
              return { label: reason, value: count, color: reportColorFor(idx) };
            });

            // Pile map - current pass/fail/not-yet-inspected status for
            // every pile in the layout. Deliberately NOT scoped to the
            // start/end range above: the map answers "what does the site
            // look like right now", a different question than "how many
            // inspections happened in this window" - scoping it to the
            // date range would leave piles inspected outside the window
            // showing as blank, which misrepresents the real site.
            const qcLayoutRows = reportLayoutRows();
            const qcCellStatus = function(p) {
              if (p.skip) return { skip: true };
              const insp = state.inspections.find(function(i) { return i.pileId === p.pileId; });
              if (!insp) return { color: REPORT_STATUS_COLORS.pending };
              return { color: insp.status === 'pass' ? REPORT_STATUS_COLORS.pass : REPORT_STATUS_COLORS.fail };
            };
            const qcMapLegend = [
              { label: 'Passed', color: REPORT_STATUS_COLORS.pass },
              { label: 'Failed', color: REPORT_STATUS_COLORS.fail },
              { label: 'Not yet inspected', color: REPORT_STATUS_COLORS.pending },
            ];

            // By pile type - only meaningful once a project has real
            // per-type tolerances (Settings -> Racking) and inspections are
            // being recorded in detailed mode against them.
            const activeProfile = state.rackingProfiles.find(function(r) { return r.id === project?.rackingProfileId; });
            const typeSpecs = (activeProfile && activeProfile.pileTypeSpecs) || [];
            const byTypeRows = typeSpecs.map(function(t) {
              const typeInspections = rangeInspections.filter(function(i) { return i.pileType === t.id; });
              const typePassed = typeInspections.filter(function(i) { return i.status === 'pass'; }).length;
              const typeRate = typeInspections.length > 0 ? Math.round((typePassed / typeInspections.length) * 100) : null;
              return { label: t.label || t.profile || 'Type', total: typeInspections.length, passed: typePassed, failed: typeInspections.length - typePassed, rate: typeRate };
            }).filter(function(r) { return r.total > 0; });

            // By inspector - who's recording the most, and their pass rate.
            const byInspector = {};
            rangeInspections.forEach(function(i) {
              const key = i.user || 'Unknown';
              if (!byInspector[key]) byInspector[key] = { name: key, total: 0, passed: 0 };
              byInspector[key].total++;
              if (i.status === 'pass') byInspector[key].passed++;
            });
            const inspectorRows = Object.values(byInspector).sort(function(a, b) { return b.total - a.total; });

            const meterColor = function(rate) { return rate >= 90 ? '#22c55e' : rate >= 70 ? '#eda100' : '#ef4444'; };

            // Needs Attention: any pile currently showing a failed
            // inspection - and only that. This report is specifically
            // about piles/QC, so (per Glen) it does NOT pull in project-
            // level RFI/submittal/punch issues the way Daily/Weekly/
            // Monthly do - those belong on the punch list and
            // daily/weekly/monthly reports, not here. Inspection is
            // upserted one-per-pile (see pile-qaqc-import route), so a
            // 'fail' status IS the current, unresolved state for that pile -
            // there's no separate history of an older fail getting superseded
            // by a later pass to check against.
            const qcStuckFails = state.inspections.filter(function(i) { return i.status === 'fail'; });
            const qcAttentionItems = qcStuckFails.length > 0
              ? ['Pile' + (qcStuckFails.length === 1 ? '' : 's') + ' ' + qcStuckFails.slice(0, 5).map(function(i) { return i.pileId; }).join(', ') + (qcStuckFails.length > 5 ? ' (+' + (qcStuckFails.length - 5) + ' more)' : '') + ' failed QC with no passing re-inspection on record.']
              : [];

            // Narrative summary - same idea as the Daily/Weekly/Monthly
            // reports' auto-generated text, built from this report's own
            // real numbers rather than a template sentence with nothing
            // behind it.
            const qcNarrative = (function() {
              const topReason = reasonRows.slice().sort(function(a, b) { return b.value - a.value; })[0];
              const topInspector = inspectorRows.length > 0 ? inspectorRows.slice().sort(function(a, b) {
                const ra = a.total > 0 ? a.passed / a.total : 0, rb = b.total > 0 ? b.passed / b.total : 0;
                return rb - ra;
              })[0] : null;
              const reasonText = (topReason && topReason.value > 0) ? (', with "' + topReason.label.replace(/_/g, ' ') + '" the most common failure reason (' + topReason.value + ')') : '';
              const inspectorText = topInspector ? ('. ' + topInspector.name + ' logged the most inspections (' + topInspector.total + ', ' + Math.round((topInspector.passed / topInspector.total) * 100) + '% pass rate)') : '';
              return 'Of ' + total + ' inspections in this range, ' + passed + ' passed and ' + failed + ' failed (' + passRate + '% pass rate)' + reasonText + inspectorText + '.';
            })();
            // Always included, no opt-in checkbox - unlike Weekly/Monthly,
            // this report has one clear, unambiguous source to scope to:
            // photos actually taken during a QC inspection (buildGalleryPhotos'
            // source==='inspection'), not every photo on the project in this
            // window. Production/gallery/refusal photos are deliberately
            // excluded even if they fall in the date range.
            const qcPhotos = buildGalleryPhotos()
              .filter(function(p) { return p.source === 'inspection' && p.date >= startDate && p.date <= endDate; })
              .map(function(p) { return { url: toAbsolutePhotoUrl(p.url), label: p.label }; });
            const reportContent = \`
              <!DOCTYPE html>
              <html>
              <head>
                <title>\${project?.name || 'Project'} - QC Report - \${startDate} to \${endDate}</title>
                <style>
                  body { font-family: Arial, sans-serif; padding: 40px; color: #1e293b; }
                  .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #007852; padding-bottom: 20px; }
                  .header h1 { color: #0f172a; margin: 0; font-size: 28px; }
                  .header p { color: #64748b; margin: 5px 0; }
                  .company-mark-centered { width: 40px; height: 40px; object-fit: contain; margin: 0 auto 8px; display: block; }
                  .company-name-centered { font-size: 14px; color: #007852; font-weight: 600; text-transform: uppercase; margin-top: 4px; }
                  .section { margin-bottom: 25px; }
                  .section h2 { color: #a855f7; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
                  .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 15px 0; }
                  .stat-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; text-align: center; }
                  .stat-box .value { font-size: 28px; font-weight: bold; }
                  .stat-box .label { font-size: 11px; color: #64748b; text-transform: uppercase; }
                  .pass { color: #22c55e; }
                  .fail { color: #ef4444; }
                  table { width: 100%; border-collapse: collapse; margin: 15px 0; }
                  th, td { padding: 10px; text-align: left; border-bottom: 1px solid #e2e8f0; }
                  th { background: #f1f5f9; font-weight: 600; }
                  .note { color: #94a3b8; font-size: 11px; margin-top: 8px; }
                  .footer { margin-top: 40px; text-align: center; color: #94a3b8; font-size: 12px; }
                  .notes-section { background: #faf5ff; border: 2px dashed #a855f7; border-radius: 10px; padding: 20px; margin-bottom: 25px; }
                  .notes-section h3 { font-size: 14px; font-weight: 700; color: #6b21a8; margin-bottom: 10px; }
                  .notes-content { font-size: 13px; color: #581c87; line-height: 1.6; white-space: pre-wrap; }
                  .photo-gallery { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
                  .photo-item { aspect-ratio: 4/3; background: #e2e8f0; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #64748b; font-size: 12px; }
                  .photo-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
                </style>
              </head>
              <body>
                <div class="header">
                  \${reportBrandHtmlCentered('Quality Control Report')}
                  <p>\${project?.name || 'SolTrend Pro'} | \${parseLocalDate(startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - \${parseLocalDate(endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  <p style="font-size:12px;color:#a855f7;font-weight:600;">\${reportScheduleLineText(project)}</p>
                </div>
                \${reportAttentionHtml(qcAttentionItems)}
                <div class="notes-section">
                  <h3>Summary</h3>
                  <div class="notes-content">\${qcNarrative}</div>
                </div>
                <div class="section">
                  <h2>Inspection Summary</h2>
                  <div class="stats">
                    <div class="stat-box"><div class="value">\${total}</div><div class="label">Total Inspections</div></div>
                    <div class="stat-box"><div class="value pass">\${passed}</div><div class="label">Passed</div></div>
                    <div class="stat-box"><div class="value fail">\${failed}</div><div class="label">Failed</div></div>
                    <div class="stat-box"><div class="value pass">\${passRate}%</div><div class="label">Pass Rate</div></div>
                  </div>
                  \${reportStackedBar([{ label: 'Passed', value: passed, color: REPORT_STATUS_COLORS.pass }, { label: 'Failed', value: failed, color: REPORT_STATUS_COLORS.fail }])}
                </div>
                <div class="section">
                  <h2>Pile Map</h2>
                  \${reportPileGrid(qcLayoutRows, qcCellStatus, qcMapLegend)}
                  <p class="note">Current status of every pile, not limited to the date range above.</p>
                </div>
                <div class="section">
                  <h2>Failures by Reason</h2>
                  \${reportBarList(reasonRows, 'No failed inspections in this range.')}
                </div>
                \${byTypeRows.length > 0 ? \`
                <div class="section">
                  <h2>By Pile Type</h2>
                  <div style="display:flex;flex-direction:column;gap:10px;">
                    \${byTypeRows.map(function(r) {
                      return '<div style="display:flex;align-items:center;gap:10px;">' +
                        '<div style="width:150px;font-size:12px;color:#475569;text-align:right;flex-shrink:0;">' + r.label + '</div>' +
                        '<div style="flex:1;background:#f1f5f9;border-radius:4px;height:18px;"><div style="width:' + (r.rate ?? 0) + '%;height:100%;background:' + meterColor(r.rate ?? 0) + ';border-radius:4px;"></div></div>' +
                        '<div style="width:150px;font-size:12px;color:#1e293b;font-weight:600;flex-shrink:0;">' + (r.rate ?? 0) + '% (' + r.passed + '/' + r.total + ')</div>' +
                      '</div>';
                    }).join('')}
                  </div>
                </div>
                \` : ''}
                \${inspectorRows.length > 0 ? \`
                <div class="section">
                  <h2>By Inspector</h2>
                  <div style="display:flex;flex-direction:column;gap:10px;">
                    \${inspectorRows.map(function(r) {
                      const rate = r.total > 0 ? Math.round((r.passed / r.total) * 100) : 0;
                      return '<div style="display:flex;align-items:center;gap:10px;">' +
                        '<div style="width:150px;font-size:12px;color:#475569;text-align:right;flex-shrink:0;">' + r.name + '</div>' +
                        '<div style="flex:1;background:#f1f5f9;border-radius:4px;height:18px;"><div style="width:' + rate + '%;height:100%;background:' + meterColor(rate) + ';border-radius:4px;"></div></div>' +
                        '<div style="width:150px;font-size:12px;color:#1e293b;font-weight:600;flex-shrink:0;">' + rate + '% (' + r.passed + '/' + r.total + ')</div>' +
                      '</div>';
                    }).join('')}
                  </div>
                </div>
                \` : ''}
                <div class="section">
                  <h2>Failed Inspections in Range</h2>
                  <table>
                    <thead><tr><th>Pile ID</th><th>Reason</th><th>Inspector</th><th>Time</th></tr></thead>
                    <tbody>
                      \${failedInRange.slice(0, 20).map(i =>
                        '<tr><td>' + i.pileId + '</td><td class="fail">' + (i.failReason || 'N/A') + '</td><td>' + i.user + '</td><td>' + new Date(i.timestamp).toLocaleString() + '</td></tr>'
                      ).join('')}
                      \${failedInRange.length === 0 ? '<tr><td colspan="4" style="text-align:center;color:#94a3b8;">No failed inspections in this range</td></tr>' : ''}
                    </tbody>
                  </table>
                  \${failedInRange.length > 20 ? '<p class="note">+ ' + (failedInRange.length - 20) + ' more not shown - see the Inspections CSV export for the full list.</p>' : ''}
                </div>
                <div class="section">
                  <h2>Photo Documentation</h2>
                  <div class="photo-gallery">\${qcPhotos.length > 0 ? qcPhotos.map(function(p) { return '<div class="photo-item"><img src="' + p.url + '" alt="' + p.label + '" title="' + p.label + '"></div>'; }).join('') : '<div class="photo-item">No inspection photos in this range</div>'}</div>
                  <p class="note">Photos taken during a QC inspection only, in the date range above - not production or Gallery photos.</p>
                </div>
                <div class="footer">
                  <p>Generated by SolTrend Pro | \${new Date().toLocaleString()}</p>
                </div>
              </body>
              </html>
            \`;
            openReportWindow(reportContent);
          }

          function generatePileStatusReport() {
            const project = state.currentProject;
            const statusCounts = {
              pass: state.inspections.filter(i => i.status === 'pass').length,
              fail: state.inspections.filter(i => i.status === 'fail').length,
              refusal: state.refusals.length,
              notstarted: Math.max(0, (project?.totalPiles || 0) - state.inspections.length - state.refusals.length)
            };
            const overviewSegments = [
              { label: 'Passed', value: statusCounts.pass, color: REPORT_STATUS_COLORS.pass },
              { label: 'Failed', value: statusCounts.fail, color: REPORT_STATUS_COLORS.fail },
              { label: 'Refusal', value: statusCounts.refusal, color: REPORT_STATUS_COLORS.refusal },
              { label: 'Pending', value: statusCounts.notstarted, color: REPORT_STATUS_COLORS.pending },
            ];

            // Zone breakdown - only exists once a project has a real custom
            // layout with zones assigned (Settings -> Pile Layout). A
            // project still on the default procedural grid has no zones to
            // report on, so this section just doesn't render for it.
            const isCustom = project?.pileLayoutMode === 'custom' && state.piles.length > 0;
            const zoneRows = [];
            if (isCustom) {
              const byZone = {};
              state.piles.filter(function(p) { return !p.skip; }).forEach(function(p) {
                const zone = p.zone || 'Ungrouped';
                if (!byZone[zone]) byZone[zone] = { pass: 0, fail: 0, refusal: 0, notstarted: 0 };
                const status = getInspectionStatus(p.pileId);
                // This breakdown only has the original 4 columns - a
                // resolved refusal counts toward Passed (it's closed out,
                // same as this table's always meant "no longer a problem
                // at this location"), while Redesign Required still
                // counts as Refusal (engineering hasn't acted yet, so the
                // pile is still an open problem) - same distinction the
                // Refusal Report's Needs Attention check makes.
                const bucket = status === 'resolved' ? 'pass' : status === 'redesign' ? 'refusal' : (status === 'pass' || status === 'fail' || status === 'refusal' ? status : 'notstarted');
                byZone[zone][bucket]++;
              });
              Object.keys(byZone).sort().forEach(function(zone) {
                zoneRows.push({ zone: zone, counts: byZone[zone] });
              });
            }

            const pileStatusAttentionItems = pileAttentionItems(project);
            const pileStatusNarrative = (function() {
              const totalPiles = project?.totalPiles || 0;
              const completionPct = totalPiles > 0 ? Math.round(((project?.installedPiles || 0) / totalPiles) * 100) : 0;
              const zoneText = zoneRows.length > 0 ? ('. ' + zoneRows.length + ' zone' + (zoneRows.length === 1 ? '' : 's') + ' tracked on the custom layout') : '';
              return formatNumber(totalPiles) + ' total piles across the layout: ' + statusCounts.pass + ' passed, ' + statusCounts.fail + ' failed, ' + statusCounts.refusal + ' refused, and ' + statusCounts.notstarted + ' not yet inspected (' + completionPct + '% installed)' + zoneText + '.';
            })();

            const reportContent = \`
              <!DOCTYPE html>
              <html>
              <head>
                <title>\${project?.name || 'Project'} - Pile Status Report - \${localDateStr(Date.now())}</title>
                <style>
                  body { font-family: Arial, sans-serif; padding: 40px; color: #1e293b; }
                  .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #007852; padding-bottom: 20px; }
                  .header h1 { color: #0f172a; margin: 0; font-size: 28px; }
                  .header p { color: #64748b; margin: 5px 0; }
                  .company-mark-centered { width: 40px; height: 40px; object-fit: contain; margin: 0 auto 8px; display: block; }
                  .company-name-centered { font-size: 14px; color: #007852; font-weight: 600; text-transform: uppercase; margin-top: 4px; }
                  .section { margin-bottom: 25px; }
                  .section h2 { color: #06b6d4; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
                  .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 15px 0; }
                  .stat-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; text-align: center; }
                  .stat-box .value { font-size: 28px; font-weight: bold; }
                  .stat-box .label { font-size: 11px; color: #64748b; text-transform: uppercase; }
                  .pass { color: #22c55e; }
                  .fail { color: #ef4444; }
                  .refusal { color: #f97316; }
                  .pending { color: #64748b; }
                  .footer { margin-top: 40px; text-align: center; color: #94a3b8; font-size: 12px; }
                  .notes-section { background: #ecfeff; border: 2px dashed #06b6d4; border-radius: 10px; padding: 20px; margin-bottom: 25px; }
                  .notes-section h3 { font-size: 14px; font-weight: 700; color: #0e7490; margin-bottom: 10px; }
                  .notes-content { font-size: 13px; color: #155e75; line-height: 1.6; white-space: pre-wrap; }
                </style>
              </head>
              <body>
                <div class="header">
                  \${reportBrandHtmlCentered('Pile Status Report')}
                  <p>\${project?.name || 'SolTrend Pro'} | \${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                  <p style="font-size:12px;color:#06b6d4;font-weight:600;">\${reportScheduleLineText(project)}</p>
                </div>
                \${reportAttentionHtml(pileStatusAttentionItems)}
                <div class="notes-section">
                  <h3>Summary</h3>
                  <div class="notes-content">\${pileStatusNarrative}</div>
                </div>
                <div class="section">
                  <h2>Status Overview</h2>
                  <div class="stats">
                    <div class="stat-box"><div class="value pass">\${statusCounts.pass}</div><div class="label">Passed</div></div>
                    <div class="stat-box"><div class="value fail">\${statusCounts.fail}</div><div class="label">Failed</div></div>
                    <div class="stat-box"><div class="value refusal">\${statusCounts.refusal}</div><div class="label">Refusals</div></div>
                    <div class="stat-box"><div class="value pending">\${statusCounts.notstarted}</div><div class="label">Not Started</div></div>
                  </div>
                  \${reportStackedBar(overviewSegments)}
                </div>
                <div class="section">
                  <h2>Pile Map</h2>
                  \${reportPileGrid(reportLayoutRows(), function(p) {
                    if (p.skip) return { skip: true };
                    const status = getInspectionStatus(p.pileId);
                    return { color: status === 'pass' ? REPORT_STATUS_COLORS.pass : status === 'fail' ? REPORT_STATUS_COLORS.fail : status === 'refusal' ? REPORT_STATUS_COLORS.refusal : status === 'redesign' ? REPORT_STATUS_COLORS.redesign : status === 'resolved' ? REPORT_STATUS_COLORS.resolved : REPORT_STATUS_COLORS.pending };
                  }, [
                    { label: 'Passed', color: REPORT_STATUS_COLORS.pass },
                    { label: 'Failed', color: REPORT_STATUS_COLORS.fail },
                    { label: 'Refusal', color: REPORT_STATUS_COLORS.refusal },
                    { label: 'Redesign Required', color: REPORT_STATUS_COLORS.redesign },
                    { label: 'Resolved', color: REPORT_STATUS_COLORS.resolved },
                    { label: 'Not started', color: REPORT_STATUS_COLORS.pending },
                  ])}
                </div>
                <div class="section">
                  <h2>Progress Summary</h2>
                  <p><strong>Total Piles:</strong> \${project?.totalPiles || 0}\${isCustom ? ' (custom layout)' : ''}</p>
                  <p><strong>Completion:</strong> \${Math.round(((project?.installedPiles || 0) / (project?.totalPiles || 1)) * 100)}%</p>
                </div>
                \${zoneRows.length > 0 ? \`
                <div class="section">
                  <h2>Status by Zone</h2>
                  <div style="display:flex;flex-direction:column;gap:12px;">
                    \${zoneRows.map(function(z) {
                      const total = z.counts.pass + z.counts.fail + z.counts.refusal + z.counts.notstarted;
                      return '<div style="display:flex;align-items:center;gap:10px;">' +
                        '<div style="width:110px;font-size:12px;color:#475569;text-align:right;flex-shrink:0;">' + z.zone + ' <span style="color:#94a3b8;">(' + total + ')</span></div>' +
                        '<div style="flex:1;">' + reportMiniBar([
                          { value: z.counts.pass, color: REPORT_STATUS_COLORS.pass },
                          { value: z.counts.fail, color: REPORT_STATUS_COLORS.fail },
                          { value: z.counts.refusal, color: REPORT_STATUS_COLORS.refusal },
                          { value: z.counts.notstarted, color: REPORT_STATUS_COLORS.pending },
                        ], 16, false) + '</div>' +
                      '</div>';
                    }).join('')}
                  </div>
                  <p style="color:#94a3b8;font-size:11px;margin-top:10px;">Green = passed, red = failed, orange = refusal, gray = not started.</p>
                </div>
                \` : ''}
                <div class="footer">
                  <p>Generated by SolTrend Pro | \${new Date().toLocaleString()}</p>
                </div>
              </body>
              </html>
            \`;
            openReportWindow(reportContent);
          }

          // Module Report - the reconciliation math (Procured/Installed/
          // Spares/Broken/Unaccounted, same as the Reconciliation tab) plus
          // enough per-row and serial-level detail to actually act on it:
          // a full per-row scanned/expected/status table (rows run tens,
          // not thousands, so unlike Refusals/barcodes there's no need to
          // cap and point at a CSV), and the Broken/Spares lists capped at
          // 25 each the same way the Refusal Report caps its table - full
          // barcode-level detail for every installed module belongs in the
          // separate Module Serials CSV export instead of bloating this
          // PDF with what could be thousands of rows.
          function generateModuleReport() {
            const project = state.currentProject;
            // Procured (ordered, incl. breakage margin/spares) is a
            // separate field from totalModules (the design/to-install
            // count) - see the schema comment on modulesProcured. Falls
            // back to totalModules when unset so a project nobody's filled
            // this in for yet reconciles exactly as it did before this
            // field existed.
            const procured = project ? (project.modulesProcured ?? project.totalModules ?? 0) : 0;
            const rows = state.moduleRows.slice().sort(function(a, b) { return (a.rowId + '').localeCompare(b.rowId + '', undefined, { numeric: true }); });
            let installed = 0;
            rows.forEach(function(row) { installed += (row.slots || []).filter(function(s) { return s.barcode; }).length; });
            const spares = state.moduleSpares.slice().sort(function(a, b) { return new Date(b.loggedAt) - new Date(a.loggedAt); });
            const broken = state.moduleBroken.slice().sort(function(a, b) { return new Date(b.loggedAt) - new Date(a.loggedAt); });
            // Found broken AFTER install - still counts toward Installed
            // above (the barcode's still in its slot), so this never
            // touches the reconciliation math, it's purely a "needs a
            // swap crew" work list. See ModuleSlot.flaggedBroken.
            const flagged = [];
            rows.forEach(function(row) {
              (row.slots || []).forEach(function(s) { if (s.flaggedBroken) flagged.push({ row: row, slot: s }); });
            });
            flagged.sort(function(a, b) { return new Date(b.slot.flaggedAt) - new Date(a.slot.flaggedAt); });
            const unaccounted = procured - installed - spares.length - broken.length;
            const pct = procured > 0 ? Math.min(100, Math.round((installed / procured) * 1000) / 10) : 0;
            const incompleteRows = rows.filter(function(r) { return r.expectedCount != null && (r.slots || []).length < r.expectedCount; });

            const moduleAttentionItems = [];
            if (procured > 0 && unaccounted !== 0) {
              moduleAttentionItems.push(unaccounted > 0
                ? (unaccounted + ' module' + (unaccounted === 1 ? '' : 's') + ' unaccounted for &mdash; procured ' + procured + ' vs. ' + (installed + spares.length + broken.length) + ' tracked (installed + spares + broken).')
                : ('Installed + Spares + Broken exceeds the procured count by ' + Math.abs(unaccounted) + ' module' + (Math.abs(unaccounted) === 1 ? '' : 's') + ' &mdash; check for a double-scanned barcode or an outdated procured count.'));
            }
            if (incompleteRows.length > 0) {
              const names = incompleteRows.slice(0, 8).map(function(r) { return r.rowId; }).join(', ') + (incompleteRows.length > 8 ? ', &hellip;' : '');
              moduleAttentionItems.push(incompleteRows.length + ' row' + (incompleteRows.length === 1 ? '' : 's') + ' below its expected module count: ' + names + '.');
            }
            if (flagged.length > 0) {
              moduleAttentionItems.push(flagged.length + ' module' + (flagged.length === 1 ? '' : 's') + ' flagged broken in the field and still waiting on a replacement scan.');
            }

            const moduleNarrative = procured > 0
              ? (formatNumber(installed) + ' of ' + formatNumber(procured) + ' procured modules installed (' + pct + '%) across ' + rows.length + ' row' + (rows.length === 1 ? '' : 's') + ', ' + spares.length + ' spare' + (spares.length === 1 ? '' : 's') + ' and ' + broken.length + ' broken logged.')
              : (formatNumber(installed) + ' modules installed across ' + rows.length + ' row' + (rows.length === 1 ? '' : 's') + ', ' + spares.length + ' spare' + (spares.length === 1 ? '' : 's') + ' and ' + broken.length + ' broken logged. Set Modules Procured (or Planned Modules) for this project in Settings to see Unaccounted here.');

            const reconSegments = [
              { label: 'Installed', value: installed, color: '#a855f7' },
              { label: 'Spares', value: spares.length, color: reportColorFor(1) },
              { label: 'Broken', value: broken.length, color: REPORT_STATUS_COLORS.fail },
            ];
            if (unaccounted > 0) reconSegments.push({ label: 'Unaccounted', value: unaccounted, color: REPORT_STATUS_COLORS.pending });

            const rowTableBody = rows.length === 0 ? '<tr><td colspan="5" style="text-align:center;color:#94a3b8;">No rows set up yet</td></tr>' : rows.map(function(r) {
              const scanned = (r.slots || []).length;
              const hasExpected = r.expectedCount != null;
              const incomplete = hasExpected && scanned < r.expectedCount;
              const statusLabel = !hasExpected ? '-' : (incomplete ? 'Incomplete' : 'Complete');
              // Difference = Expected - Scanned: a positive shortfall shows
              // as "-N" (N modules still missing from this row), and
              // scanning MORE than expected (a likely double-scan, or a
              // stale expected count) shows as "+N" rather than being
              // hidden - both are worth a glance at a row level.
              const diff = hasExpected ? r.expectedCount - scanned : null;
              const diffLabel = diff === null ? '-' : (diff > 0 ? ('-' + diff) : (diff < 0 ? ('+' + Math.abs(diff)) : '0'));
              const diffStyle = diff ? ' style="color:#b45309;font-weight:600;"' : '';
              return '<tr' + (incomplete ? ' style="background:#fffbeb;"' : '') + '><td>' + r.rowId + '</td><td>' + scanned + '</td><td>' + (hasExpected ? r.expectedCount : '-') + '</td><td' + diffStyle + '>' + diffLabel + '</td><td' + (incomplete ? ' style="color:#b45309;font-weight:600;"' : '') + '>' + statusLabel + '</td></tr>';
            }).join('');

            const flaggedRowsHtml = flagged.length === 0 ? '<tr><td colspan="6" style="text-align:center;color:#94a3b8;">None currently flagged</td></tr>' : flagged.slice(0, 25).map(function(f) {
              return '<tr><td>' + f.row.rowId + '</td><td>' + f.slot.position + '</td><td>' + (f.slot.barcode || '') + '</td><td>' + (f.slot.flaggedReason || '') + '</td><td>' + (f.slot.flaggedBy || '') + '</td><td>' + formatDate(f.slot.flaggedAt) + '</td></tr>';
            }).join('');

            const reportContent = \`
              <!DOCTYPE html>
              <html>
              <head>
                <title>\${project?.name || 'Project'} - Module Report - \${localDateStr(Date.now())}</title>
                <style>
                  body { font-family: Arial, sans-serif; padding: 40px; color: #1e293b; }
                  .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #007852; padding-bottom: 20px; }
                  .header h1 { color: #0f172a; margin: 0; font-size: 28px; }
                  .header p { color: #64748b; margin: 5px 0; }
                  .company-mark-centered { width: 40px; height: 40px; object-fit: contain; margin: 0 auto 8px; display: block; }
                  .company-name-centered { font-size: 14px; color: #007852; font-weight: 600; text-transform: uppercase; margin-top: 4px; }
                  .section { margin-bottom: 25px; }
                  .section h2 { color: #a855f7; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
                  .stats { display: grid; grid-template-columns: repeat(6, 1fr); gap: 15px; margin: 15px 0; }
                  .stat-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; text-align: center; }
                  .stat-box .value { font-size: 28px; font-weight: bold; color: #a855f7; }
                  .stat-box .value.warn { color: #d97706; }
                  .stat-box .label { font-size: 11px; color: #64748b; text-transform: uppercase; }
                  table { width: 100%; border-collapse: collapse; margin: 15px 0; }
                  th, td { padding: 10px; text-align: left; border-bottom: 1px solid #e2e8f0; }
                  th { background: #f1f5f9; font-weight: 600; }
                  .note { color: #94a3b8; font-size: 11px; margin-top: 8px; }
                  .footer { margin-top: 40px; text-align: center; color: #94a3b8; font-size: 12px; }
                  .notes-section { background: #faf5ff; border: 2px dashed #a855f7; border-radius: 10px; padding: 20px; margin-bottom: 25px; }
                  .notes-section h3 { font-size: 14px; font-weight: 700; color: #6b21a8; margin-bottom: 10px; }
                  .notes-content { font-size: 13px; color: #581c87; line-height: 1.6; white-space: pre-wrap; }
                </style>
              </head>
              <body>
                <div class="header">
                  \${reportBrandHtmlCentered('Module Report')}
                  <p>\${project?.name || 'SolTrend Pro'} | \${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                  <p style="font-size:12px;color:#a855f7;font-weight:600;">\${reportScheduleLineText(project)}</p>
                </div>
                \${reportAttentionHtml(moduleAttentionItems)}
                <div class="notes-section">
                  <h3>Summary</h3>
                  <div class="notes-content">\${moduleNarrative}</div>
                </div>
                <div class="section">
                  <h2>Reconciliation</h2>
                  <div class="stats">
                    <div class="stat-box"><div class="value">\${formatNumber(procured)}</div><div class="label">Procured</div></div>
                    <div class="stat-box"><div class="value">\${formatNumber(installed)}</div><div class="label">Installed</div></div>
                    <div class="stat-box"><div class="value\${flagged.length > 0 ? ' warn' : ''}">\${formatNumber(flagged.length)}</div><div class="label">Flagged</div></div>
                    <div class="stat-box"><div class="value">\${formatNumber(spares.length)}</div><div class="label">Spares</div></div>
                    <div class="stat-box"><div class="value">\${formatNumber(broken.length)}</div><div class="label">Broken</div></div>
                    <div class="stat-box"><div class="value\${unaccounted !== 0 ? ' warn' : ''}">\${formatNumber(unaccounted)}</div><div class="label">Unaccounted</div></div>
                  </div>
                  \${procured > 0 ? reportStackedBar(reconSegments) : '<p class="note">Set Modules Procured (or Planned Modules) for this project in Settings to see a reconciliation breakdown here.</p>'}
                </div>
                <div class="section">
                  <h2>Rows (\${rows.length})</h2>
                  <table>
                    <thead><tr><th>Row</th><th>Scanned</th><th>Expected</th><th>Difference</th><th>Status</th></tr></thead>
                    <tbody>\${rowTableBody}</tbody>
                  </table>
                  <p class="note">For every individual module's row and serial number, use the Module Serials CSV export instead.</p>
                </div>
                <div class="section">
                  <h2>Flagged Broken (\${flagged.length})</h2>
                  <table>
                    <thead><tr><th>Row</th><th>Position</th><th>Barcode</th><th>Reason</th><th>Flagged By</th><th>Date</th></tr></thead>
                    <tbody>\${flaggedRowsHtml}</tbody>
                  </table>
                  <p class="note">Found broken after install, still counted as Installed above until replaced or resolved &mdash; see the Module Map for the live list.</p>
                  \${flagged.length > 25 ? '<p class="note">+ ' + (flagged.length - 25) + ' more not shown - see the Module Map in the app for the full list.</p>' : ''}
                </div>
                <div class="footer">
                  <p>Generated by SolTrend Pro | \${new Date().toLocaleString()}</p>
                </div>
              </body>
              </html>
            \`;
            openReportWindow(reportContent);
          }

          function generateRefusalReport() {
            const startDate = state.reportDates.refusalStart;
            const endDate = state.reportDates.refusalEnd;
            const project = state.currentProject;
            // Status/method filter (Glen: "toggle any combination of
            // refusals for the refusal report") - same idea as the Punch
            // List's status filter, plus a method sub-filter for resolved
            // ones. A refusal's own status field drives it (open /
            // redesign_required / resolved), not getInspectionStatus() -
            // this report is specifically about refusals, including ones
            // a later inspection has since superseded elsewhere.
            const refusalStatusSel = state.reportOptions.refusalStatuses;
            const refusalReportMethods = remediationMethodsFor(project);
            const refusalMethodsOff = state.reportOptions.refusalMethodsOff || {};
            // Previously ignored any notion of a date range entirely - every
            // number here was the company's all-time refusal history. Now
            // scoped the same way the QC report already was.
            const rangeRefusals = state.refusals.filter(function(r) {
              const d = localDateStr(r.timestamp);
              if (d < startDate || d > endDate) return false;
              const status = r.status || 'open';
              if (!refusalStatusSel[status]) return false;
              if (status === 'resolved' && refusalReportMethods.length > 0) {
                const mIdx = refusalReportMethods.indexOf(r.remediationMethod);
                if (mIdx >= 0 && refusalMethodsOff[mIdx]) return false;
              }
              return true;
            });
            // A blank grey map reads as broken, but it's the correct
            // result whenever the date range genuinely has nothing in it -
            // this project's refusals can all sit on one bulk-logged day
            // (Glen: "Every report I've run for refusals comes back with a
            // blank grey map no matter which combination of selections I
            // make" - turned out every one of Hogan's 623 refusals was
            // logged on 2026-10-31, well outside the report's default
            // 30-day window, so no combination of Status/Method checkboxes
            // could ever show anything without first widening the date
            // range). Surface that explicitly instead of leaving the map
            // to just sit there empty with no explanation.
            const allRefusalDates = state.refusals.map(function(r) { return localDateStr(r.timestamp); }).filter(Boolean).sort();
            const refusalRangeEmptyNotice = rangeRefusals.length > 0 ? null : (
              allRefusalDates.length === 0
                ? 'No refusals have been logged for this project yet.'
                : 'No refusals fall in ' + parseLocalDate(startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' - ' + parseLocalDate(endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' with the current Status/Method selections. This project\\'s refusals on file run ' + parseLocalDate(allRefusalDates[0]).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' - ' + parseLocalDate(allRefusalDates[allRefusalDates.length - 1]).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' - widen the date range above to include them.'
            );
            const refusalReportScopeText = (function() {
              const STATUS_LABEL = { open: 'Open', redesign_required: 'Redesign Required', resolved: 'Resolved' };
              const selectedKeys = Object.keys(STATUS_LABEL).filter(function(k) { return refusalStatusSel[k]; });
              if (selectedKeys.length === 0) return 'No statuses selected';
              const base = selectedKeys.length === 3 ? 'All Statuses' : selectedKeys.map(function(k) { return STATUS_LABEL[k]; }).join(', ');
              if (!refusalStatusSel.resolved || refusalReportMethods.length === 0) return base;
              const excludedCount = refusalReportMethods.filter(function(m, i) { return refusalMethodsOff[i]; }).length;
              return excludedCount === 0 ? base : base + ' (excluding ' + excludedCount + ' resolved method' + (excludedCount === 1 ? '' : 's') + ')';
            })();
            const avgDepth = rangeRefusals.length > 0 ? Math.round(rangeRefusals.reduce((s, r) => s + (r.achievedDepth || 0), 0) / rangeRefusals.length) : 0;
            const avgShortfallReport = rangeRefusals.length > 0 ? Math.round(rangeRefusals.reduce((s, r) => s + ((r.targetDepth || 72) - (r.achievedDepth || 0)), 0) / rangeRefusals.length) : 0;

            const reasonRows = REFUSAL_REASON_ORDER.map(function(reason, idx) {
              const count = rangeRefusals.filter(function(r) { return (r.reason || 'other') === reason; }).length;
              return { label: reason, value: count, color: reportColorFor(idx) };
            });

            // Shortfall severity - how far short of target depth, bucketed.
            // A refusal with a small shortfall is barely worth flagging; a
            // huge one may point at a real change to the foundation design.
            const SHORTFALL_BUCKETS = [
              { label: '< 12"', min: 0, max: 12 },
              { label: '12-24"', min: 12, max: 24 },
              { label: '24-48"', min: 24, max: 48 },
              { label: '48"+', min: 48, max: Infinity },
            ];
            const shortfallRows = SHORTFALL_BUCKETS.map(function(b, idx) {
              const count = rangeRefusals.filter(function(r) {
                const shortfall = (r.targetDepth || 72) - (r.achievedDepth || 0);
                return shortfall >= b.min && shortfall < b.max;
              }).length;
              // A single hue, light -> dark: magnitude, not identity, so a
              // sequential ramp rather than the categorical set above.
              const seqBlues = ['#cde2fb', '#6da7ec', '#256abf', '#0d366b'];
              return { label: b.label, value: count, color: seqBlues[idx] };
            });

            // Zone breakdown - only meaningful once a project has a real
            // custom pile layout with zones (Settings -> Pile Layout).
            const isCustom = project?.pileLayoutMode === 'custom' && state.piles.length > 0;
            const zoneRows = [];
            if (isCustom) {
              const byZone = {};
              rangeRefusals.forEach(function(r) {
                const pile = state.piles.find(function(p) { return p.pileId === r.pileId; });
                const zone = (pile && pile.zone) || 'Ungrouped';
                byZone[zone] = (byZone[zone] || 0) + 1;
              });
              Object.keys(byZone).sort(function(a, b) { return byZone[b] - byZone[a]; }).forEach(function(zone, idx) {
                zoneRows.push({ label: zone, value: byZone[zone], color: reportColorFor(idx) });
              });
            }

            // Pile map - built from rangeRefusals (the exact same date +
            // Status + Method selections the "Include" checkboxes above
            // already compute for the rest of this report), colored by
            // status the same way the live Pile Map is: open = orange,
            // redesign required = purple, resolved = its own remediation
            // method's color. Previously this always drew from
            // state.refusals directly - every refusal ever logged,
            // completely ignoring every checkbox and the date range -
            // colored by reason instead of status, which in practice was
            // almost always a single reason ("obstruction"), so toggling
            // any selection visibly changed nothing (Glen: "the pile
            // status selections do nothing and the report generates the
            // exact same map with one color").
            const refusalLayoutRows = reportLayoutRows();
            const refusalCellStatus = function(p) {
              if (p.skip) return { skip: true };
              const ref = rangeRefusals.find(function(r) { return r.pileId === p.pileId; });
              if (!ref) return { color: '#e2e8f0' };
              const status = ref.status || 'open';
              if (status === 'resolved') return { color: remediationColorFor(ref.remediationMethod, project) };
              if (status === 'redesign_required') return { color: REPORT_STATUS_COLORS.redesign };
              return { color: REPORT_STATUS_COLORS.refusal };
            };
            const refusalMapLegend = [
              { label: 'Open', color: REPORT_STATUS_COLORS.refusal },
              { label: 'Redesign Required', color: REPORT_STATUS_COLORS.redesign },
            ].concat(refusalReportMethods.map(function(m) {
              return { label: m, color: remediationColorFor(m, project) };
            })).concat([{ label: 'No refusal in range', color: '#e2e8f0' }]);

            // Needs Attention: any large-shortfall refusal (48"+) that
            // hasn't since been resolved by a real follow-up inspection
            // (getInspectionStatus() checks Inspection before falling back
            // to Refusal, so it still reads 'refusal' here only when
            // nothing has superseded it), on top of the same open-refusal/
            // redesign-required items the Pile Status Report surfaces.
            // This report is specifically about refusals, so (per Glen) it
            // does NOT pull in project-level RFI/submittal/punch issues -
            // those belong on the punch list and daily/weekly/monthly
            // reports, not here.
            const refusalAttentionItems = (function() {
              const items = pileAttentionItems(project);
              const unresolvedBigShortfalls = rangeRefusals.filter(function(r) {
                const shortfall = (r.targetDepth || 72) - (r.achievedDepth || 0);
                // 'refusal' (still open) and 'redesign' (engineering
                // hasn't acted yet) both still need attention; only
                // 'resolved' means it's actually been closed out.
                const status = getInspectionStatus(r.pileId);
                return shortfall >= 48 && (status === 'refusal' || status === 'redesign');
              });
              if (unresolvedBigShortfalls.length > 0) {
                items.push('Pile' + (unresolvedBigShortfalls.length === 1 ? '' : 's') + ' ' + unresolvedBigShortfalls.slice(0, 5).map(function(r) { return r.pileId; }).join(', ') + (unresolvedBigShortfalls.length > 5 ? ' (+' + (unresolvedBigShortfalls.length - 5) + ' more)' : '') + ' refused 48"+ short of target depth with no resolving re-inspection on record.');
              }
              return items;
            })();

            // Narrative summary - mirrors the other reports' auto-generated
            // text, built from this report's own computed numbers.
            const refusalNarrative = (function() {
              const topReason = reasonRows.slice().sort(function(a, b) { return b.value - a.value; })[0];
              const reasonText = (topReason && topReason.value > 0) ? (', most often due to "' + topReason.label.replace(/_/g, ' ') + '" (' + topReason.value + ')') : '';
              const bigBucket = shortfallRows[shortfallRows.length - 1];
              const bigText = (bigBucket && bigBucket.value > 0) ? ('. ' + bigBucket.value + ' refusal' + (bigBucket.value === 1 ? '' : 's') + ' came in 48"+ short of target depth') : '';
              return rangeRefusals.length + ' refusal' + (rangeRefusals.length === 1 ? '' : 's') + ' logged in this range, averaging ' + avgShortfallReport + '" short of target depth' + reasonText + bigText + '.';
            })();
            // Always included, no opt-in checkbox - same reasoning as QC's
            // qcPhotos above: scoped to buildGalleryPhotos' source==='refusal'
            // (photos actually attached to a refusal record), not every
            // photo on the project in this window.
            const refusalPhotos = buildGalleryPhotos()
              .filter(function(p) { return p.source === 'refusal' && p.date >= startDate && p.date <= endDate; })
              .map(function(p) { return { url: toAbsolutePhotoUrl(p.url), label: p.label }; });

            const reportContent = \`
              <!DOCTYPE html>
              <html>
              <head>
                <title>\${project?.name || 'Project'} - Refusal Report - \${startDate} to \${endDate}</title>
                <style>
                  body { font-family: Arial, sans-serif; padding: 40px; color: #1e293b; }
                  .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #007852; padding-bottom: 20px; }
                  .header h1 { color: #0f172a; margin: 0; font-size: 28px; }
                  .header p { color: #64748b; margin: 5px 0; }
                  .company-mark-centered { width: 40px; height: 40px; object-fit: contain; margin: 0 auto 8px; display: block; }
                  .company-name-centered { font-size: 14px; color: #007852; font-weight: 600; text-transform: uppercase; margin-top: 4px; }
                  .section { margin-bottom: 25px; }
                  .section h2 { color: #f97316; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
                  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin: 15px 0; }
                  .stat-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; text-align: center; }
                  .stat-box .value { font-size: 28px; font-weight: bold; color: #f97316; }
                  .stat-box .label { font-size: 11px; color: #64748b; text-transform: uppercase; }
                  table { width: 100%; border-collapse: collapse; margin: 15px 0; }
                  th, td { padding: 10px; text-align: left; border-bottom: 1px solid #e2e8f0; }
                  th { background: #f1f5f9; font-weight: 600; }
                  .note { color: #94a3b8; font-size: 11px; margin-top: 8px; }
                  .footer { margin-top: 40px; text-align: center; color: #94a3b8; font-size: 12px; }
                  .notes-section { background: #fff7ed; border: 2px dashed #f97316; border-radius: 10px; padding: 20px; margin-bottom: 25px; }
                  .notes-section h3 { font-size: 14px; font-weight: 700; color: #9a3412; margin-bottom: 10px; }
                  .notes-content { font-size: 13px; color: #7c2d12; line-height: 1.6; white-space: pre-wrap; }
                  .photo-gallery { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
                  .photo-item { aspect-ratio: 4/3; background: #e2e8f0; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #64748b; font-size: 12px; }
                  .photo-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
                </style>
              </head>
              <body>
                <div class="header">
                  \${reportBrandHtmlCentered('Refusal Analysis Report')}
                  <p>\${project?.name || 'SolTrend Pro'} | \${parseLocalDate(startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - \${parseLocalDate(endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  <p style="font-size:11px;color:#64748b;">Scope: \${refusalReportScopeText}</p>
                  <p style="font-size:12px;color:#f97316;font-weight:600;">\${reportScheduleLineText(project)}</p>
                </div>
                \${reportAttentionHtml(refusalAttentionItems)}
                <div class="notes-section">
                  <h3>Summary</h3>
                  <div class="notes-content">\${refusalNarrative}</div>
                </div>
                <div class="section">
                  <h2>Key Metrics</h2>
                  <div class="stats">
                    <div class="stat-box"><div class="value">\${rangeRefusals.length}</div><div class="label">Total Refusals</div></div>
                    <div class="stat-box"><div class="value">\${avgDepth}"</div><div class="label">Avg Achieved Depth</div></div>
                    <div class="stat-box"><div class="value">\${avgShortfallReport}"</div><div class="label">Avg Shortfall</div></div>
                  </div>
                </div>
                <div class="section">
                  <h2>Refusal Map</h2>
                  \${refusalRangeEmptyNotice ? '<div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:12px 16px;margin-bottom:12px;font-size:13px;color:#9a3412;">' + refusalRangeEmptyNotice + '</div>' : ''}
                  \${reportPileGrid(refusalLayoutRows, refusalCellStatus, refusalMapLegend)}
                  <p class="note">Reflects the Status/Method selections and date range above - Scope: \${refusalReportScopeText}.</p>
                </div>
                <div class="section">
                  <h2>Refusals by Reason</h2>
                  \${reportBarList(reasonRows, 'No refusals in this range.')}
                </div>
                <div class="section">
                  <h2>Shortfall Severity</h2>
                  \${reportBarList(shortfallRows, 'No refusals in this range.')}
                </div>
                \${zoneRows.length > 0 ? \`
                <div class="section">
                  <h2>Refusals by Zone</h2>
                  \${reportBarList(zoneRows, 'No refusals in this range.')}
                </div>
                \` : ''}
                <div class="section">
                  <h2>Refusals in Range</h2>
                  <table>
                    <thead><tr><th>Pile ID</th><th>Reason</th><th>Target Depth</th><th>Achieved</th><th>Shortfall</th><th>Status</th><th>Resolution</th></tr></thead>
                    <tbody>
                      \${rangeRefusals.slice(0, 25).map(r => {
                        const statusLabel = r.status === 'resolved' ? 'Resolved' : r.status === 'redesign_required' ? 'Redesign Required' : 'Open';
                        return '<tr><td>' + r.pileId + '</td><td class="capitalize">' + r.reason + '</td><td>' + r.targetDepth + '"</td><td>' + (r.achievedDepth || 'N/A') + '"</td><td>' + (r.achievedDepth ? (r.targetDepth - r.achievedDepth) + '"' : '-') + '</td><td>' + statusLabel + '</td><td>' + (r.resolutionNotes || '-') + '</td></tr>';
                      }).join('')}
                      \${rangeRefusals.length === 0 ? '<tr><td colspan="7" style="text-align:center;color:#94a3b8;">No refusals in this range</td></tr>' : ''}
                    </tbody>
                  </table>
                  \${rangeRefusals.length > 25 ? '<p class="note">+ ' + (rangeRefusals.length - 25) + ' more not shown - see the Refusals CSV export for the full list.</p>' : ''}
                </div>
                <div class="section">
                  <h2>Photo Documentation</h2>
                  <div class="photo-gallery">\${refusalPhotos.length > 0 ? refusalPhotos.map(function(p) { return '<div class="photo-item"><img src="' + p.url + '" alt="' + p.label + '" title="' + p.label + '"></div>'; }).join('') : '<div class="photo-item">No refusal photos in this range</div>'}</div>
                  <p class="note">Photos attached to a refusal only, in the date range above - not inspection, production, or Gallery photos.</p>
                </div>
                <div class="footer">
                  <p>Generated by SolTrend Pro | \${new Date().toLocaleString()}</p>
                </div>
              </body>
              </html>
            \`;
            openReportWindow(reportContent);
          }

          // Punch List Report status-filter segments (Reports tab, Option
          // 1 of the mockups) - unlike the old standalone chips, these all
          // sit in one bar whose fourth segment ("All") visually reflects
          // the other three combined, so toggling any single one has to
          // render() to keep All's highlighted/not-highlighted state
          // honest.
          function setPunchReportStatus(key, on) { state.reportOptions.punchStatuses[key] = on; render(); }
          function setPunchReportStatusAll() {
            state.reportOptions.punchStatuses = { open: true, in_progress: true, resolved: true };
            render();
          }
          // Refusal Report status/method filters (see refusalCheckboxGroup/
          // refusalMethodGroup above).
          function setRefusalReportStatus(key, on) { state.reportOptions.refusalStatuses[key] = on; render(); }
          function setRefusalReportStatusAll() {
            state.reportOptions.refusalStatuses = { open: true, redesign_required: true, resolved: true };
            render();
          }
          function toggleRefusalReportMethod(idx) {
            const off = state.reportOptions.refusalMethodsOff || (state.reportOptions.refusalMethodsOff = {});
            off[idx] = !off[idx];
            render();
          }
          // Punch List Report - unlike every other report here, this one
          // isn't a date-ranged summary with aggregate stats; Glen wants
          // the opposite: every single item (all statuses by default),
          // fully detailed - number, status, priority, location, who it's
          // assigned to, who logged it and when, due date, resolved date,
          // notes, and BOTH photo sets - one item per numbered block
          // instead of a condensed table row, since a table can't hold
          // full notes text and two photo galleries per item. Filtered by
          // status via the chips above, not by date.
          function generatePunchListReport() {
            const project = state.currentProject;
            const sel = state.reportOptions.punchStatuses;
            const STATUS_LABEL = { open: 'Open', in_progress: 'In Progress', resolved: 'Resolved' };
            const selectedKeys = Object.keys(STATUS_LABEL).filter(function(k) { return sel[k]; });
            const scopeText = selectedKeys.length === 3 ? 'All Statuses' : (selectedKeys.length === 0 ? 'No statuses selected' : selectedKeys.map(function(k) { return STATUS_LABEL[k]; }).join(', '));

            // Sort numerically by the PI-### number (not string order, so
            // PI-010 doesn't sort before PI-002) - falls back to createdAt
            // for the rare pre-numbering item that somehow still has none.
            const items = state.punchItems
              .filter(function(p) { return sel[p.status]; })
              .slice()
              .sort(function(a, b) {
                const an = a.number ? parseInt(a.number.replace(/\\D/g, ''), 10) : null;
                const bn = b.number ? parseInt(b.number.replace(/\\D/g, ''), 10) : null;
                if (an !== null && bn !== null) return an - bn;
                if (an !== null) return -1;
                if (bn !== null) return 1;
                return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
              });

            const counts = {
              open: state.punchItems.filter(function(p) { return p.status === 'open'; }).length,
              in_progress: state.punchItems.filter(function(p) { return p.status === 'in_progress'; }).length,
              resolved: state.punchItems.filter(function(p) { return p.status === 'resolved'; }).length,
            };

            const statusBadge = function(status) {
              const map = {
                open: { bg: '#fee2e2', fg: '#b91c1c', label: 'Open' },
                in_progress: { bg: '#fef3c7', fg: '#92400e', label: 'In Progress' },
                resolved: { bg: '#dcfce7', fg: '#15803d', label: 'Resolved' },
              };
              const m = map[status] || map.open;
              return '<span class="badge" style="background:' + m.bg + ';color:' + m.fg + ';">' + m.label + '</span>';
            };
            const priorityBadge = function(priority) {
              const map = { high: { bg: '#fee2e2', fg: '#b91c1c' }, medium: { bg: '#fef3c7', fg: '#92400e' }, low: { bg: '#e2e8f0', fg: '#475569' } };
              const m = map[priority] || map.medium;
              return '<span class="badge capitalize" style="background:' + m.bg + ';color:' + m.fg + ';">' + (priority || 'medium') + '</span>';
            };
            const photoStrip = function(photos, label, labelColor) {
              if (!photos || photos.length === 0) return '';
              return '<div class="item-photos"><span class="meta-label" style="color:' + labelColor + ';">' + label + '</span><div class="photo-gallery">' +
                photos.map(function(ph) { return '<div class="photo-item"><img src="' + toAbsolutePhotoUrl(ph.url) + '" alt="' + label + '"></div>'; }).join('') +
                '</div></div>';
            };

            const itemBlocks = items.map(function(p) {
              const overdue = p.dueDate && p.status !== 'resolved' && parseLocalDate(p.dueDate).getTime() < Date.now();
              return '' +
                '<div class="item">' +
                  '<div class="item-head">' +
                    '<div class="item-num">' + (p.number || '—') + '</div>' +
                    '<div class="item-title">' +
                      '<p class="item-desc">' + escapeHtml(p.description) + '</p>' +
                      '<div class="item-badges">' + statusBadge(p.status) + priorityBadge(p.priority) + '</div>' +
                    '</div>' +
                  '</div>' +
                  '<div class="item-meta">' +
                    '<div><span class="meta-label">Location</span><span>' + (p.location || '—') + '</span></div>' +
                    '<div><span class="meta-label">Assigned To</span><span>' + (p.assignedTo || '—') + '</span></div>' +
                    '<div><span class="meta-label">Logged By</span><span>' + (p.createdBy || '—') + '</span></div>' +
                    '<div><span class="meta-label">Logged</span><span>' + (p.createdAt ? formatDate(p.createdAt) : '—') + '</span></div>' +
                    '<div><span class="meta-label">Due</span><span' + (overdue ? ' style="color:#dc2626;font-weight:700;"' : '') + '>' + (p.dueDate ? formatDate(p.dueDate) + (overdue ? ' (overdue)' : '') : '—') + '</span></div>' +
                    '<div><span class="meta-label">Resolved</span><span>' + (p.resolvedAt ? formatDate(p.resolvedAt) : '—') + '</span></div>' +
                  '</div>' +
                  (p.notes ? '<div class="item-notes"><span class="meta-label">Notes</span><p>' + p.notes + '</p></div>' : '') +
                  photoStrip(p.photos, 'Reported', '#64748b') +
                  photoStrip(p.resolutionPhotos, 'Proof of Fix', '#15803d') +
                '</div>';
            }).join('');

            const reportContent = \`
              <!DOCTYPE html>
              <html>
              <head>
                <title>\${project?.name || 'Project'} - Punch List Report - \${localDateStr(Date.now())}</title>
                <style>
                  body { font-family: Arial, sans-serif; padding: 40px; color: #1e293b; }
                  .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #007852; padding-bottom: 20px; }
                  .header h1 { color: #0f172a; margin: 0; font-size: 28px; }
                  .header p { color: #64748b; margin: 5px 0; }
                  .company-mark-centered { width: 40px; height: 40px; object-fit: contain; margin: 0 auto 8px; display: block; }
                  .company-name-centered { font-size: 14px; color: #007852; font-weight: 600; text-transform: uppercase; margin-top: 4px; }
                  .section { margin-bottom: 25px; }
                  .section h2 { color: #0d9488; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
                  .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 15px 0; }
                  .stat-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; text-align: center; }
                  .stat-box .value { font-size: 28px; font-weight: bold; color: #0d9488; }
                  .stat-box .label { font-size: 11px; color: #64748b; text-transform: uppercase; }
                  .note { color: #94a3b8; font-size: 11px; margin-top: 8px; }
                  .footer { margin-top: 40px; text-align: center; color: #94a3b8; font-size: 12px; }
                  .item { border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; margin-bottom: 14px; page-break-inside: avoid; }
                  .item-head { display: flex; gap: 12px; align-items: flex-start; margin-bottom: 10px; }
                  .item-num { background: #0f172a; color: white; font-weight: 700; font-size: 12px; padding: 6px 10px; border-radius: 8px; white-space: nowrap; font-family: 'Courier New', monospace; }
                  .item-title { flex: 1; }
                  .item-desc { font-size: 14px; font-weight: 600; margin: 0 0 6px; white-space: pre-wrap; }
                  .item-badges { display: flex; gap: 6px; }
                  .badge { padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
                  .item-meta { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px 16px; font-size: 12px; margin-bottom: 8px; padding-top: 4px; }
                  .meta-label { display: block; font-size: 10px; text-transform: uppercase; color: #94a3b8; margin-bottom: 2px; }
                  .item-notes { margin-top: 6px; }
                  .item-notes p { font-size: 12px; color: #334155; margin: 2px 0 0; white-space: pre-wrap; }
                  .item-photos { margin-top: 10px; }
                  .photo-gallery { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; margin-top: 4px; }
                  .photo-item { aspect-ratio: 4/3; background: #e2e8f0; border-radius: 6px; overflow: hidden; }
                  .photo-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
                </style>
              </head>
              <body>
                <div class="header">
                  \${reportBrandHtmlCentered('Punch List Report')}
                  <p>\${project?.name || 'SolTrend Pro'} | \${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  <p style="font-size:12px;color:#0d9488;font-weight:600;">Showing: \${scopeText}</p>
                </div>
                <div class="section">
                  <h2>Summary</h2>
                  <div class="stats">
                    <div class="stat-box"><div class="value">\${items.length}</div><div class="label">Items in this report</div></div>
                    <div class="stat-box"><div class="value">\${counts.open}</div><div class="label">Open (all time)</div></div>
                    <div class="stat-box"><div class="value">\${counts.in_progress}</div><div class="label">In Progress (all time)</div></div>
                    <div class="stat-box"><div class="value">\${counts.resolved}</div><div class="label">Resolved (all time)</div></div>
                  </div>
                </div>
                <div class="section">
                  <h2>Items (\${items.length})</h2>
                  \${itemBlocks || '<p class="note">No punch items match the selected statuses.</p>'}
                </div>
                <div class="footer">
                  <p>Generated by SolTrend Pro | \${new Date().toLocaleString()}</p>
                </div>
              </body>
              </html>
            \`;
            openReportWindow(reportContent);
          }

          // Portfolio Report - a company-wide rollup across every active
          // project, for execs who need the whole book of business on one
          // page rather than opening each project's reports in turn. Reuses
          // the exact per-project computation renderActiveProjectsTable()
          // already does for the live dashboard (schedule status/phase/
          // timing from the milestone helpers, open RFI/submittal/punch
          // counts from the server-filtered project.rfis/submittals/
          // punchItems), just rendered into the same printable template
          // style as the other six reports instead of that table's Tailwind
          // markup. It's a current-state snapshot, not a date-ranged
          // report, so unlike the others it has no date picker.
          function generatePortfolioReport() {
            // Same company-wide-rollup reasoning as renderActiveProjectsTable()
            // above (which this report's per-project rows otherwise mirror):
            // a completed project's numbers shouldn't keep padding the
            // portfolio totals. Still fully visible elsewhere - just not here.
            const projects = state.projects.filter(function(p) { return p.status !== 'archived' && p.status !== 'completed'; });
            const now = Date.now();

            const rows = projects.map(function(project) {
              const scheduleStatus = projectScheduleStatus(project.milestones);
              const phase = currentMilestonePhase(project.milestones);
              const timing = scheduleTiming(project);
              const rfis = project.rfis || [];
              const submittals = project.submittals || [];
              const punchItems = project.punchItems || [];
              const rfiBlocking = rfis.filter(function(r) { return r.blocking; });
              const subOverdue = submittals.filter(function(s) { return s.dueDate && parseLocalDate(s.dueDate).getTime() < now; });
              const punchOverdue = punchItems.filter(function(p) { return p.dueDate && parseLocalDate(p.dueDate).getTime() < now; });
              const pilesPct = project.totalPiles > 0 ? Math.round((project.installedPiles / project.totalPiles) * 100) : 0;
              return { project: project, scheduleStatus: scheduleStatus, phase: phase, timing: timing, rfis: rfis, submittals: submittals, punchItems: punchItems, rfiBlocking: rfiBlocking, subOverdue: subOverdue, punchOverdue: punchOverdue, pilesPct: pilesPct };
            });

            const totalPiles = projects.reduce(function(s, p) { return s + (p.totalPiles || 0); }, 0);
            const installedPiles = projects.reduce(function(s, p) { return s + (p.installedPiles || 0); }, 0);
            const totalPassed = projects.reduce(function(s, p) { return s + (p.passedInspections || 0); }, 0);
            const totalFailed = projects.reduce(function(s, p) { return s + (p.failedInspections || 0); }, 0);
            const totalRefusals = projects.reduce(function(s, p) { return s + (p.refusalCount || 0); }, 0);
            const overallPct = totalPiles > 0 ? Math.round((installedPiles / totalPiles) * 100) : 0;
            const portfolioPassRate = (totalPassed + totalFailed) > 0 ? Math.round((totalPassed / (totalPassed + totalFailed)) * 100) : 0;
            const atRiskCount = rows.filter(function(r) { return r.scheduleStatus.label === 'Behind' || r.scheduleStatus.label === 'At Risk'; }).length;

            // Company-wide Needs Attention: every open-item flag any single
            // project's report would raise, rolled up here with the project
            // name on each line so it still reads clearly out of context.
            const portfolioAttentionItems = [];
            rows.forEach(function(r) {
              projectAttentionItems(r.project).forEach(function(item) {
                portfolioAttentionItems.push('<strong>' + r.project.name + ':</strong> ' + item);
              });
            });

            const portfolioNarrative = projects.length === 0
              ? 'No active projects in the portfolio.'
              : projects.length + ' active project' + (projects.length === 1 ? '' : 's') + ' totaling ' + formatNumber(totalPiles) + ' piles, ' + overallPct + '% installed company-wide. ' +
                (atRiskCount > 0 ? atRiskCount + ' project' + (atRiskCount === 1 ? '' : 's') + ' currently At Risk or Behind schedule' : 'All projects currently On Track or without a schedule set') +
                '. Portfolio QC pass rate: ' + portfolioPassRate + '%, with ' + formatNumber(totalRefusals) + ' total refusals on record.';

            const reportContent = \`
              <!DOCTYPE html>
              <html>
              <head>
                <title>\${state.company?.name || 'Kruger Energy'} - Portfolio Report - \${localDateStr(now)}</title>
                <style>
                  * { margin: 0; padding: 0; box-sizing: border-box; }
                  body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #1e293b; background: white; }
                  .report-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #007852; padding-bottom: 20px; margin-bottom: 25px; }
                  .company-brand { display: flex; align-items: center; gap: 14px; }
                  .company-mark { width: 40px; height: 40px; object-fit: contain; flex-shrink: 0; }
                  .company-info h1 { font-size: 28px; font-weight: 800; color: #1e293b; }
                  .company-info .company-name { font-size: 14px; color: #007852; font-weight: 600; text-transform: uppercase; }
                  .report-meta { text-align: right; }
                  .report-meta .report-type { font-size: 12px; color: #64748b; text-transform: uppercase; }
                  .report-meta .report-date { font-size: 20px; font-weight: 700; color: #1e293b; }
                  .section-title { font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 15px; }
                  .kpi-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; margin-bottom: 25px; }
                  .kpi-card { background: white; border: 1px solid #e2e8f0; border-radius: 10px; padding: 15px; text-align: center; }
                  .kpi-card .value { font-size: 24px; font-weight: 800; color: #1e293b; }
                  .kpi-card .label { font-size: 10px; color: #64748b; text-transform: uppercase; margin-top: 4px; }
                  .kpi-card.highlight { background: linear-gradient(135deg, #e3f3ef 0%, #cde9e1 100%); border: 2px solid #007852; }
                  .kpi-card.highlight .value { color: #06432f; }
                  table { width: 100%; border-collapse: collapse; margin: 15px 0; }
                  th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #e2e8f0; font-size: 12px; }
                  th { background: #1e293b; color: white; font-size: 10px; font-weight: 600; text-transform: uppercase; }
                  tr:nth-child(even) td { background: #f8fafc; }
                  .notes-section { background: #eef2ff; border: 2px dashed #6366f1; border-radius: 10px; padding: 20px; margin-bottom: 25px; }
                  .notes-section h3 { font-size: 14px; font-weight: 700; color: #3730a3; margin-bottom: 10px; }
                  .notes-content { font-size: 13px; color: #312e81; line-height: 1.6; white-space: pre-wrap; }
                  .report-footer { border-top: 2px solid #e2e8f0; padding-top: 15px; margin-top: 30px; display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; }
                </style>
              </head>
              <body>
                <div class="report-header">
                  \${reportBrandHtml('Portfolio Report')}
                  <div class="report-meta">
                    <div class="report-type">Company-Wide Snapshot</div>
                    <div class="report-date">\${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                  </div>
                </div>
                \${reportAttentionHtml(portfolioAttentionItems)}
                <div class="notes-section">
                  <h3>Executive Summary</h3>
                  <div class="notes-content">\${portfolioNarrative}</div>
                </div>
                <div class="section-title">Portfolio KPIs</div>
                <div class="kpi-grid">
                  <div class="kpi-card highlight"><div class="value">\${projects.length}</div><div class="label">Active Projects</div></div>
                  <div class="kpi-card"><div class="value">\${formatNumber(totalPiles)}</div><div class="label">Total Piles</div></div>
                  <div class="kpi-card"><div class="value">\${overallPct}%</div><div class="label">Installed</div></div>
                  <div class="kpi-card"><div class="value">\${portfolioPassRate}%</div><div class="label">QC Pass Rate</div></div>
                  <div class="kpi-card"><div class="value">\${formatNumber(totalRefusals)}</div><div class="label">Total Refusals</div></div>
                </div>
                <div class="section-title">Projects</div>
                <table>
                  <thead><tr><th>Project</th><th>Piles</th><th>Phase</th><th>Schedule</th><th>Est. Finish</th><th>Open RFIs</th><th>Open Submittals</th><th>Open Punch</th></tr></thead>
                  <tbody>
                    \${rows.length > 0 ? rows.map(function(r) {
                      const p = r.project;
                      return '<tr>' +
                        '<td><strong>' + p.name + '</strong><br><span style="color:#64748b;font-size:11px;">' + (p.location || '') + '</span></td>' +
                        '<td>' + r.pilesPct + '%</td>' +
                        '<td>' + (r.phase ? r.phase.phase + ' (' + (r.phase.percentComplete || 0) + '%)' : '<span style="color:#94a3b8;">No phase logged</span>') + '</td>' +
                        '<td><span style="background:' + r.scheduleStatus.bg + ';color:' + r.scheduleStatus.fg + ';padding:3px 10px;border-radius:12px;font-size:11px;font-weight:700;text-transform:uppercase;">' + r.scheduleStatus.label + '</span></td>' +
                        '<td style="color:' + (r.timing ? r.timing.hex : '#64748b') + ';">' + (r.timing ? r.timing.text : '—') + '</td>' +
                        '<td style="' + (r.rfiBlocking.length > 0 ? 'color:#dc2626;font-weight:700;' : '') + '">' + r.rfis.length + '</td>' +
                        '<td style="' + (r.subOverdue.length > 0 ? 'color:#dc2626;font-weight:700;' : '') + '">' + r.submittals.length + '</td>' +
                        '<td style="' + (r.punchOverdue.length > 0 ? 'color:#dc2626;font-weight:700;' : '') + '">' + r.punchItems.length + '</td>' +
                      '</tr>';
                    }).join('') : '<tr><td colspan="8" style="text-align:center;color:#94a3b8;">No active projects.</td></tr>'}
                  </tbody>
                </table>
                <div class="report-footer">
                  <div>Kruger Energy &middot; via SolTrend Pro | \${new Date().toLocaleString()}</div>
                  <div>\${projects.length} project\${projects.length === 1 ? '' : 's'}</div>
                </div>
              </body>
              </html>
            \`;
            openReportWindow(reportContent);
          }

          function showToast(message, type) {
            const toast = document.createElement('div');
            toast.className = 'fixed top-4 right-4 z-50 px-4 py-3 rounded-lg text-sm font-medium ' + 
              (type === 'success' ? 'bg-green-600 text-white' : type === 'error' ? 'bg-red-600 text-white' : 'bg-blue-600 text-white');
            toast.textContent = message;
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 3000);
          }

          // HEATMAP
          function renderHeatMap() {
            const { zoom, totalRows, pilesPerRow, search } = state.heatmap;
            const cellSize = Math.round(20 * zoom);
            // The row-number label's font has its own ~15px line-height
            // (Tailwind's text-[10px] default leading). Below cellSize 15
            // (zoom < 0.75) that line-height - not the shrinking cells -
            // is what was setting each row's height, so zooming out below
            // 50% barely shrank the map at all. Tying the label's
            // font-size/line-height to cellSize (capped at the original
            // 10px/15px so normal zoom levels render unchanged) lets rows
            // actually shrink to the cell size at low zoom.
            const labelStyle = 'font-size:' + Math.min(10, cellSize) + 'px; line-height:' + Math.min(15, cellSize) + 'px';
            const term = (search || '').trim().toLowerCase();
            const isCustom = state.currentProject?.pileLayoutMode === 'custom' && state.piles && state.piles.length > 0;
            const remediationMethodsList = (function() { try { return JSON.parse(state.currentProject?.remediationMethods || '[]'); } catch (e) { return []; } })();
            // Method filter row (Glen: "select a method from the top and
            // the map displays only those selections... multiple
            // selections"). methodFilter is sparse {methodIndex: true};
            // redesignFilter is Redesign Required's own toggle alongside
            // it. No chips active = no filtering, same as before this
            // existed. A cell passes the filter if it's a resolved pile
            // whose remediation method is one of the checked ones, or a
            // redesign-required pile when that chip is checked.
            const methodFilter = state.heatmap.methodFilter || {};
            const redesignFilterOn = !!state.heatmap.redesignFilter;
            const methodFilterOn = redesignFilterOn || Object.keys(methodFilter).some(function(k) { return methodFilter[k]; });
            function passesMethodFilter(cellStatus, pileId) {
              if (!methodFilterOn) return true;
              if (cellStatus === 'redesign') return redesignFilterOn;
              if (cellStatus === 'resolved') {
                const ref = state.refusals.find(function(r) { return r.pileId === pileId; });
                const mIdx = remediationMethodsList.indexOf(ref && ref.remediationMethod);
                return mIdx >= 0 && !!methodFilter[mIdx];
              }
              return false;
            }
            let matchCount = 0;
            let rows = '';
            let headerNote = 'Showing all ' + totalRows + ' rows';
            if (isCustom) {
              // Real layout: group by row (as imported/entered, not a fixed
              // rectangle), sorted by position within each row, and grouped
              // under zone headers when the piles carry a zone. A "skip"
              // pile is a gap/obstacle placeholder - it still occupies a
              // cell so the row's real shape is visible, but it's not
              // clickable and doesn't count toward matches.
              const activeProfile = state.rackingProfiles.find(function(r) { return r.id === state.currentProject?.rackingProfileId; });
              const typeLabels = {};
              ((activeProfile && activeProfile.pileTypeSpecs) || []).forEach(function(t) { typeLabels[t.id] = t.label || t.profile || 'Type'; });
              const byRow = {};
              state.piles.forEach(function(p) { (byRow[p.row] = byRow[p.row] || []).push(p); });
              const rowNums = Object.keys(byRow).map(Number).sort(function(a, b) { return a - b; });
              let realPileCount = 0;
              let currentZone = undefined;
              rowNums.forEach(function(rowNum) {
                const rowPiles = byRow[rowNum].slice().sort(function(a, b) { return a.position - b.position; });
                const rowZone = rowPiles.find(function(p) { return p.zone; })?.zone || null;
                if (rowZone !== currentZone) {
                  currentZone = rowZone;
                  rows += '<div class="text-xs font-semibold text-amber-400/90 uppercase tracking-wider mt-3 mb-1 first:mt-0">' + (rowZone || 'Ungrouped') + '</div>';
                }
                let cells = '';
                rowPiles.forEach(function(p) {
                  if (p.skip) {
                    cells += '<span class="heat-cell-gap" style="width: ' + cellSize + 'px; height: ' + cellSize + 'px" title="Gap / obstacle"></span>';
                    return;
                  }
                  realPileCount++;
                  const isMatch = !term || p.pileId.indexOf(term) !== -1;
                  if (term && isMatch) matchCount++;
                  const typeLabel = p.pileType && typeLabels[p.pileType] ? typeLabels[p.pileType] : (p.color || '');
                  const cellStatus = getInspectionStatus(p.pileId);
                  const cellMethodIdx = cellStatus === 'resolved' ? remediationMethodsList.indexOf((state.refusals.find(function(r) { return r.pileId === p.pileId; }) || {}).remediationMethod) : -1;
                  const resolvedStyle = cellStatus === 'resolved' ? '; background:' + remediationColorFor((state.refusals.find(function(r) { return r.pileId === p.pileId; }) || {}).remediationMethod) : '';
                  const borderColor = p.color ? p.color.toLowerCase().replace(/\s+/g, '') : '';
                  const isDimmed = (term && !isMatch) || !passesMethodFilter(cellStatus, p.pileId);
                  cells += '<button onclick="showPileDetails(\\'' + p.pileId + '\\')" data-cell-status="' + cellStatus + '" data-method-idx="' + cellMethodIdx + '" class="heat-cell status-' + cellStatus + (isDimmed ? ' dimmed' : '') + '" style="width: ' + cellSize + 'px; height: ' + cellSize + 'px' + (borderColor && borderColor !== 'nocolor' ? '; border-bottom: 3px solid ' + borderColor : '') + resolvedStyle + '" title="' + p.pileId + (typeLabel ? ' · ' + typeLabel : '') + '"></button>';
                });
                rows += '<div class="flex items-center gap-0.5 mb-0.5"><span class="row-label w-8 text-slate-400 font-mono text-right pr-1" style="' + labelStyle + '">' + rowNum + '</span>' + cells + '</div>';
              });
              headerNote = 'Custom layout · ' + realPileCount + ' piles across ' + rowNums.length + ' rows';
            } else {
              for (let row = 1; row <= totalRows; row++) {
                let cells = '';
                for (let pile = 1; pile <= pilesPerRow; pile++) {
                  const pileId = row + '-' + pile;
                  const isMatch = !term || pileId.indexOf(term) !== -1;
                  if (term && isMatch) matchCount++;
                  const cellStatus = getInspectionStatus(pileId);
                  const cellMethodIdx = cellStatus === 'resolved' ? remediationMethodsList.indexOf((state.refusals.find(function(r) { return r.pileId === pileId; }) || {}).remediationMethod) : -1;
                  const resolvedStyle = cellStatus === 'resolved' ? '; background:' + remediationColorFor((state.refusals.find(function(r) { return r.pileId === pileId; }) || {}).remediationMethod) : '';
                  const isDimmed = (term && !isMatch) || !passesMethodFilter(cellStatus, pileId);
                  cells += '<button onclick="showPileDetails(\\'' + pileId + '\\')" data-cell-status="' + cellStatus + '" data-method-idx="' + cellMethodIdx + '" class="heat-cell status-' + cellStatus + (isDimmed ? ' dimmed' : '') + '" style="width: ' + cellSize + 'px; height: ' + cellSize + 'px' + resolvedStyle + '" title="' + pileId + '"></button>';
                }
                rows += '<div class="flex items-center gap-0.5 mb-0.5"><span class="row-label w-8 text-slate-400 font-mono text-right pr-1" style="' + labelStyle + '">' + row + '</span>' + cells + '</div>';
              }
            }
            const editLayoutBtn = hasRole('manager') ? '<button onclick="state.settingsTab=\\'pileLayout\\'; navigateTo(\\'settings\\')" class="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-xs font-medium flex items-center gap-1.5">' + icon('layout-grid', 'w-3.5 h-3.5') + ' Edit Layout</button>' : '';
            // The map card below used to be a flat max-height: 60vh
            // regardless of actual screen size - on a tall desktop monitor
            // that left a few hundred px of dead space under the card
            // (Glen's complaint: "the card only goes down 3/4 of the
            // screen"), while on a short window it could still run the
            // card off-screen. Measured the real rendered layout instead of
            // guessing: on a desktop/lg viewport the card starts 168px from
            // the top (header row + legend/search row + their gaps + main's
            // own top padding) regardless of window width, so
            // max-h-[calc(100vh-190px)] uses nearly all of what's actually
            // left, with ~24px of breathing room at the bottom to match
            // main's own pb-6. Mobile subtracts more for the extra fixed
            // top header bar (main's pt-16, see render()). This still
            // scrolls internally past that point - 1484 piles at 100% zoom
            // is taller than any one screen can show at once - but it lets
            // a given zoom level show far more of the map before that
            // internal scrollbar kicks in, instead of wasting most of a
            // tall screen on an arbitrary 60% cap.
            return '<div class="space-y-4 animate-fade-in"><div class="flex items-center justify-between"><div><h1 class="font-display text-2xl font-bold text-white">Pile Map</h1><p class="text-slate-400">' + headerNote + '</p></div><div class="flex items-center gap-2">' + editLayoutBtn + '<button onclick="zoomOut()" class="p-2 bg-slate-700 rounded-lg text-slate-300">' + icon('zoom-out', 'w-4 h-4') + '</button><span class="text-sm text-slate-400 w-12 text-center">' + Math.round(zoom * 100) + '%</span><button onclick="zoomIn()" class="p-2 bg-slate-700 rounded-lg text-slate-300">' + icon('zoom-in', 'w-4 h-4') + '</button></div></div><div class="flex flex-wrap items-center gap-3 bg-slate-800/50 border border-slate-700 rounded-xl p-3"><div class="flex items-center gap-2"><div class="w-3 h-3 rounded bg-green-500"></div><span class="text-xs text-slate-300">Passed</span></div><div class="flex items-center gap-2"><div class="w-3 h-3 rounded bg-red-500"></div><span class="text-xs text-slate-300">Failed</span></div><div class="flex items-center gap-2"><div class="w-3 h-3 rounded bg-orange-500"></div><span class="text-xs text-slate-300">Refusal</span></div><div class="flex items-center gap-2"><div class="w-3 h-3 rounded bg-slate-500"></div><span class="text-xs text-slate-300">Not Started</span></div>' + '<button onclick="togglePileMapRedesignFilter()" class="flex items-center gap-2 rounded px-1 -mx-1 ' + (redesignFilterOn ? 'ring-1 ring-white/70 bg-white/10' : 'hover:bg-white/5') + '"><div class="w-3 h-3 rounded" style="background:#a855f7"></div><span class="text-xs text-slate-300">Redesign Required</span></button>' + remediationMethodsList.map(function(m, idx) { const on = !!methodFilter[idx]; return '<button onclick="togglePileMapMethodFilter(' + idx + ')" class="flex items-center gap-2 rounded px-1 -mx-1 ' + (on ? 'ring-1 ring-white/70 bg-white/10' : 'hover:bg-white/5') + '"><div class="w-3 h-3 rounded" style="background:' + remediationColorFor(m) + '"></div><span class="text-xs text-slate-300">' + escapeHtml(m) + '</span></button>'; }).join('') + (methodFilterOn ? '<button onclick="clearPileMapFilters()" class="text-xs text-amber-400 hover:text-amber-300 underline">Clear filter</button>' : '') + '<div class="flex items-center gap-2 ml-auto"><input type="text" id="pileMapSearch" value="' + (search || '') + '" oninput="filterPileMap(this.value)" placeholder="Search pile, e.g. 12-7" class="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-xs w-40">' + (term ? '<span class="text-xs text-slate-400">' + matchCount + ' match' + (matchCount === 1 ? '' : 'es') + '</span>' : '') + '</div></div><div class="bg-slate-800/50 border border-slate-700 rounded-xl p-4 overflow-x-auto overflow-y-auto max-h-[calc(100vh-254px)] lg:max-h-[calc(100vh-190px)] min-h-[240px]"><div class="inline-block">' + rows + '</div></div></div><div id="pileModal" class="fixed inset-0 z-50 hidden items-center justify-center p-4 modal-backdrop"><div class="bg-slate-800 border border-slate-700 rounded-xl max-w-sm w-full" id="pileModalContent"></div></div>';
          }

          // Live-filters the pile map as the user types without a full
          // render() - re-rendering on every keystroke would rebuild this
          // same search input and drop focus/cursor position mid-word.
          // Whether a cell with this status/method passes the Pile Map's
          // method-filter row (see renderHeatMap's passesMethodFilter,
          // which this mirrors for the fast DOM-only path below - search
          // keystrokes restyle cells directly instead of a full render()
          // for responsiveness, so this needs the same logic without a
          // render).
          function methodFilterOnNow() {
            const methodFilter = state.heatmap.methodFilter || {};
            return !!state.heatmap.redesignFilter || Object.keys(methodFilter).some(function(k) { return methodFilter[k]; });
          }
          function passesMethodFilterLive(status, methodIdx) {
            if (!methodFilterOnNow()) return true;
            if (status === 'redesign') return !!state.heatmap.redesignFilter;
            if (status === 'resolved') return methodIdx >= 0 && !!(state.heatmap.methodFilter || {})[methodIdx];
            return false;
          }
          function filterPileMap(value) {
            state.heatmap.search = value;
            const term = value.trim().toLowerCase();
            document.querySelectorAll('.heat-cell').forEach(function(cell) {
              const pid = cell.getAttribute('title') || '';
              const match = !term || pid.indexOf(term) !== -1;
              const status = cell.getAttribute('data-cell-status') || '';
              const methodIdx = parseInt(cell.getAttribute('data-method-idx') || '-1', 10);
              const dim = (!!term && !match) || !passesMethodFilterLive(status, methodIdx);
              cell.classList.toggle('dimmed', dim);
            });
          }
          // Method-filter chips above the Pile Map (Glen: "select a method
          // from the top and the map displays only those selections...
          // multiple selections"). Index-based, like removeRemediationMethod
          // above, so a method's own text never has to go into an onclick
          // string. A full render() (not the fast DOM path filterPileMap
          // uses) is fine here - these are occasional clicks, not keystrokes.
          function togglePileMapMethodFilter(idx) {
            const f = state.heatmap.methodFilter || (state.heatmap.methodFilter = {});
            f[idx] = !f[idx];
            render();
          }
          function togglePileMapRedesignFilter() {
            state.heatmap.redesignFilter = !state.heatmap.redesignFilter;
            render();
          }
          function clearPileMapFilters() {
            state.heatmap.methodFilter = {};
            state.heatmap.redesignFilter = false;
            render();
          }

          function showPileDetails(pileId) {
            // A background refresh (loadProjectData, triggered by the
            // visibilitychange listener below whenever the tab/app regains
            // focus) clears state.inspections/state.refusals and rebuilds
            // them from scratch across an awaited Promise.all. render()
            // is suppressed for that whole window (renderSuppressCount),
            // so the heat-cells stay visually frozen on the last good
            // paint - but a tap landing in that window asked
            // getInspectionStatus() a question against momentarily-empty
            // arrays and got a confident, wrong "Not Started" back. Bail
            // out instead of showing that.
            if (renderSuppressCount > 0) { alert('Still refreshing data - try again in a moment.'); return; }
            const modal = document.getElementById('pileModal');
            const content = document.getElementById('pileModalContent');
            const status = getInspectionStatus(pileId);
            const inspection = state.inspections.find(i => i.pileId === pileId);
            const refusal = state.refusals.find(r => r.pileId === pileId);
            const refusalMethod = (refusal && refusal.remediationMethod) || '';
            const labels = { pass: { label: 'Passed', color: 'text-green-400', bg: 'bg-green-500/10', icon: 'check-circle' }, fail: { label: 'Failed', color: 'text-red-400', bg: 'bg-red-500/10', icon: 'x-circle' }, refusal: { label: 'Refusal', color: 'text-orange-400', bg: 'bg-orange-500/10', icon: 'alert-triangle' }, notstarted: { label: 'Not Started', color: 'text-slate-400', bg: 'bg-slate-500/10', icon: 'circle' }, redesign: { label: 'Redesign Required', color: 'text-purple-400', bg: 'bg-purple-500/10', icon: 'alert-octagon' }, resolved: { label: refusalMethod ? 'Resolved - ' + refusalMethod : 'Resolved', color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: 'check-circle' } };
            const info = labels[status] || labels.notstarted;
            const timeString = (inspection || refusal)?.timestamp ? new Date((inspection || refusal).timestamp).toLocaleString() : 'N/A';
            const userString = (inspection || refusal)?.user || 'Unknown';
            content.innerHTML = '<div class="p-5 border-b border-slate-700/50 flex justify-between items-center"><h3 class="font-display text-lg font-bold text-white">Pile ' + pileId + '</h3><button onclick="closePileModal()" class="p-1 text-slate-400 hover:text-white">' + icon('x', 'w-5 h-5') + '</button></div><div class="p-5"><div class="flex items-center gap-3 mb-4"><div class="w-10 h-10 rounded-full ' + info.bg + ' flex items-center justify-center ' + info.color + '">' + icon(info.icon, 'w-5 h-5') + '</div><div><span class="' + info.color + ' font-bold text-lg">' + info.label + '</span><p class="text-xs text-slate-400">' + (status !== 'notstarted' ? 'Recorded' : 'No data') + '</p></div></div>' + (status !== 'notstarted' ? '<div class="space-y-2 mb-4 text-sm"><div class="flex justify-between text-slate-300"><span class="text-slate-400">Inspector:</span><span>' + userString + '</span></div><div class="flex justify-between text-slate-300"><span class="text-slate-400">Timestamp:</span><span>' + timeString + '</span></div>' + (inspection?.depth ? '<div class="flex justify-between text-slate-300"><span class="text-slate-400">Depth:</span><span>' + inspection.depth + '"</span></div>' : '') + (inspection?.plumbNS ? '<div class="flex justify-between text-slate-300"><span class="text-slate-400">Plumb N-S:</span><span>' + inspection.plumbNS + '°</span></div>' : '') + ((status === 'refusal' || status === 'redesign' || status === 'resolved') ? '<div class="flex justify-between text-slate-300"><span class="text-slate-400">Reason:</span><span class="capitalize">' + (refusal?.reason || 'N/A') + '</span></div>' + (refusal?.achievedDepth ? '<div class="flex justify-between text-slate-300"><span class="text-slate-400">Achieved Depth:</span><span>' + refusal.achievedDepth + '"</span></div>' : '') + (refusal?.notes ? '<div class="flex justify-between text-slate-300"><span class="text-slate-400">Notes:</span><span class="text-right whitespace-pre-wrap">' + escapeHtml(refusal.notes) + '</span></div>' : '') + (refusal?.resolutionNotes ? '<div class="flex justify-between text-slate-300"><span class="text-slate-400">Resolution Notes:</span><span class="text-right whitespace-pre-wrap">' + escapeHtml(refusal.resolutionNotes) + '</span></div>' : '') : '') + '</div>' : '') + '<div class="grid grid-cols-2 gap-2 mt-4">' + ((status === 'fail' || status === 'refusal' || status === 'redesign' || status === 'resolved') ? '<button onclick="reinspectPile(\\'' + pileId + '\\')" class="w-full py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('refresh-cw', 'w-4 h-4') + ' Reinspect</button><button onclick="deletePileRecord(\\'' + pileId + '\\')" class="w-full py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('trash-2', 'w-4 h-4') + ' Delete</button><button onclick="closePileModal()" class="col-span-2 w-full py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg font-medium text-sm">Close</button>' : status === 'notstarted' ? '<button onclick="reinspectPile(\\'' + pileId + '\\')" class="col-span-2 w-full py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('plus', 'w-4 h-4') + ' Inspect Now</button>' : '<button onclick="deletePileRecord(\\'' + pileId + '\\')" class="w-full py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg font-medium text-sm flex items-center justify-center gap-2">' + icon('trash-2', 'w-4 h-4') + ' Delete</button><button onclick="closePileModal()" class="w-full py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg font-medium text-sm">Close</button>') + '</div></div>';
            modal.classList.remove('hidden'); modal.classList.add('flex'); lucide.createIcons();
          }
          // Looks the tapped pile up by its real pileId to get its actual
          // grid row/position - NOT parsed from the pileId string, which
          // for a custom layout is a different numbering scheme entirely
          // (see resolvePileAt() above). Falls back to parsing for
          // grid-mode projects, where there's no Pile record to look up
          // and the string IS the row/position.
          function reinspectPile(pileId) {
            const match = state.piles.find(function(p) { return p.pileId === pileId; });
            if (match) { state.currentRow = match.row; state.currentPile = match.position; }
            else { const { row, pile } = parsePileId(pileId); state.currentRow = row; state.currentPile = pile; }
            syncInspectionPileTypeFromLayout(); closePileModal(); navigateTo('inspection');
          }
          function closePileModal() { document.getElementById('pileModal').classList.add('hidden'); }
          // Lets a misclicked QC inspection or refusal be removed straight
          // from the pile map, instead of it being stuck on the pile
          // permanently. Works out which record type this pile actually
          // has (inspection vs. refusal) from its current status, since
          // they're different tables/endpoints under the hood.
          async function deletePileRecord(pileId) {
            if (renderSuppressCount > 0) { alert('Still refreshing data - try again in a moment.'); return; }
            const status = getInspectionStatus(pileId);
            if (status === 'notstarted') return;
            const isRefusal = status === 'refusal' || status === 'redesign' || status === 'resolved';
            if (!confirm('Delete this ' + (isRefusal ? 'refusal' : 'inspection') + ' for pile ' + pileId + '? This cannot be undone.')) return;
            hapticFeedback();
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const endpoint = (isRefusal ? '/api/refusals' : '/api/inspections') + '?projectId=' + encodeURIComponent(projectId) + '&pileId=' + encodeURIComponent(pileId);
              const res = await fetch(endpoint, { method: 'DELETE' });
              if (!res.ok) {
                const err = await res.json().catch(function() { return {}; });
                alert(err.error || 'Failed to delete. Please try again.');
                return;
              }
              if (isRefusal) {
                state.refusals = state.refusals.filter(function(r) { return r.pileId !== pileId; });
                state.openRefusals = Math.max(0, (state.openRefusals || 0) - 1);
              } else {
                state.inspections = state.inspections.filter(function(i) { return i.pileId !== pileId; });
              }
              closePileModal();
              render();
            } catch (e) {
              console.error('Delete pile record error:', e);
              alert('Failed to delete. Please try again.');
            }
          }
          // Min zoom used to be 0.5 (10px cells), which on a big custom
          // layout - Hogan's is 70 display rows, up to 56 piles wide - is
          // still taller than most screens (70 rows * 12px ~= 840px), so
          // there was no zoom level that showed the whole site at once.
          // 0.15 (3px cells, ~5px per row) gets a 70-row layout under
          // 350px tall, comfortably fitting on screen for a full-site
          // overview; zoom back in to click individual piles.
          function zoomIn() { state.heatmap.zoom = Math.min(2, state.heatmap.zoom + 0.25); render(); }
          function zoomOut() { state.heatmap.zoom = Math.max(0.15, state.heatmap.zoom - 0.25); render(); }

          // MODULE SCAN - see claude/module-barcode-scanning-design.md.
          // Bluetooth scanners run in keyboard-wedge mode: each scan types
          // the barcode into whatever has focus, then sends Enter. #module
          // ScanInput stays focused the whole time Scan mode is open (see
          // focusModuleScanInput, called after every render that happens
          // while scanning) so a scan always lands there with no tapping.
          // Switches between Module Map's three sub-tabs (map/reconcile/
          // inventory). Scan is its own nav item now, reached via
          // navigateTo('moduleScan') instead of a tab value here.
          function setModuleTab(tab) {
            state.moduleTab = tab;
            state.moduleDetailCell = null;
            state.moduleRowSettingsId = null;
            render();
          }
          function setModuleScanKind(kind) {
            state.moduleScanKind = kind;
            state.moduleConflict = null;
            render();
            focusModuleScanInput();
          }
          function setModuleBrokenReason(reason) { state.moduleBrokenReason = reason; render(); focusModuleScanInput(); }
          function focusModuleScanInput() {
            const el = document.getElementById('moduleScanInput');
            if (el) el.focus();
          }
          function moduleScanInputKeydown(event) {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            handleModuleScanInput(event.target.value);
            event.target.value = '';
          }
          // Single entry point for every scan, regardless of which of the
          // three kinds (Modules/Spare/Broken) is active. No ROWTAG-
          // handling here anymore - rows are picked by tapping them from
          // the pre-built list (renderModuleScanTab), never created from a
          // scan, so this is purely "is a row selected yet or not."
          // Spare/Broken never have a row context at all (confirmed
          // decision - see design doc).
          function handleModuleScanInput(raw) {
            const code = (raw || '').trim();
            state.moduleScanInput = '';
            if (!code) { focusModuleScanInput(); return; }
            // A conflict is awaiting Skip/Move - ignore further scans until
            // it's resolved rather than silently processing past it.
            if (state.moduleConflict || state.moduleScanSubmitting) { focusModuleScanInput(); return; }
            if (state.moduleScanKind === 'module') {
              if (!state.moduleCurrentRowId) {
                state.moduleLastScan = { ok: false, text: 'Pick a row above before scanning modules.' };
                render(); focusModuleScanInput();
                return;
              }
              submitModuleSlotScan(code, false);
            } else if (state.moduleScanKind === 'spare') {
              submitModuleSpareScan(code, false);
            } else {
              submitModuleBrokenScan(code, false);
            }
          }
          function resumeModuleRowById(id) {
            const row = state.moduleRows.find(function(r) { return r.id === id; });
            if (!row) return;
            state.moduleCurrentRowId = id;
            state.moduleLastScan = { ok: true, text: 'Resumed row ' + row.rowId + ' - ' + row.slots.length + ' scanned so far' };
            render(); focusModuleScanInput();
          }
          function endModuleRow() {
            state.moduleCurrentRowId = null;
            state.moduleLastScan = null;
            state.moduleScanRowSearch = '';
            render(); focusModuleScanInput();
          }
          function filterModuleScanRows(value) { state.moduleScanRowSearch = value; render(); }
          // Settings -> Module Rows (manager+). Pre-building the project's
          // expected rows here is what Scan Mode's row picker shows -
          // rows are never created from the scan screen itself (see
          // handleModuleScanInput). Find-or-create on the server, same
          // call Scan Mode's old ROWTAG- flow used to make, just invoked
          // from Settings instead of from a barcode scan - existing rows
          // are a no-op, never an error, so pasting an overlapping list
          // twice is always safe.
          // expectedCount is optional - pass it when pre-building a row
          // that should show "scanned / expected" (and flag as incomplete
          // once scanning starts) from the moment it's created. It's only
          // ever applied on CREATE here (see the matching comment on the
          // server) - correcting an existing row's count always goes
          // through updateModuleRowExpectedCount instead, so re-adding an
          // already-set row from a pasted list is never destructive.
          async function addModuleRow(rowId, expectedCount) {
            rowId = (rowId || '').trim();
            if (!rowId) return { ok: false, rowId: rowId, error: 'Blank row ID' };
            const existing = state.moduleRows.find(function(r) { return r.rowId === rowId; });
            if (existing) return { ok: true, rowId: rowId, skipped: true };
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const body = { projectId: projectId, rowId: rowId };
              if (typeof expectedCount === 'number') body.expectedCount = expectedCount;
              const res = await fetch('/api/module-rows', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
              const data = await res.json();
              if (!res.ok) return { ok: false, rowId: rowId, error: data.error || 'Could not add row.' };
              data.slots = data.slots || [];
              state.moduleRows.push(data);
              return { ok: true, rowId: rowId };
            } catch (e) {
              console.error('Add module row error:', e);
              return { ok: false, rowId: rowId, error: 'Network error.' };
            }
          }
          // Parses a paste/typed list (commas or newlines, either works)
          // into unique row IDs, each optionally followed by its expected
          // module count - "40", "40,32", or "40:32" are all valid on
          // their own line, so Glen can set quantities for incomplete-row
          // tracking in the same paste that pre-builds the rows. Sequential
          // rather than parallel on purpose - this is a rare, one-time
          // setup action (dozens to a couple hundred rows at most), and
          // keeping it simple and easy to reason about matters more here
          // than shaving a few seconds off a Settings-page submit.
          async function submitModuleRowBulkAdd() {
            const raw = state.moduleRowBulkInput || '';
            const lines = raw.split(/\\n/).map(function(l) { return l.trim(); }).filter(Boolean);
            const parsed = [];
            lines.forEach(function(line) {
              line.split(',').map(function(s) { return s.trim(); }).filter(Boolean).forEach(function(piece) {
                const m = /^([^:]+?)\\s*[:]\\s*(\\d+)$/.exec(piece);
                if (m) { parsed.push({ rowId: m[1].trim(), expectedCount: parseInt(m[2], 10) }); return; }
                parsed.push({ rowId: piece, expectedCount: null });
              });
            });
            const seen = {};
            const uniqueEntries = parsed.filter(function(e) { if (seen[e.rowId]) return false; seen[e.rowId] = true; return true; });
            if (uniqueEntries.length === 0) { alert('Enter at least one row ID.'); return; }
            state.moduleRowBulkSubmitting = true; state.moduleRowBulkResult = null; render();
            const results = [];
            for (const entry of uniqueEntries) { results.push(await addModuleRow(entry.rowId, entry.expectedCount)); }
            state.moduleRowBulkSubmitting = false;
            state.moduleRowBulkInput = '';
            state.moduleRowBulkResult = {
              added: results.filter(function(r) { return r.ok && !r.skipped; }).length,
              skipped: results.filter(function(r) { return r.ok && r.skipped; }).length,
              failed: results.filter(function(r) { return !r.ok; }),
            };
            render();
          }
          // Inline "Expected" edit from the Settings table - same
          // optimistic-then-reconcile pattern as saveModuleRowSettings
          // (Module Map's gear-icon panel), just for this one field with
          // no panel to open/close. Offset is deliberately left out of
          // the request body so the server's { id, ... } branch leaves it
          // untouched (see /api/module-rows - undefined fields are a
          // no-op, not a reset to zero).
          async function updateModuleRowExpectedCount(id, value) {
            const raw = (value || '').trim();
            const expectedCount = raw === '' ? null : (parseInt(raw, 10) || 0);
            const row = state.moduleRows.find(function(r) { return r.id === id; });
            if (!row) return;
            const previous = row.expectedCount;
            row.expectedCount = expectedCount;
            render();
            try {
              const res = await fetch('/api/module-rows', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id, expectedCount: expectedCount }) });
              if (!res.ok) { row.expectedCount = previous; render(); return; }
              const data = await res.json();
              row.expectedCount = data.expectedCount;
              render();
            } catch (e) {
              console.error('Update module row expected count error:', e);
              row.expectedCount = previous; render();
            }
          }
          // admin-only, mirrors Pile Layout's Clear/delete gate and the
          // DELETE /api/module-rows route's own role check.
          function deleteModuleRowSettings(id, rowId) {
            if (!hasRole('admin')) return;
            if (!confirm('Delete row ' + rowId + '? This also deletes every module slot scanned into it. This cannot be undone.')) return;
            fetch('/api/module-rows?id=' + encodeURIComponent(id), { method: 'DELETE' })
              .then(function(res) { return res.json(); })
              .then(function(data) {
                if (data && data.success) {
                  state.moduleRows = state.moduleRows.filter(function(r) { return r.id !== id; });
                  render();
                } else {
                  alert((data && data.error) || 'Could not delete row.');
                }
              })
              .catch(function(e) { console.error('Delete module row error:', e); alert('Network error deleting row.'); });
          }
          // Checked locally before every scan, in addition to the server's
          // own check on save - catches the common case instantly (no
          // round trip), while the server-side findBarcodeConflict in
          // src/lib/moduleBarcode.ts stays the real source of truth for
          // whether a scan is actually allowed through.
          function findLocalModuleBarcodeConflict(barcode) {
            for (const row of state.moduleRows) {
              const slot = (row.slots || []).find(function(s) { return s.barcode === barcode; });
              if (slot) return { type: 'slot', rowId: row.rowId, position: slot.position, scannedAt: slot.scannedAt };
            }
            const spare = state.moduleSpares.find(function(s) { return s.barcode === barcode; });
            if (spare) return { type: 'spare', loggedAt: spare.loggedAt };
            const broken = state.moduleBroken.find(function(b) { return b.barcode === barcode; });
            if (broken) return { type: 'broken', reason: broken.reason, loggedAt: broken.loggedAt };
            return null;
          }
          // Mirrors clearBarcodeFrom in src/lib/moduleBarcode.ts, client
          // side, so a forced "Move it here" doesn't leave the same barcode
          // showing in two places in the UI until the next full reload.
          function clearLocalModuleBarcode(barcode) {
            state.moduleRows.forEach(function(row) {
              row.slots = (row.slots || []).map(function(s) { return s.barcode === barcode ? Object.assign({}, s, { barcode: null, scannedAt: null, scannedBy: null }) : s; });
            });
            state.moduleSpares = state.moduleSpares.filter(function(s) { return s.barcode !== barcode; });
            state.moduleBroken = state.moduleBroken.filter(function(b) { return b.barcode !== barcode; });
          }
          // Optimistic-first, same pattern used everywhere else in this app:
          // the slot appears on screen the instant it's scanned, synced to
          // the server in the background. Position is derived from
          // row.slots.length, never sent by the caller, so there's exactly
          // one source of truth for "what's next" (also matches how the
          // server derives it in /api/module-slots).
          async function submitModuleSlotScan(barcode, force) {
            const row = state.moduleRows.find(function(r) { return r.id === state.moduleCurrentRowId; });
            if (!row) return;
            if (!force) {
              const localConflict = findLocalModuleBarcodeConflict(barcode);
              if (localConflict) {
                state.moduleConflict = { kind: 'module', barcode: barcode, conflict: localConflict, rowId: row.id };
                render(); focusModuleScanInput();
                return;
              }
            } else {
              clearLocalModuleBarcode(barcode);
            }
            const nextPosition = row.slots.length + 1;
            const tempId = 'temp_' + Date.now() + '_' + Math.random().toString(36).slice(2);
            row.slots.push({ id: tempId, moduleRowId: row.id, position: nextPosition, barcode: barcode, scannedAt: new Date().toISOString(), scannedBy: state.currentUser.name || null });
            state.moduleLastScan = { ok: true, text: barcode + ' - saved' };
            render(); focusModuleScanInput();
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/module-slots', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId: projectId, moduleRowId: row.id, barcode: barcode, scannedBy: state.currentUser.name || null, force: !!force }) });
              // 202 means the write got queued offline (see the window.fetch
              // override above) - the optimistic slot above stays exactly as
              // it is until flushPendingWrites() succeeds and reloads
              // everything for real.
              if (res.status === 202) return;
              const data = await res.json();
              if (!res.ok) {
                row.slots = row.slots.filter(function(s) { return s.id !== tempId; });
                if (res.status === 409 && data.conflict) {
                  state.moduleConflict = { kind: 'module', barcode: barcode, conflict: data.conflict, rowId: row.id };
                } else {
                  state.moduleLastScan = { ok: false, text: data.error || ('Could not save ' + barcode + '.') };
                }
                render();
                return;
              }
              const idx = row.slots.findIndex(function(s) { return s.id === tempId; });
              if (idx !== -1) row.slots[idx] = data;
            } catch (e) {
              console.error('Module slot scan error:', e);
            }
          }
          async function submitModuleSpareScan(barcode, force) {
            if (!force) {
              const localConflict = findLocalModuleBarcodeConflict(barcode);
              if (localConflict) {
                state.moduleConflict = { kind: 'spare', barcode: barcode, conflict: localConflict };
                render(); focusModuleScanInput();
                return;
              }
            } else {
              clearLocalModuleBarcode(barcode);
            }
            const tempId = 'temp_' + Date.now() + '_' + Math.random().toString(36).slice(2);
            state.moduleSpares.unshift({ id: tempId, barcode: barcode, notes: null, loggedBy: state.currentUser.name || null, loggedAt: new Date().toISOString() });
            state.moduleLastScan = { ok: true, text: barcode + ' - logged as spare' };
            render(); focusModuleScanInput();
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/module-spares', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId: projectId, barcode: barcode, loggedBy: state.currentUser.name || null, force: !!force }) });
              if (res.status === 202) return;
              const data = await res.json();
              if (!res.ok) {
                state.moduleSpares = state.moduleSpares.filter(function(s) { return s.id !== tempId; });
                if (res.status === 409 && data.conflict) {
                  state.moduleConflict = { kind: 'spare', barcode: barcode, conflict: data.conflict };
                } else {
                  state.moduleLastScan = { ok: false, text: data.error || ('Could not log ' + barcode + '.') };
                }
                render();
                return;
              }
              const idx = state.moduleSpares.findIndex(function(s) { return s.id === tempId; });
              if (idx !== -1) state.moduleSpares[idx] = data;
            } catch (e) {
              console.error('Module spare scan error:', e);
            }
          }
          async function submitModuleBrokenScan(barcode, force) {
            if (!force) {
              const localConflict = findLocalModuleBarcodeConflict(barcode);
              if (localConflict) {
                state.moduleConflict = { kind: 'broken', barcode: barcode, conflict: localConflict };
                render(); focusModuleScanInput();
                return;
              }
            } else {
              clearLocalModuleBarcode(barcode);
            }
            const reason = state.moduleBrokenReason || 'Damaged in Field';
            const tempId = 'temp_' + Date.now() + '_' + Math.random().toString(36).slice(2);
            state.moduleBroken.unshift({ id: tempId, barcode: barcode, reason: reason, notes: null, loggedBy: state.currentUser.name || null, loggedAt: new Date().toISOString() });
            state.moduleLastScan = { ok: true, text: barcode + ' - logged broken (' + reason + ')' };
            render(); focusModuleScanInput();
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/module-broken', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId: projectId, barcode: barcode, reason: reason, loggedBy: state.currentUser.name || null, force: !!force }) });
              if (res.status === 202) return;
              const data = await res.json();
              if (!res.ok) {
                state.moduleBroken = state.moduleBroken.filter(function(b) { return b.id !== tempId; });
                if (res.status === 409 && data.conflict) {
                  state.moduleConflict = { kind: 'broken', barcode: barcode, conflict: data.conflict };
                } else {
                  state.moduleLastScan = { ok: false, text: data.error || ('Could not log ' + barcode + '.') };
                }
                render();
                return;
              }
              const idx = state.moduleBroken.findIndex(function(b) { return b.id === tempId; });
              if (idx !== -1) state.moduleBroken[idx] = data;
            } catch (e) {
              console.error('Module broken scan error:', e);
            }
          }
          function skipModuleConflict() {
            state.moduleConflict = null;
            state.moduleLastScan = { ok: false, text: 'Skipped - not saved.' };
            render(); focusModuleScanInput();
          }
          async function moveModuleConflict() {
            const pending = state.moduleConflict;
            if (!pending) return;
            // 'replace' comes from the Module Map's "Scan replacement"
            // flow, not Scan Mode - its own submitting flag/focus target,
            // never the Scan Mode ones below.
            if (pending.kind === 'replace') {
              state.moduleConflict = null;
              state.moduleReplaceSubmitting = true; render();
              try {
                await submitReplaceModuleCell(pending.barcode, true);
              } finally {
                state.moduleReplaceSubmitting = false; render(); focusModuleReplaceInput();
              }
              return;
            }
            state.moduleConflict = null;
            state.moduleScanSubmitting = true; render();
            try {
              if (pending.kind === 'module') await submitModuleSlotScan(pending.barcode, true);
              else if (pending.kind === 'spare') await submitModuleSpareScan(pending.barcode, true);
              else await submitModuleBrokenScan(pending.barcode, true);
            } finally {
              state.moduleScanSubmitting = false; render(); focusModuleScanInput();
            }
          }
          function skipModuleReplaceConflict() {
            state.moduleConflict = null;
            render(); focusModuleReplaceInput();
          }
          // Admin-only corrections - same delete policy as every other
          // destructive action in this app. A deleted slot leaves its
          // position open on the map (never renumbered), matching how the
          // DELETE /api/module-slots route itself behaves.
          async function deleteModuleSlot(id, rowId) {
            if (!confirm('Delete this module scan? This cannot be undone.')) return;
            try {
              const res = await fetch('/api/module-slots?id=' + encodeURIComponent(id), { method: 'DELETE' });
              if (!res.ok) { const err = await res.json().catch(function() { return {}; }); alert(err.error || 'Failed to delete. Please try again.'); return; }
              const row = state.moduleRows.find(function(r) { return r.id === rowId; });
              if (row) row.slots = row.slots.filter(function(s) { return s.id !== id; });
              state.moduleDetailCell = null;
              render();
            } catch (e) { console.error('Delete module slot error:', e); alert('Failed to delete. Please try again.'); }
          }
          async function deleteModuleSpare(id) {
            if (!confirm('Delete this spare module entry? This cannot be undone.')) return;
            try {
              const res = await fetch('/api/module-spares?id=' + encodeURIComponent(id), { method: 'DELETE' });
              if (!res.ok) { const err = await res.json().catch(function() { return {}; }); alert(err.error || 'Failed to delete. Please try again.'); return; }
              state.moduleSpares = state.moduleSpares.filter(function(s) { return s.id !== id; });
              render();
            } catch (e) { console.error('Delete spare module error:', e); alert('Failed to delete. Please try again.'); }
          }
          async function deleteModuleBroken(id) {
            if (!confirm('Delete this broken module entry? This cannot be undone.')) return;
            try {
              const res = await fetch('/api/module-broken?id=' + encodeURIComponent(id), { method: 'DELETE' });
              if (!res.ok) { const err = await res.json().catch(function() { return {}; }); alert(err.error || 'Failed to delete. Please try again.'); return; }
              state.moduleBroken = state.moduleBroken.filter(function(b) { return b.id !== id; });
              render();
            } catch (e) { console.error('Delete broken module error:', e); alert('Failed to delete. Please try again.'); }
          }

          // MODULE MAP cell flagging - a module found broken AFTER it's
          // already installed (hail, a forklift strike, whatever turns up
          // on a walk-through weeks later). Deliberately separate from the
          // Broken inventory above, which is "never made it into a row" -
          // see the comment on ModuleSlot.flaggedBroken in schema.prisma.
          // Open to any field user, same as every other field-logging
          // action in this app - flagging/resolving doesn't create or
          // delete a record, just annotates one that already exists.
          var MODULE_FLAG_REASONS = ['Physical damage', 'Hot spot', 'Cracked glass', 'Junction box/wiring', 'Other'];
          function startFlagModuleCell() {
            state.moduleFlagReasonDraft = MODULE_FLAG_REASONS[0];
            state.moduleFlaggingCell = true;
            render();
          }
          function cancelFlagModuleCell() { state.moduleFlaggingCell = false; render(); }
          function setModuleFlagReasonDraft(reason) { state.moduleFlagReasonDraft = reason; render(); }
          async function submitFlagModuleCell() {
            const cell = state.moduleDetailCell;
            if (!cell) return;
            const row = state.moduleRows.find(function(r) { return r.id === cell.rowId; });
            const slot = row && (row.slots || []).find(function(s) { return s.position === cell.position; });
            if (!row || !slot) return;
            const reason = state.moduleFlagReasonDraft || MODULE_FLAG_REASONS[0];
            const flaggedBy = state.currentUser.name || null;
            const flaggedAt = new Date().toISOString();
            slot.flaggedBroken = true; slot.flaggedReason = reason; slot.flaggedBy = flaggedBy; slot.flaggedAt = flaggedAt;
            state.moduleFlaggingCell = false;
            render();
            try {
              const res = await fetch('/api/module-slots', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: slot.id, action: 'flag', reason: reason, flaggedBy: flaggedBy }) });
              if (res.status === 202) return;
              const data = await res.json();
              if (!res.ok) {
                slot.flaggedBroken = false; slot.flaggedReason = null; slot.flaggedBy = null; slot.flaggedAt = null;
                alert(data.error || 'Failed to flag this module. Please try again.');
                render();
                return;
              }
              Object.assign(slot, data);
              render();
            } catch (e) { console.error('Flag module error:', e); }
          }
          function focusModuleReplaceInput() {
            const el = document.getElementById('moduleReplaceInput');
            if (el) el.focus();
          }
          function startReplaceModuleCell() {
            state.moduleReplacingCell = true;
            render();
            setTimeout(focusModuleReplaceInput, 60);
          }
          function cancelReplaceModuleCell() {
            state.moduleReplacingCell = false;
            state.moduleConflict = null;
            render();
          }
          function moduleReplaceInputKeydown(event) {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            const val = (event.target.value || '').trim();
            event.target.value = '';
            if (!val) { focusModuleReplaceInput(); return; }
            if (state.moduleConflict || state.moduleReplaceSubmitting) { focusModuleReplaceInput(); return; }
            submitReplaceModuleCell(val, false);
          }
          // Same "never silently duplicate a barcode" conflict check every
          // other scan goes through (findLocalModuleBarcodeConflict here,
          // findBarcodeConflict server-side) - a replacement scan is still
          // a scan, it just targets this one specific row/position instead
          // of appending.
          async function submitReplaceModuleCell(barcode, force) {
            const cell = state.moduleDetailCell;
            if (!cell) return;
            const row = state.moduleRows.find(function(r) { return r.id === cell.rowId; });
            const slot = row && (row.slots || []).find(function(s) { return s.position === cell.position; });
            if (!row || !slot) return;
            if (!force) {
              const localConflict = findLocalModuleBarcodeConflict(barcode);
              if (localConflict) {
                state.moduleConflict = { kind: 'replace', barcode: barcode, conflict: localConflict };
                render();
                return;
              }
            } else {
              clearLocalModuleBarcode(barcode);
            }
            const oldBarcode = slot.barcode, reason = slot.flaggedReason, flaggedBy = slot.flaggedBy, flaggedAt = slot.flaggedAt;
            const replacedBy = state.currentUser.name || null;
            const resolvedAt = new Date().toISOString();
            slot.barcode = barcode; slot.scannedAt = resolvedAt; slot.scannedBy = replacedBy;
            slot.flaggedBroken = false; slot.flaggedReason = null; slot.flaggedBy = null; slot.flaggedAt = null;
            const tempId = 'temp_' + Date.now() + '_' + Math.random().toString(36).slice(2);
            state.moduleFlagHistory.unshift({ id: tempId, projectId: state.currentProject.id, rowId: row.rowId, position: slot.position, oldBarcode: oldBarcode, reason: reason, flaggedBy: flaggedBy, flaggedAt: flaggedAt, resolution: 'replaced', newBarcode: barcode, resolvedBy: replacedBy, resolvedAt: resolvedAt });
            state.moduleReplacingCell = false;
            render();
            try {
              const res = await fetch('/api/module-slots', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: slot.id, action: 'replace', newBarcode: barcode, replacedBy: replacedBy, force: !!force }) });
              if (res.status === 202) return;
              const data = await res.json();
              if (!res.ok) {
                slot.barcode = oldBarcode; slot.scannedBy = null; slot.flaggedBroken = true; slot.flaggedReason = reason; slot.flaggedBy = flaggedBy; slot.flaggedAt = flaggedAt;
                state.moduleFlagHistory = state.moduleFlagHistory.filter(function(h) { return h.id !== tempId; });
                if (res.status === 409 && data.conflict) {
                  state.moduleConflict = { kind: 'replace', barcode: barcode, conflict: data.conflict };
                  state.moduleReplacingCell = true;
                } else {
                  alert(data.error || 'Failed to save the replacement. Please try again.');
                }
                render();
                return;
              }
              Object.assign(slot, data);
              render();
            } catch (e) { console.error('Replace module error:', e); }
          }
          async function resolveModuleCellWithoutReplacement() {
            const cell = state.moduleDetailCell;
            if (!cell) return;
            const row = state.moduleRows.find(function(r) { return r.id === cell.rowId; });
            const slot = row && (row.slots || []).find(function(s) { return s.position === cell.position; });
            if (!row || !slot) return;
            if (!confirm('Mark this flag resolved with no replacement scan?')) return;
            const reason = slot.flaggedReason, flaggedBy = slot.flaggedBy, flaggedAt = slot.flaggedAt;
            const resolvedBy = state.currentUser.name || null;
            const resolvedAt = new Date().toISOString();
            slot.flaggedBroken = false; slot.flaggedReason = null; slot.flaggedBy = null; slot.flaggedAt = null;
            const tempId = 'temp_' + Date.now() + '_' + Math.random().toString(36).slice(2);
            state.moduleFlagHistory.unshift({ id: tempId, projectId: state.currentProject.id, rowId: row.rowId, position: slot.position, oldBarcode: slot.barcode, reason: reason, flaggedBy: flaggedBy, flaggedAt: flaggedAt, resolution: 'cleared', newBarcode: null, resolvedBy: resolvedBy, resolvedAt: resolvedAt });
            render();
            try {
              const res = await fetch('/api/module-slots', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: slot.id, action: 'resolve', resolvedBy: resolvedBy }) });
              if (res.status === 202) return;
              const data = await res.json();
              if (!res.ok) {
                slot.flaggedBroken = true; slot.flaggedReason = reason; slot.flaggedBy = flaggedBy; slot.flaggedAt = flaggedAt;
                state.moduleFlagHistory = state.moduleFlagHistory.filter(function(h) { return h.id !== tempId; });
                alert(data.error || 'Failed to save. Please try again.');
                render();
                return;
              }
              Object.assign(slot, data);
              render();
            } catch (e) { console.error('Resolve module flag error:', e); }
          }

          // MODULE MAP
          function filterModuleMap(value) { state.moduleMapSearch = value; render(); }
          function zoomModuleMapIn() { state.moduleMapZoom = Math.min(2, (state.moduleMapZoom || 1) + 0.25); render(); }
          function zoomModuleMapOut() { state.moduleMapZoom = Math.max(0.4, (state.moduleMapZoom || 1) - 0.25); render(); }
          function showModuleCellDetail(rowId, position) { state.moduleDetailCell = { rowId: rowId, position: position }; render(); }
          function closeModuleCellDetail() { state.moduleDetailCell = null; render(); }
          // Row offset/expected-count edit - manager+ only, mirrors Pile
          // Layout's own edit gate. Offset is the only piece of row-to-row
          // layout that needs manual entry at all - position within a row
          // is always derived from scan order (see design doc).
          function openModuleRowSettings(rowId) {
            const row = state.moduleRows.find(function(r) { return r.id === rowId; });
            if (!row) return;
            state.moduleRowSettingsId = rowId;
            state.moduleRowOffsetDraft = String(row.offset || 0);
            state.moduleRowExpectedDraft = row.expectedCount != null ? String(row.expectedCount) : '';
            render();
          }
          function closeModuleRowSettings() { state.moduleRowSettingsId = null; render(); }
          async function saveModuleRowSettings() {
            const id = state.moduleRowSettingsId;
            if (!id) return;
            const offset = parseInt(state.moduleRowOffsetDraft, 10) || 0;
            const expectedRaw = (state.moduleRowExpectedDraft || '').trim();
            const expectedCount = expectedRaw === '' ? null : (parseInt(expectedRaw, 10) || 0);
            const row = state.moduleRows.find(function(r) { return r.id === id; });
            if (row) { row.offset = offset; row.expectedCount = expectedCount; }
            state.moduleRowSettingsId = null;
            render();
            try {
              const res = await fetch('/api/module-rows', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id, offset: offset, expectedCount: expectedCount }) });
              if (res.status === 202) return;
              const data = await res.json();
              if (res.ok && row) { row.offset = data.offset; row.expectedCount = data.expectedCount; render(); }
            } catch (e) { console.error('Save module row settings error:', e); }
          }

          // MODULE SCAN - Field Logging's entry point: the field capture
          // screen on its own, same as every other Field Logging nav item
          // (Daily Log, QC Inspection, etc. are each a single screen, not
          // a tab set) - no tab bar needed here anymore now that Map/
          // Reconciliation/Inventory live under their own nav item
          // (renderModuleMap, in Site Reference) instead of as sibling
          // tabs on this same page.
          function renderModuleScan() {
            let installed = 0;
            state.moduleRows.forEach(function(row) { installed += (row.slots || []).filter(function(s) { return s.barcode; }).length; });
            return '<div class="space-y-4 animate-fade-in"><div class="flex items-center justify-between"><div><h1 class="font-display text-2xl font-bold text-white">Module Scan</h1><p class="text-slate-400">' + installed.toLocaleString() + ' module' + (installed === 1 ? '' : 's') + ' scanned so far</p></div></div>' + renderModuleScanTab() + '</div>';
          }
          // MODULE MAP - Site Reference's entry point: the desk-review side
          // of the same feature (Map / Reconciliation / Broken & Spares),
          // mirroring how Pile Map sits in Site Reference while the
          // capture screens that feed it (QC Inspection, Refusals) sit in
          // Field Logging.
          function renderModuleMap() {
            const tabs = [
              { id: 'map', label: 'Module Map' },
              { id: 'reconcile', label: 'Reconciliation' },
              { id: 'inventory', label: 'Broken & Spares' }
            ];
            let installed = 0;
            state.moduleRows.forEach(function(row) { installed += (row.slots || []).filter(function(s) { return s.barcode; }).length; });
            const tabBar = '<div class="flex gap-2 mb-4 flex-wrap">' + tabs.map(function(t) { return '<button onclick="setModuleTab(\\'' + t.id + '\\')" class="mode-btn ' + (state.moduleTab === t.id ? 'mode-btn-active' : 'mode-btn-inactive') + '">' + t.label + '</button>'; }).join('') + '</div>';
            const body = state.moduleTab === 'reconcile' ? renderModuleReconcileTab()
              : state.moduleTab === 'inventory' ? renderModuleInventoryTab()
              : renderModuleMapTab();
            return '<div class="space-y-4 animate-fade-in"><div class="flex items-center justify-between"><div><h1 class="font-display text-2xl font-bold text-white">Module Map</h1><p class="text-slate-400">' + installed.toLocaleString() + ' module' + (installed === 1 ? '' : 's') + ' scanned so far</p></div></div>' + tabBar + body + '</div>';
          }
          function renderModuleScanTab() {
            const row = state.moduleRows.find(function(r) { return r.id === state.moduleCurrentRowId; });
            const kindTabs = [
              { id: 'module', label: 'Scan Modules' },
              { id: 'spare', label: 'Log Spare' },
              { id: 'broken', label: 'Log Broken' }
            ];
            const kindRow = '<div class="grid grid-cols-3 gap-2">' + kindTabs.map(function(k) { return '<button onclick="setModuleScanKind(\\'' + k.id + '\\')" class="py-2 px-2 rounded-lg text-xs font-bold text-center border ' + (state.moduleScanKind === k.id ? 'bg-amber-500/10 border-amber-500 text-amber-400' : 'bg-slate-800 border-slate-700 text-slate-400') + '">' + k.label + '</button>'; }).join('') + '</div>';

            let topHtml;
            // Hidden while Modules mode has no row picked yet - there's
            // nothing to scan into, and picking a row happens by tapping
            // it below, never by scanning (see handleModuleScanInput).
            let showScanInput = true;
            if (state.moduleScanKind === 'module') {
              if (row) {
                const rowHasExpected = row.expectedCount != null;
                const rowIncomplete = rowHasExpected && row.slots.length < row.expectedCount;
                const rowProgressText = rowHasExpected
                  ? (row.slots.length + ' / ' + row.expectedCount + ' scanned' + (rowIncomplete ? '' : ' - complete'))
                  : (row.slots.length + ' module' + (row.slots.length === 1 ? '' : 's') + ' scanned in this row');
                topHtml = '<div class="text-center py-2"><p class="text-[10px] uppercase tracking-wider text-slate-400">Current row</p><p class="text-4xl font-display font-bold text-white">' + row.rowId + '</p><p class="text-xs mt-1 ' + (rowIncomplete ? 'text-amber-400 font-medium' : 'text-slate-400') + '">' + rowProgressText + '</p></div>' +
                  '<div class="flex items-center justify-between bg-slate-800/60 border border-slate-700 rounded-lg px-4 py-2.5 mb-3"><div><p class="text-lg font-bold text-white font-mono">Module ' + (row.slots.length + 1) + '</p><p class="text-[11px] text-slate-400">next position in this row</p></div><button onclick="endModuleRow()" class="text-xs font-medium text-slate-400 hover:text-white px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg">End Row</button></div>';
              } else {
                showScanInput = false;
                if (state.moduleRows.length === 0) {
                  topHtml = '<div class="text-center py-6 px-4 bg-slate-800/40 border border-dashed border-slate-700 rounded-xl mb-3"><p class="text-sm text-slate-300 font-medium">No rows set up for this project yet</p><p class="text-xs text-slate-400 mt-1 mb-3">Pre-build the rows to scan into in Settings - no printed tags needed.</p><button onclick="state.settingsTab=\\'moduleRows\\'; navigateTo(\\'settings\\')" class="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg text-xs font-bold inline-flex items-center gap-1.5">' + icon('list-ordered', 'w-3.5 h-3.5') + ' Set Up Rows</button></div>';
                } else {
                  const search = (state.moduleScanRowSearch || '').trim().toLowerCase();
                  const sortedRows = state.moduleRows.slice().sort(function(a, b) { return (a.rowId + '').localeCompare(b.rowId + '', undefined, { numeric: true }); });
                  const filteredRows = search ? sortedRows.filter(function(r) { return (r.rowId + '').toLowerCase().indexOf(search) !== -1; }) : sortedRows;
                  const rowList = filteredRows.length > 0
                    ? ('<div class="max-h-64 overflow-y-auto space-y-1.5 mt-2">' + filteredRows.map(function(r) {
                        const scanned = r.slots.length;
                        const hasExpected = r.expectedCount != null;
                        const incomplete = hasExpected && scanned < r.expectedCount;
                        const progress = !hasExpected ? ('<span class="text-xs text-slate-400">' + scanned + ' scanned</span>') :
                          ('<span class="text-xs font-mono ' + (incomplete ? 'text-amber-400' : 'text-emerald-400') + '">' + scanned + ' / ' + r.expectedCount + (incomplete ? ' ' + icon('alert-triangle', 'w-3 h-3 inline -mt-0.5') : '') + '</span>');
                        return '<button onclick="resumeModuleRowById(\\'' + r.id + '\\')" class="w-full flex items-center justify-between px-4 py-3 bg-slate-800 hover:bg-slate-700 border ' + (incomplete ? 'border-amber-500/40' : 'border-slate-700') + ' rounded-lg text-left"><span class="text-white font-display font-bold">Row ' + r.rowId + '</span>' + progress + '</button>';
                      }).join('') + '</div>')
                    : ('<p class="text-xs text-slate-400 text-center py-4">' + (search ? 'No rows match "' + search + '".' : 'No rows yet.') + '</p>');
                  topHtml = '<div class="px-1"><p class="text-sm text-slate-300 font-medium text-center mb-2">Pick a row to scan into</p>' +
                    '<input type="text" value="' + (state.moduleScanRowSearch || '') + '" oninput="filterModuleScanRows(this.value)" placeholder="Search rows" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm">' +
                    rowList +
                  '</div>';
                }
              }
            } else if (state.moduleScanKind === 'spare') {
              topHtml = '<div class="text-center py-6 px-4 bg-slate-800/40 border border-slate-700 rounded-xl mb-3"><p class="text-sm text-slate-300 font-medium">Scan a spare module\\'s barcode</p><p class="text-xs text-slate-400 mt-1">Logged straight to inventory - no row or position needed.</p></div>';
            } else {
              const reasons = ['DOA', 'Damaged in Field', 'Broken During Install'];
              topHtml = '<div class="text-center py-4 px-4 bg-slate-800/40 border border-slate-700 rounded-xl mb-3"><p class="text-sm text-slate-300 font-medium mb-3">Scan a broken module\\'s barcode</p><div class="flex gap-2 justify-center flex-wrap">' + reasons.map(function(r) { return '<button onclick="setModuleBrokenReason(\\'' + r + '\\')" class="text-xs font-bold px-3 py-1.5 rounded-full border ' + (state.moduleBrokenReason === r ? 'bg-amber-500 text-black border-amber-500' : 'bg-slate-800 text-slate-300 border-slate-700') + '">' + r + '</button>'; }).join('') + '</div></div>';
            }

            const lastScanHtml = state.moduleLastScan ? ('<div class="px-4 py-2.5 rounded-lg border mb-3 ' + (state.moduleLastScan.ok ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-red-500/10 border-red-500/40') + '"><span class="font-mono text-xs break-all ' + (state.moduleLastScan.ok ? 'text-emerald-400' : 'text-red-400') + '">' + state.moduleLastScan.text + '</span></div>') : '';

            const conflictHtml = state.moduleConflict ? (function() {
              const c = state.moduleConflict.conflict;
              const where = c.type === 'slot' ? ('Row ' + c.rowId + ', position ' + c.position) : c.type === 'spare' ? 'the Spares list' : ('the Broken list (' + c.reason + ')');
              const when = formatDate(c.scannedAt || c.loggedAt);
              return '<div class="rounded-lg border p-3 space-y-2 mb-3" style="background: rgba(246,195,67,0.08); border-color: rgba(246,195,67,0.4);"><p class="text-xs font-bold text-amber-400">' + icon('alert-triangle', 'w-3.5 h-3.5 inline -mt-0.5') + ' Already recorded elsewhere</p><p class="text-xs text-slate-200">Barcode <span class="font-mono">' + state.moduleConflict.barcode + '</span> is already saved at ' + where + (when ? ' (' + when + ')' : '') + '.</p><div class="flex gap-2"><button onclick="skipModuleConflict()" class="flex-1 py-2 text-xs font-bold bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg">Skip this scan</button><button onclick="moveModuleConflict()" class="flex-1 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-black rounded-lg">Move it here</button></div></div>';
            })() : '';

            const inputBlocked = !!state.moduleConflict || state.moduleScanSubmitting;
            const scanInputHtml = !showScanInput ? '' : '<div class="space-y-2"><input id="moduleScanInput" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="' + (inputBlocked ? 'Resolve the flag above to continue' : 'Ready - scan the next barcode') + '" onkeydown="moduleScanInputKeydown(event)" onblur="if (state.currentView === \\'moduleScan\\' && !state.moduleConflict) setTimeout(focusModuleScanInput, 60);" ' + (inputBlocked ? 'disabled' : 'autofocus') + ' class="w-full bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-lg px-4 py-3 text-white text-sm font-mono"/><div class="flex items-center justify-center gap-2 text-xs text-slate-400"><span class="w-1.5 h-1.5 rounded-full bg-amber-400' + (inputBlocked ? '' : ' animate-pulse') + '"></span>' + (inputBlocked ? 'Paused' : 'Listening for the next scan') + '</div></div>';

            return '<div class="max-w-md mx-auto">' + topHtml + lastScanHtml + conflictHtml + scanInputHtml + '<div class="mt-4">' + kindRow + '</div></div>';
          }
          // Mirrors renderHeatMap(): one cell per slot, a leading run of
          // non-interactive gap cells per row for row.offset (the one
          // piece of row-to-row layout that's entered by hand - position
          // within a row is always derived from scan order), and an
          // unscanned placeholder only once a row has an expectedCount set
          // (otherwise a row that simply isn't finished yet would show as
          // a wall of "missing" cells with no real meaning).
          function renderModuleMapTab() {
            const term = (state.moduleMapSearch || '').trim().toLowerCase();
            const zoom = state.moduleMapZoom || 1;
            const cellSize = Math.round(16 * zoom);
            const rows = state.moduleRows.slice().sort(function(a, b) { return (a.rowId + '').localeCompare(b.rowId + '', undefined, { numeric: true }); });
            let matchCount = 0;
            const rowsHtml = rows.map(function(row) {
              const offset = row.offset || 0;
              const slots = row.slots || [];
              let cells = '';
              for (let i = 0; i < offset; i++) {
                cells += '<span class="module-cell-gap" style="width:' + cellSize + 'px;height:' + cellSize + 'px" title="Gap / offset"></span>';
              }
              const cellCount = Math.max(slots.length, row.expectedCount || 0);
              for (let pos = 1; pos <= cellCount; pos++) {
                const slot = slots.find(function(s) { return s.position === pos; });
                if (slot && slot.barcode) {
                  const isMatch = !term || slot.barcode.toLowerCase().indexOf(term) !== -1;
                  if (term && isMatch) matchCount++;
                  const isSelected = state.moduleDetailCell && state.moduleDetailCell.rowId === row.id && state.moduleDetailCell.position === pos;
                  const cellCls = slot.flaggedBroken ? 'flagged' : 'good';
                  const titleSuffix = slot.flaggedBroken ? ' - FLAGGED BROKEN (' + slot.flaggedReason + ')' : '';
                  cells += '<button onclick="showModuleCellDetail(\\'' + row.id + '\\',' + pos + ')" class="module-cell ' + cellCls + (term && !isMatch ? ' dimmed' : '') + (isSelected ? ' selected' : '') + '" style="width:' + cellSize + 'px;height:' + cellSize + 'px" title="Row ' + row.rowId + ' pos ' + pos + ': ' + slot.barcode + titleSuffix + '"></button>';
                } else {
                  cells += '<span class="module-cell unscanned" style="width:' + cellSize + 'px;height:' + cellSize + 'px" title="Row ' + row.rowId + ' pos ' + pos + ': not yet scanned"></span>';
                }
              }
              const settingsBtn = hasRole('manager') ? ('<button onclick="openModuleRowSettings(\\'' + row.id + '\\')" class="text-slate-500 hover:text-amber-400 flex-shrink-0">' + icon('settings-2', 'w-3 h-3') + '</button>') : '';
              return '<div class="flex items-center gap-1.5 mb-0.5"><span class="row-label w-14 text-slate-400 font-mono text-right pr-1 text-[10px] flex-shrink-0">' + row.rowId + '</span><div class="flex gap-[3px]">' + cells + '</div>' + settingsBtn + '</div>';
            }).join('');

            const rowSettings = state.moduleRowSettingsId ? (function() {
              const row = state.moduleRows.find(function(r) { return r.id === state.moduleRowSettingsId; });
              if (!row) return '';
              return '<div class="bg-slate-800/50 border border-slate-700 rounded-xl p-4 mb-3 space-y-3"><div class="flex items-center justify-between"><h3 class="text-sm font-bold text-white">Row ' + row.rowId + ' alignment</h3><button onclick="closeModuleRowSettings()" class="text-slate-400 hover:text-white">' + icon('x', 'w-4 h-4') + '</button></div><div class="grid grid-cols-2 gap-3"><div><label class="text-xs text-slate-400 block mb-1">Leading offset (cells)</label><input type="number" min="0" value="' + state.moduleRowOffsetDraft + '" oninput="state.moduleRowOffsetDraft=this.value" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-sm"/></div><div><label class="text-xs text-slate-400 block mb-1">Expected count (optional)</label><input type="number" min="0" value="' + state.moduleRowExpectedDraft + '" oninput="state.moduleRowExpectedDraft=this.value" placeholder="None" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-sm"/></div></div><button onclick="saveModuleRowSettings()" class="w-full py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-medium text-sm">Save</button></div>';
            })() : '';

            const detail = state.moduleDetailCell ? (function() {
              const row = state.moduleRows.find(function(r) { return r.id === state.moduleDetailCell.rowId; });
              const slot = row && (row.slots || []).find(function(s) { return s.position === state.moduleDetailCell.position; });
              if (!row || !slot) return '';
              const baseInfo = '<span class="text-slate-400">Row <span class="text-white font-mono">' + row.rowId + '</span> &middot; pos <span class="text-white font-mono">' + slot.position + '</span></span><span class="text-slate-400">Barcode <span class="text-white font-mono">' + slot.barcode + '</span></span>' + (slot.scannedBy ? ('<span class="text-slate-400">Scanned by <span class="text-white">' + slot.scannedBy + '</span></span>') : '') + (slot.scannedAt ? ('<span class="text-slate-400">Date <span class="text-white">' + formatDate(slot.scannedAt) + '</span></span>') : '');
              const deleteBtn = hasRole('admin') ? ('<button onclick="deleteModuleSlot(\\'' + slot.id + '\\',\\'' + row.id + '\\')" class="ml-auto text-red-400 hover:text-red-300" title="Delete this scan">' + icon('trash-2', 'w-4 h-4') + '</button>') : '';

              // Replacing - inline barcode input scoped to this exact
              // row/position (never an append, see submitReplaceModuleCell).
              if (state.moduleReplacingCell) {
                const conflict = (state.moduleConflict && state.moduleConflict.kind === 'replace') ? state.moduleConflict : null;
                const conflictHtml = conflict ? (function() {
                  const c = conflict.conflict;
                  const where = c.type === 'slot' ? ('Row ' + c.rowId + ', position ' + c.position) : c.type === 'spare' ? 'the Spares list' : ('the Broken list (' + c.reason + ')');
                  const when = formatDate(c.scannedAt || c.loggedAt);
                  return '<div class="rounded-lg border p-3 space-y-2 mt-2" style="background: rgba(246,195,67,0.08); border-color: rgba(246,195,67,0.4);"><p class="text-xs font-bold text-amber-400">' + icon('alert-triangle', 'w-3.5 h-3.5 inline -mt-0.5') + ' Already recorded elsewhere</p><p class="text-xs text-slate-200">Barcode <span class="font-mono">' + conflict.barcode + '</span> is already saved at ' + where + (when ? ' (' + when + ')' : '') + '.</p><div class="flex gap-2"><button onclick="skipModuleReplaceConflict()" class="flex-1 py-2 text-xs font-bold bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg">Skip</button><button onclick="moveModuleConflict()" class="flex-1 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-black rounded-lg">Move it here</button></div></div>';
                })() : '';
                return '<div class="bg-slate-800/50 border border-slate-700 rounded-xl p-3 text-sm mt-3 space-y-3">' +
                  '<div class="flex flex-wrap items-center gap-4">' + baseInfo + '</div>' +
                  '<div class="pt-2 border-t border-slate-700/50"><p class="text-xs text-slate-300 font-medium mb-2">Scan the replacement module\\'s barcode</p>' +
                  '<input id="moduleReplaceInput" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Ready - scan the replacement" onkeydown="moduleReplaceInputKeydown(event)" ' + (conflict ? 'disabled' : 'autofocus') + ' class="w-full bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-lg px-4 py-3 text-white text-sm font-mono"/>' +
                  conflictHtml +
                  '<button onclick="cancelReplaceModuleCell()" class="mt-2 text-xs text-slate-400 hover:text-white">Cancel</button></div></div>';
              }

              // Flagging - a short reason picker, same segmented-button
              // pattern Scan Mode uses for the pre-install Broken reasons,
              // but with the field-relevant post-install reasons instead.
              if (state.moduleFlaggingCell) {
                return '<div class="bg-slate-800/50 border border-slate-700 rounded-xl p-3 text-sm mt-3 space-y-3">' +
                  '<div class="flex flex-wrap items-center gap-4">' + baseInfo + '</div>' +
                  '<div class="pt-2 border-t border-slate-700/50"><p class="text-xs text-slate-300 font-medium mb-2">Why is it being flagged?</p><div class="flex gap-2 flex-wrap mb-3">' + MODULE_FLAG_REASONS.map(function(r) { return '<button onclick="setModuleFlagReasonDraft(\\'' + r + '\\')" class="text-xs font-bold px-3 py-1.5 rounded-full border ' + (state.moduleFlagReasonDraft === r ? 'bg-red-500 text-white border-red-500' : 'bg-slate-800 text-slate-300 border-slate-700') + '">' + r + '</button>'; }).join('') + '</div>' +
                  '<div class="flex gap-2"><button onclick="cancelFlagModuleCell()" class="flex-1 py-2 text-xs font-bold bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg">Cancel</button><button onclick="submitFlagModuleCell()" class="flex-1 py-2 text-xs font-bold bg-red-500 hover:bg-red-400 text-white rounded-lg">Flag as broken</button></div></div></div>';
              }

              // Already flagged - show why/who/when, offer the two ways to
              // resolve it (see submitReplaceModuleCell/resolveModuleCellWithoutReplacement).
              if (slot.flaggedBroken) {
                return '<div class="bg-red-500/10 border border-red-500/40 rounded-xl p-3 text-sm mt-3 space-y-3">' +
                  '<div class="flex flex-wrap items-center gap-4">' + baseInfo + deleteBtn + '</div>' +
                  '<div class="pt-2 border-t border-red-500/20 flex flex-wrap items-center gap-4"><span class="text-red-400 font-bold text-xs uppercase">' + icon('alert-triangle', 'w-3.5 h-3.5 inline -mt-0.5') + ' Flagged broken</span><span class="text-slate-300">' + slot.flaggedReason + '</span>' + (slot.flaggedBy ? ('<span class="text-slate-400">by <span class="text-white">' + slot.flaggedBy + '</span></span>') : '') + (slot.flaggedAt ? ('<span class="text-slate-400">' + formatDate(slot.flaggedAt) + '</span>') : '') + '</div>' +
                  '<div class="flex gap-2"><button onclick="startReplaceModuleCell()" class="flex-1 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-black rounded-lg">Scan replacement</button><button onclick="resolveModuleCellWithoutReplacement()" class="flex-1 py-2 text-xs font-bold bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg">Mark resolved</button></div></div>';
              }

              // Normal, unflagged cell - the original info line, plus the
              // new entry point into flagging.
              return '<div class="flex flex-wrap items-center gap-4 bg-slate-800/50 border border-slate-700 rounded-xl p-3 text-sm mt-3">' + baseInfo + '<button onclick="startFlagModuleCell()" class="text-red-400 hover:text-red-300 font-bold text-xs flex items-center gap-1">' + icon('flag', 'w-3.5 h-3.5') + ' Flag as broken</button>' + deleteBtn + '</div>';
            })() : '';

            // Installed vs Planned - the design/to-install count
            // (project.totalModules, same field the progress bars and
            // velocity rates use elsewhere), not the Procured count used
            // for ordering reconciliation on the Reconciliation tab. The
            // two numbers can legitimately differ (Procured includes a
            // breakage margin/spares), so this sits right next to the
            // status legend as its own, distinct metric.
            let mapInstalled = 0;
            state.moduleRows.forEach(function(row) { mapInstalled += (row.slots || []).filter(function(s) { return s.barcode; }).length; });
            const mapPlanned = state.currentProject ? (state.currentProject.totalModules ?? 0) : 0;
            const installedVsPlannedHtml = '<div class="flex items-center gap-1.5 pl-3 border-l border-slate-700"><span class="text-xs text-slate-400">Installed</span><span class="text-sm font-mono font-bold text-white">' + mapInstalled.toLocaleString() + '</span><span class="text-xs text-slate-500">/</span><span class="text-sm font-mono text-slate-300">' + mapPlanned.toLocaleString() + '</span><span class="text-xs text-slate-500">planned</span></div>';
            return '<div class="space-y-3">' +
              '<div class="flex flex-wrap items-center gap-3 bg-slate-800/50 border border-slate-700 rounded-xl p-3">' +
                '<div class="flex items-center gap-2"><div class="w-3 h-3 rounded module-cell unscanned" style="width:12px;height:12px"></div><span class="text-xs text-slate-300">Unscanned</span></div>' +
                '<div class="flex items-center gap-2"><div class="w-3 h-3 rounded module-cell good" style="width:12px;height:12px"></div><span class="text-xs text-slate-300">Installed</span></div>' +
                '<div class="flex items-center gap-2"><div class="w-3 h-3 rounded module-cell flagged" style="width:12px;height:12px"></div><span class="text-xs text-slate-300">Flagged broken</span></div>' +
                installedVsPlannedHtml +
                '<div class="flex items-center gap-2 ml-auto"><button onclick="zoomModuleMapOut()" class="p-1.5 bg-slate-700 rounded-lg text-slate-300">' + icon('zoom-out', 'w-3.5 h-3.5') + '</button><span class="text-xs text-slate-400 w-10 text-center">' + Math.round(zoom * 100) + '%</span><button onclick="zoomModuleMapIn()" class="p-1.5 bg-slate-700 rounded-lg text-slate-300">' + icon('zoom-in', 'w-3.5 h-3.5') + '</button></div>' +
                '<input type="text" value="' + (state.moduleMapSearch || '') + '" oninput="filterModuleMap(this.value)" placeholder="Search barcode" class="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-xs w-40">' +
                (term ? ('<span class="text-xs text-slate-400">' + matchCount + ' match' + (matchCount === 1 ? '' : 'es') + '</span>') : '') +
              '</div>' +
              rowSettings +
              (rows.length === 0
                ? '<div class="card rounded-xl p-8 text-center text-slate-400 text-sm">No rows scanned yet. Use the Scan tab to tag a row and start scanning modules into it.</div>'
                : '<div class="bg-slate-800/50 border border-slate-700 rounded-xl p-4 overflow-x-auto overflow-y-auto max-h-[calc(100vh-320px)] min-h-[160px]"><div class="inline-block">' + rowsHtml + '</div></div>') +
              detail +
            '</div>';
          }
          function renderModuleReconcileTab() {
            // Same procured-vs-planned distinction as generateModuleReport()
            // above - falls back to totalModules when modulesProcured isn't
            // set yet. Planned is shown as its own stat right next to
            // Procured since the two numbers mean different things
            // (Planned = the design/to-install count; Procured = what was
            // actually ordered, including breakage margin/spares) and can
            // legitimately differ.
            const planned = state.currentProject ? (state.currentProject.totalModules ?? 0) : 0;
            const procured = state.currentProject ? (state.currentProject.modulesProcured ?? state.currentProject.totalModules ?? 0) : 0;
            let installed = 0;
            state.moduleRows.forEach(function(row) { installed += (row.slots || []).filter(function(s) { return s.barcode; }).length; });
            const spares = state.moduleSpares.length;
            const broken = state.moduleBroken.length;
            // Flagged modules are still installed (barcode's still in its
            // slot) so this is purely informational - it never touches the
            // Unaccounted math, which only cares about what's NOT installed.
            let flagged = 0;
            state.moduleRows.forEach(function(row) { flagged += (row.slots || []).filter(function(s) { return s.flaggedBroken; }).length; });
            const unaccounted = procured - installed - spares - broken;
            const pct = procured > 0 ? Math.min(100, Math.round((installed / procured) * 1000) / 10) : 0;
            const stat = function(label, value, warn) {
              return '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase mb-1">' + label + '</p><p class="text-2xl font-display font-bold ' + (warn ? 'text-amber-400' : 'text-white') + '">' + value.toLocaleString() + '</p></div>';
            };
            return '<div class="space-y-4">' +
              '<div class="grid grid-cols-2 lg:grid-cols-7 gap-3">' + stat('Planned', planned) + stat('Procured', procured) + stat('Installed', installed) + stat('Flagged', flagged, flagged > 0) + stat('Spares', spares) + stat('Broken', broken) + stat('Unaccounted', unaccounted, unaccounted !== 0) + '</div>' +
              '<div class="card rounded-xl p-4"><div class="flex items-center gap-3 text-sm"><span class="text-slate-400 whitespace-nowrap">Installed</span><div class="flex-1 h-2 rounded-full bg-slate-700 overflow-hidden"><div class="h-full bg-amber-500" style="width:' + Math.max(0, Math.min(100, pct)) + '%"></div></div><span class="text-white font-mono">' + pct + '%</span></div></div>' +
              (procured === 0 ? '<p class="text-xs text-slate-400">Set Modules Procured (or Planned Modules) for this project in Settings to see Unaccounted here.</p>' : '') +
            '</div>';
          }
          function renderModuleInventoryTab() {
            const reasonClass = { 'DOA': 'text-red-400 bg-red-500/10', 'Damaged in Field': 'text-amber-400 bg-amber-500/10', 'Broken During Install': 'text-red-400 bg-red-500/10' };
            const broken = state.moduleBroken.slice().sort(function(a, b) { return new Date(b.loggedAt) - new Date(a.loggedAt); });
            const spares = state.moduleSpares.slice().sort(function(a, b) { return new Date(b.loggedAt) - new Date(a.loggedAt); });
            const canDelete = hasRole('admin');
            // Currently-open post-install flags (see ModuleSlot.flaggedBroken)
            // pulled straight out of moduleRows rather than a separate
            // fetch - the slot itself is the single source of truth for
            // "is this flagged right now," same as everywhere else this
            // feature touches.
            const flagged = [];
            state.moduleRows.forEach(function(row) {
              (row.slots || []).forEach(function(s) { if (s.flaggedBroken) flagged.push({ row: row, slot: s }); });
            });
            flagged.sort(function(a, b) { return new Date(b.slot.flaggedAt) - new Date(a.slot.flaggedAt); });
            const flaggedRows = flagged.length === 0 ? '<p class="text-sm text-slate-400 py-3">No modules currently flagged.</p>' : flagged.map(function(f) {
              return '<div class="flex items-center justify-between gap-2 py-2 border-b border-slate-700/50 last:border-0"><div class="min-w-0"><span class="font-mono text-xs text-slate-200 break-all">' + f.slot.barcode + '</span><p class="text-[11px] text-slate-400 truncate">Row ' + f.row.rowId + ' &middot; pos ' + f.slot.position + ' &middot; ' + f.slot.flaggedReason + '</p></div><button onclick="setModuleTab(\\'map\\'); showModuleCellDetail(\\'' + f.row.id + '\\',' + f.slot.position + ')" class="text-[10px] font-bold uppercase px-2 py-1 rounded-full bg-red-500/10 text-red-400 flex-shrink-0 whitespace-nowrap hover:bg-red-500/20">View</button></div>';
            }).join('');
            const brokenRows = broken.length === 0 ? '<p class="text-sm text-slate-400 py-3">No broken modules logged.</p>' : broken.map(function(b) {
              return '<div class="flex items-center justify-between gap-2 py-2 border-b border-slate-700/50 last:border-0"><span class="font-mono text-xs text-slate-200 break-all">' + b.barcode + '</span><div class="flex items-center gap-2 flex-shrink-0"><span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full whitespace-nowrap ' + (reasonClass[b.reason] || 'text-slate-300 bg-slate-500/10') + '">' + b.reason + '</span>' + (canDelete ? ('<button onclick="deleteModuleBroken(\\'' + b.id + '\\')" class="text-slate-500 hover:text-red-400">' + icon('trash-2', 'w-3.5 h-3.5') + '</button>') : '') + '</div></div>';
            }).join('');
            const spareRows = spares.length === 0 ? '<p class="text-sm text-slate-400 py-3">No spare modules logged.</p>' : spares.map(function(s) {
              return '<div class="flex items-center justify-between gap-2 py-2 border-b border-slate-700/50 last:border-0"><span class="font-mono text-xs text-slate-200 break-all">' + s.barcode + '</span><div class="flex items-center gap-2 flex-shrink-0"><span class="text-[11px] text-slate-400 whitespace-nowrap">' + (s.loggedBy || 'Unknown') + ' &middot; ' + formatDate(s.loggedAt) + '</span>' + (canDelete ? ('<button onclick="deleteModuleSpare(\\'' + s.id + '\\')" class="text-slate-500 hover:text-red-400">' + icon('trash-2', 'w-3.5 h-3.5') + '</button>') : '') + '</div></div>';
            }).join('');
            return '<div class="grid lg:grid-cols-3 gap-4">' +
              '<div class="card rounded-xl p-4"><div class="flex items-center justify-between mb-1"><h3 class="font-bold text-white text-sm">Flagged</h3><span class="text-[10px] font-bold uppercase px-2 py-1 rounded-full bg-red-500/10 text-red-400">' + flagged.length + ' open</span></div>' + flaggedRows + '<button onclick="setModuleTab(\\'map\\')" class="w-full mt-2 text-xs font-bold text-amber-400 text-center py-2 border border-dashed border-slate-700 rounded-lg hover:border-amber-500/50">View on Map</button></div>' +
              '<div class="card rounded-xl p-4"><div class="flex items-center justify-between mb-1"><h3 class="font-bold text-white text-sm">Broken</h3><span class="text-[10px] font-bold uppercase px-2 py-1 rounded-full bg-red-500/10 text-red-400">' + broken.length + ' logged</span></div>' + brokenRows + '<button onclick="navigateTo(\\'moduleScan\\'); setModuleScanKind(\\'broken\\')" class="w-full mt-2 text-xs font-bold text-amber-400 text-center py-2 border border-dashed border-slate-700 rounded-lg hover:border-amber-500/50">+ Scan broken module</button></div>' +
              '<div class="card rounded-xl p-4"><div class="flex items-center justify-between mb-1"><h3 class="font-bold text-white text-sm">Spares</h3><span class="text-[10px] font-bold uppercase px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400">' + spares.length + ' logged</span></div>' + spareRows + '<button onclick="navigateTo(\\'moduleScan\\'); setModuleScanKind(\\'spare\\')" class="w-full mt-2 text-xs font-bold text-amber-400 text-center py-2 border border-dashed border-slate-700 rounded-lg hover:border-amber-500/50">+ Scan spare module</button></div>' +
            '</div>';
          }

          // PHOTO GALLERY - one place to browse every photo on this project,
          // grouped by month, whether it came from a Production Entry, a QC
          // Inspection, a Refusal, or was added here directly with no
          // inspection/log attached (e.g. a supervisor stopping by with a
          // phone full of site photos). The first three sources are already
          // loaded in state with each photo's bucket key intact (see
          // uploadPendingPhotos) - this just pulls them together into one
          // list rather than duplicating storage anywhere. See GalleryPhoto
          // in schema.prisma and /api/gallery for the standalone-upload side.
          function buildGalleryPhotos() {
            const list = [];
            (state.inspections || []).forEach(function(i) {
              (i.photos || []).forEach(function(p) {
                if (!p.key) return;
                list.push({ key: p.key, url: p.url, date: localDateStr(i.timestamp), label: 'Inspection ' + i.pileId, source: 'inspection', uploader: i.user || '' });
              });
            });
            (state.refusals || []).forEach(function(r) {
              (r.photos || []).forEach(function(p) {
                if (!p.key) return;
                list.push({ key: p.key, url: p.url, date: localDateStr(r.timestamp), label: 'Refusal ' + r.pileId, source: 'refusal', uploader: r.user || '' });
              });
            });
            (state.production || []).forEach(function(prod) {
              (prod.photos || []).forEach(function(p) {
                if (!p.key) return;
                list.push({ key: p.key, url: p.url, date: prod.date, label: 'Production Log', source: 'production', uploader: prod.user || prod.crew || '' });
              });
            });
            (state.gallery || []).forEach(function(g) {
              if (!g.key) return;
              list.push({ key: g.key, url: g.url, date: g.date, label: g.caption || 'Photo', source: 'gallery', galleryId: g.id, uploader: g.user || '' });
            });
            (state.dailyLogs || []).forEach(function(l) {
              (l.photos || []).forEach(function(p) {
                if (!p.key) return;
                list.push({ key: p.key, url: p.url, date: l.date, label: 'Daily Log', source: 'dailylog', uploader: l.user || '' });
              });
            });
            list.sort(function(a, b) { return (b.date || '').localeCompare(a.date || '') || (b.key || '').localeCompare(a.key || ''); });
            return list;
          }
          function groupGalleryPhotosByMonth(photos) {
            const groups = {};
            photos.forEach(function(p) {
              const monthKey = (p.date || '').slice(0, 7) || 'unknown';
              (groups[monthKey] = groups[monthKey] || []).push(p);
            });
            return Object.keys(groups).sort(function(a, b) { return b.localeCompare(a); }).map(function(monthKey) {
              const label = monthKey === 'unknown' ? 'Undated' : new Date(monthKey + '-01T00:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
              return { monthKey: monthKey, label: label, photos: groups[monthKey] };
            });
          }
          function renderGallery() {
            const photos = buildGalleryPhotos();
            const groups = groupGalleryPhotosByMonth(photos);
            const selMode = state.gallerySelectMode;
            const selected = state.gallerySelected || [];

            const header = '<div class="flex items-center justify-between flex-wrap gap-3"><div><h1 class="font-display text-2xl font-bold text-white">Gallery</h1><p class="text-slate-400">' + photos.length + ' photo' + (photos.length === 1 ? '' : 's') + '</p></div><div class="flex items-center gap-2">' +
              (selMode
                ? '<button onclick="toggleGallerySelectMode()" class="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-xs font-medium">Cancel</button>'
                : '<button onclick="toggleGallerySelectMode()" class="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-xs font-medium flex items-center gap-1.5">' + icon('check-square', 'w-3.5 h-3.5') + ' Select</button>' +
                  '<button onclick="openGalleryUploadModal()" class="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg text-xs font-bold flex items-center gap-1.5">' + icon('plus', 'w-3.5 h-3.5') + ' Add Photos</button>')
              + '</div></div>';

            const actionBar = selMode ? '<div class="flex items-center justify-between bg-slate-800/50 border border-slate-700 rounded-xl p-3"><span class="text-sm text-slate-300">' + selected.length + ' selected</span><div class="flex items-center gap-2">' +
              '<button onclick="shareSelectedGalleryPhotos()" ' + (selected.length === 0 ? 'disabled' : '') + ' class="px-3 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-slate-300 rounded-lg text-xs font-medium flex items-center gap-1.5">' + icon('share-2', 'w-3.5 h-3.5') + ' Share</button>' +
              '<button onclick="downloadSelectedGalleryPhotos()" ' + (selected.length === 0 ? 'disabled' : '') + ' class="px-3 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-slate-300 rounded-lg text-xs font-medium flex items-center gap-1.5">' + icon('download', 'w-3.5 h-3.5') + ' Download</button>' +
              '</div></div>' : '';

            const groupsHtml = groups.length === 0
              ? '<div class="card rounded-xl p-8 text-center"><p class="text-slate-400 text-sm">No photos yet. Photos from Production, QC Inspection, and Refusals will show up here automatically, or add some directly with "Add Photos".</p></div>'
              : groups.map(function(g) {
                  return '<div><h3 class="text-xs font-semibold text-amber-400/90 uppercase tracking-wider mb-2">' + g.label + ' <span class="text-slate-400 normal-case font-normal">&middot; ' + g.photos.length + '</span></h3>' +
                    '<div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">' +
                    g.photos.map(function(p) {
                      const isSel = selected.indexOf(p.key) !== -1;
                      const tapHandler = selMode ? 'toggleGalleryPhotoSelect(\\'' + p.key + '\\')' : 'openGalleryLightbox(\\'' + p.key + '\\')';
                      return '<button onclick="' + tapHandler + '" class="relative aspect-square rounded-lg overflow-hidden bg-slate-800 border ' + (isSel ? 'border-amber-500 ring-2 ring-amber-500' : 'border-slate-700') + '"><img src="' + p.url + '" alt="' + p.label + '" class="w-full h-full object-cover" loading="lazy">' +
                        (selMode ? '<div class="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center ' + (isSel ? 'bg-amber-500 text-black' : 'bg-black/50 text-white') + '">' + (isSel ? icon('check', 'w-3 h-3') : '') + '</div>' : '') +
                        '</button>';
                    }).join('') +
                    '</div></div>';
                }).join('<div class="h-2"></div>');

            const lightbox = state.galleryLightboxPhoto ? renderGalleryLightbox() : '';
            const uploadModal = state.galleryUploadModalOpen ? renderGalleryUploadModal() : '';

            return '<div class="space-y-4 animate-fade-in">' + header + actionBar + groupsHtml + '</div>' + lightbox + uploadModal;
          }
          // Swipeable lightbox - every photo currently in the Gallery (in the
          // same order the grid renders in) sits side by side in one long
          // strip (.lb-track). Moving between photos is just translating
          // that strip by one slide width: a finger-drag/mouse-drag updates
          // the translate live for 1:1 tracking (lbDragMove), and letting go
          // (lbDragEnd) snaps to whichever neighbor the gesture was clearly
          // headed toward, or springs back if it wasn't decisive. The same
          // strip backs the prev/next chevrons and the arrow keys, so all
          // three input styles move through the exact same ordered list.
          // galleryLightboxPhoto stores the open photo's key (not an index)
          // so it survives a re-render even if the underlying photo list
          // changes (e.g. a delete) - the index is recomputed fresh each time.
          let lbDrag = null; // { startX, currentX, width, dragging }
          function renderGalleryLightbox() {
            const photos = buildGalleryPhotos();
            const index = photos.findIndex(function(p) { return p.key === state.galleryLightboxPhoto; });
            if (index === -1) return '';
            const photo = photos[index];
            const slides = photos.map(function(p) {
              return '<div class="lb-slide"><img src="' + p.url + '" alt="' + p.label + '" draggable="false"></div>';
            }).join('');
            return '<div class="lb-backdrop">' +
              '<div class="lb-top"><span class="lb-counter" id="lbCounter">' + (index + 1) + ' of ' + photos.length + '</span><div class="lb-close" onclick="closeGalleryLightbox()">' + icon('x', 'w-5 h-5') + '</div></div>' +
              '<div class="lb-viewport" id="lbViewport" onmousedown="lbDragStart(event.clientX)" ontouchstart="lbDragStart(event.touches[0].clientX)" ontouchmove="lbDragMove(event.touches[0].clientX)" ontouchend="lbDragEnd()">' +
                '<div class="lb-track" id="lbTrack" style="transform: translateX(' + (-index * 100) + 'vw)">' + slides + '</div>' +
                '<div class="lb-nav prev' + (index === 0 ? ' disabled' : '') + '" id="lbPrevNav" onclick="lbGo(-1)">' + icon('chevron-left', 'w-5 h-5') + '</div>' +
                '<div class="lb-nav next' + (index === photos.length - 1 ? ' disabled' : '') + '" id="lbNextNav" onclick="lbGo(1)">' + icon('chevron-right', 'w-5 h-5') + '</div>' +
              '</div>' +
              '<div class="lb-meta"><p class="text-white font-medium" id="lbLabel">' + photo.label + '</p><p class="text-xs text-slate-400 mt-1" id="lbDate">' + formatDate(photo.date) + (photo.uploader ? ' &middot; ' + photo.uploader : '') + '</p>' +
              '<div id="lbActions">' + renderLbActions(photo) + '</div>' +
              '</div></div>';
          }
          // Share/Download/Delete read whichever photo is CURRENTLY open
          // (via state.galleryLightboxPhoto) rather than a key baked into
          // the button's onclick at render time - that's what lets lbGo()
          // swap slides via direct DOM updates (see below) without having
          // to rebuild these buttons on every swipe.
          function renderLbActions(photo) {
            const canDelete = hasRole('manager') && photo.source === 'gallery';
            return '<div class="grid grid-cols-2 gap-2 mt-4">' +
              '<button onclick="lbShareCurrent()" class="py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-sm font-medium flex items-center justify-center gap-2">' + icon('share-2', 'w-4 h-4') + ' Share</button>' +
              '<button onclick="lbDownloadCurrent()" class="py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-sm font-medium flex items-center justify-center gap-2">' + icon('download', 'w-4 h-4') + ' Download</button></div>' +
              (canDelete ? '<button onclick="lbDeleteCurrent()" class="w-full mt-2 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm font-medium flex items-center justify-center gap-2">' + icon('trash-2', 'w-4 h-4') + ' Delete</button>' : '');
          }
          function lbCurrentPhoto() {
            return buildGalleryPhotos().find(function(p) { return p.key === state.galleryLightboxPhoto; });
          }
          function lbShareCurrent() { const p = lbCurrentPhoto(); if (p) shareGalleryPhoto(p.key); }
          function lbDownloadCurrent() { const p = lbCurrentPhoto(); if (p) downloadGalleryPhotoSingle(p.key); }
          function lbDeleteCurrent() { const p = lbCurrentPhoto(); if (p) deleteGalleryPhoto(p.galleryId); }
          function lbSetTranslate(vw, animate) {
            const track = document.getElementById('lbTrack');
            if (!track) return;
            track.style.transition = animate ? 'transform 0.28s cubic-bezier(0.22,0.61,0.36,1)' : 'none';
            track.style.transform = 'translateX(' + vw + 'vw)';
          }
          function lbCurrentIndex() {
            return buildGalleryPhotos().findIndex(function(p) { return p.key === state.galleryLightboxPhoto; });
          }
          function lbDragStart(x) {
            const viewport = document.getElementById('lbViewport');
            if (!viewport) return;
            lbDrag = { startX: x, currentX: x, width: viewport.clientWidth, dragging: true };
          }
          function lbDragMove(x) {
            if (!lbDrag || !lbDrag.dragging) return;
            lbDrag.currentX = x;
            const index = lbCurrentIndex();
            const total = buildGalleryPhotos().length;
            let deltaVw = ((x - lbDrag.startX) / lbDrag.width) * 100;
            // Elastic resistance past the first/last photo so it's obvious
            // you've hit the end rather than the gesture doing nothing.
            if ((index === 0 && deltaVw > 0) || (index === total - 1 && deltaVw < 0)) deltaVw *= 0.35;
            lbSetTranslate(-index * 100 + deltaVw, false);
          }
          function lbDragEnd() {
            if (!lbDrag || !lbDrag.dragging) return;
            const index = lbCurrentIndex();
            const total = buildGalleryPhotos().length;
            const deltaPx = lbDrag.currentX - lbDrag.startX;
            const threshold = lbDrag.width * 0.18;
            lbDrag.dragging = false;
            if (deltaPx <= -threshold && index < total - 1) lbGo(1);
            else if (deltaPx >= threshold && index > 0) lbGo(-1);
            else lbSetTranslate(-index * 100, true);
            lbDrag = null;
          }
          // Deliberately does NOT call render(): render() replaces the
          // app's entire DOM subtree (see its own comment elsewhere in this
          // file), which for a moment removes the lightbox from the page
          // entirely before the new one is inserted - on a real device
          // that showed as a flash back to the bare gallery grid between
          // every swipe. Updating just the handful of nodes that actually
          // change (translate the strip, counter, label/date, nav disabled
          // state, and the actions block when Delete's visibility changes)
          // keeps the photo itself fixed in place and switches everything
          // else instantly with no in-between frame.
          function lbGo(dir) {
            const photos = buildGalleryPhotos();
            const next = lbCurrentIndex() + dir;
            if (next < 0 || next > photos.length - 1) return;
            const photo = photos[next];
            state.galleryLightboxPhoto = photo.key;
            lbSetTranslate(-next * 100, true);
            const counter = document.getElementById('lbCounter');
            if (counter) counter.textContent = (next + 1) + ' of ' + photos.length;
            const label = document.getElementById('lbLabel');
            if (label) label.textContent = photo.label;
            const dateEl = document.getElementById('lbDate');
            if (dateEl) dateEl.innerHTML = formatDate(photo.date) + (photo.uploader ? ' &middot; ' + photo.uploader : '');
            const prevNav = document.getElementById('lbPrevNav');
            if (prevNav) prevNav.classList.toggle('disabled', next === 0);
            const nextNav = document.getElementById('lbNextNav');
            if (nextNav) nextNav.classList.toggle('disabled', next === photos.length - 1);
            const actions = document.getElementById('lbActions');
            if (actions) { actions.innerHTML = renderLbActions(photo); if (window.lucide) lucide.createIcons(); }
          }
          // Registered once at script load (this script only ever runs
          // once per page load), not per-render, so these never pile up -
          // the same approach as the pointermove/pointerup listeners used
          // for project reordering above.
          window.addEventListener('mousemove', function(e) { lbDragMove(e.clientX); });
          window.addEventListener('mouseup', function() { lbDragEnd(); });
          document.addEventListener('keydown', function(e) {
            if (!state.galleryLightboxPhoto) return;
            if (e.key === 'ArrowLeft') lbGo(-1);
            else if (e.key === 'ArrowRight') lbGo(1);
            else if (e.key === 'Escape') closeGalleryLightbox();
          });
          function renderGalleryUploadModal() {
            return '<div class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"><div class="bg-slate-800 border border-slate-700 rounded-xl max-w-md w-full max-h-[85vh] overflow-y-auto">' +
              '<div class="p-5 border-b border-slate-700/50 flex justify-between items-center"><h3 class="font-display text-lg font-bold text-white">Add Photos</h3><button onclick="closeGalleryUploadModal()" class="p-1 text-slate-400 hover:text-white">' + icon('x', 'w-5 h-5') + '</button></div>' +
              '<div class="p-5 space-y-4">' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Date</label>' + calendarField('galleryUploadDate') + '</div>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Caption (optional)</label><input type="text" value="' + (state.galleryUploadCaption || '') + '" oninput="state.galleryUploadCaption=this.value" placeholder="e.g. Site conditions, Zone B staging area..." class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
              renderPhotoCapture('gallery') +
              '<button onclick="submitGalleryUpload()" ' + (state.galleryUploadSubmitting || state.galleryUploadPhotos.length === 0 ? 'disabled' : '') + ' class="w-full py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-black rounded-xl font-bold flex items-center justify-center gap-2">' + (state.galleryUploadSubmitting ? '<span class="spinner"></span> Uploading...' : 'Upload ' + state.galleryUploadPhotos.length + ' Photo' + (state.galleryUploadPhotos.length === 1 ? '' : 's')) + '</button>' +
              '</div></div></div>';
          }
          function toggleGallerySelectMode() { state.gallerySelectMode = !state.gallerySelectMode; state.gallerySelected = []; render(); }
          function toggleGalleryPhotoSelect(key) {
            const idx = state.gallerySelected.indexOf(key);
            if (idx === -1) state.gallerySelected.push(key); else state.gallerySelected.splice(idx, 1);
            render();
          }
          function openGalleryLightbox(key) { state.galleryLightboxPhoto = key; render(); }
          function closeGalleryLightbox() { state.galleryLightboxPhoto = null; render(); }
          function openGalleryUploadModal() {
            state.galleryUploadDate = localDateStr(Date.now());
            state.galleryUploadCaption = '';
            state.galleryUploadPhotos = [];
            state.galleryUploadModalOpen = true;
            render();
          }
          function closeGalleryUploadModal() { state.galleryUploadModalOpen = false; render(); }
          async function submitGalleryUpload() {
            if (state.galleryUploadPhotos.length === 0) return;
            state.galleryUploadSubmitting = true;
            render();
            try {
              const pending = state.galleryUploadPhotos;
              const uploaded = [];
              for (const p of pending) {
                const res = await fetch('/api/upload', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ dataUrl: p.url, context: 'gallery' })
                });
                const data = await res.json();
                if (data.url) uploaded.push({ key: data.key, url: data.url });
              }
              if (uploaded.length === 0) throw new Error('No photos uploaded');
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/gallery', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectId, photos: uploaded, caption: state.galleryUploadCaption || null, date: state.galleryUploadDate, uploadedBy: state.currentUser.id })
              });
              if (!res.ok) {
                const err = await res.json().catch(function() { return {}; });
                throw new Error(err.error || 'Failed to save photos');
              }
              state.galleryUploadModalOpen = false;
              state.galleryUploadPhotos = [];
              state.galleryUploadCaption = '';
              showToast(uploaded.length + ' photo' + (uploaded.length === 1 ? '' : 's') + ' added.', 'success');
              await loadGalleryPhotos();
            } catch (e) {
              console.error('Gallery upload error:', e);
              showToast('Failed to upload photos - check your connection.', 'error');
            } finally {
              state.galleryUploadSubmitting = false;
              render();
            }
          }
          async function deleteGalleryPhoto(id) {
            if (!id) return;
            if (!confirm('Delete this photo? This cannot be undone.')) return;
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/gallery?projectId=' + projectId + '&id=' + encodeURIComponent(id), { method: 'DELETE' });
              if (res.ok) {
                state.gallery = state.gallery.filter(function(g) { return g.id !== id; });
                state.galleryLightboxPhoto = null;
                render();
              } else {
                const err = await res.json().catch(function() { return {}; });
                alert(err.error || 'Failed to delete photo.');
              }
            } catch (e) { console.error('Delete gallery photo error:', e); alert('Failed to delete photo.'); }
          }
          // Fetches a blob and triggers a browser download via a throwaway
          // anchor - works cleanly on desktop and Android Chrome for any
          // file type. iOS Safari is the exception: it ignores the
          // download attribute for anything it can preview inline, and
          // image/* always qualifies, so a single photo's blob: URL
          // doesn't download at all - Safari just navigates the CURRENT
          // tab to show the image. That's what was behind "download asks
          // to share to Instagram" (not our code - that's Safari's own
          // image-viewer share icon, shown because the download never
          // happened) and "Done takes you back to the dashboard" (that
          // navigation left the single-page app, so returning to the tab
          // reloads it fresh at the default view instead of restoring
          // wherever you were). A .zip isn't previewable, so this path is
          // still correct and unchanged for the bulk download below.
          function downloadBlobAs(blob, filename) {
            const blobUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = blobUrl; a.download = filename;
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(function() { URL.revokeObjectURL(blobUrl); }, 1000);
          }
          function isIOSSafariLike() {
            return /iP(hone|ad|od)/.test(navigator.userAgent);
          }
          async function downloadGalleryPhotoSingle(key) {
            const photo = buildGalleryPhotos().find(function(p) { return p.key === key; });
            if (!photo) return;
            // iOS can't be made to silently download a single image from a
            // web page - there's no API for it. Opening it in a NEW tab
            // (rather than navigating this one) keeps the app's state
            // intact, and a plain Safari image view's own "Save Image" (via
            // tap-and-hold, or the native share icon if they choose it) is
            // the standard, unconfusing way iOS users already save images
            // from the web.
            if (isIOSSafariLike()) {
              window.open(photo.url, '_blank');
              showToast('Opened in a new tab - tap and hold the photo, then Save Image.', 'success');
              return;
            }
            try {
              const res = await fetch(photo.url);
              const blob = await res.blob();
              downloadBlobAs(blob, key.replace(/\\//g, '-'));
            } catch (e) { console.error('Download photo error:', e); showToast('Failed to download photo.', 'error'); }
          }
          // Tries the native share sheet first (works for a single photo on
          // iOS Safari and Android Chrome via the Web Share API's file
          // support) and falls back to a plain download wherever that isn't
          // available - a desktop browser, mostly, where "share" isn't
          // really a concept anyway.
          async function shareGalleryPhoto(key) {
            const photo = buildGalleryPhotos().find(function(p) { return p.key === key; });
            if (!photo) return;
            try {
              const res = await fetch(photo.url);
              const blob = await res.blob();
              const filename = key.replace(/\\//g, '-');
              const file = new File([blob], filename, { type: blob.type || 'image/jpeg' });
              if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({ files: [file], title: photo.label });
                return;
              }
              downloadBlobAs(blob, filename);
            } catch (e) {
              if (e && e.name === 'AbortError') return;
              console.error('Share photo error:', e);
              downloadGalleryPhotoSingle(key);
            }
          }
          // Bulk download bundles the selection into one .zip server-side
          // (see /api/gallery/zip) - a single file that downloads the same
          // way on a phone as on a computer, rather than triggering a
          // separate download per photo (which most mobile browsers block
          // or mangle when there are more than one or two).
          async function downloadSelectedGalleryPhotos() {
            const keys = state.gallerySelected;
            if (!keys || keys.length === 0) return;
            try {
              const res = await fetch('/api/gallery/zip', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ keys })
              });
              if (!res.ok) {
                const err = await res.json().catch(function() { return {}; });
                throw new Error(err.error || 'Failed to build download');
              }
              const blob = await res.blob();
              downloadBlobAs(blob, 'soltrend-photos-' + localDateStr(Date.now()) + '.zip');
            } catch (e) { console.error('Bulk download error:', e); showToast('Failed to download photos.', 'error'); }
          }
          async function shareSelectedGalleryPhotos() {
            const keys = state.gallerySelected;
            if (!keys || keys.length === 0) return;
            const photos = buildGalleryPhotos().filter(function(p) { return keys.indexOf(p.key) !== -1; });
            try {
              const files = await Promise.all(photos.map(async function(p) {
                const res = await fetch(p.url);
                const blob = await res.blob();
                return new File([blob], p.key.replace(/\\//g, '-'), { type: blob.type || 'image/jpeg' });
              }));
              if (navigator.canShare && navigator.canShare({ files: files })) {
                await navigator.share({ files: files, title: files.length + ' photos' });
                return;
              }
              downloadSelectedGalleryPhotos();
            } catch (e) {
              if (e && e.name === 'AbortError') return;
              console.error('Share selected photos error:', e);
              downloadSelectedGalleryPhotos();
            }
          }

          // PILE LAYOUT - real per-pile data backing a "custom" (irregular)
          // pile map, as an alternative to the default procedural
          // totalRows x pilesPerRow rectangle. A project stays in 'grid'
          // mode (the original behavior, unchanged) until a CSV import or a
          // manual pile add switches it to 'custom' - see Project.pileLayoutMode
          // and the Pile model in schema.prisma, and /api/piles.
          //
          // Auto-fills the detailed-mode Pile Type dropdown from the real
          // layout's assigned type for whichever pile is showing, when
          // there's no prior inspection recorded for it to load that from
          // instead (see loadInspectionIntoForm(), which calls this).
          function syncInspectionPileTypeFromLayout() {
            const current = resolvePileAt(state.currentRow, state.currentPile);
            if (current.pileType) state.inspectionPileType = current.pileType;
          }
          // Loads whichever inspection already exists for this pile into
          // the detailed-mode fields, so landing on a pile you (or someone
          // else) already inspected shows what was recorded instead of a
          // blank form that would silently overwrite it on the next Pass/
          // Fail tap. Called from renderInspection() itself (guarded by
          // state.inspectionLoadedPileId so it only runs when the pile
          // actually changes, not on every render) - that one call site
          // covers every way the pile can change: the arrows, a project
          // switch, or the Pile Map's reinspectPile(). Clears back to
          // blank for a pile with nothing logged yet, same as before.
          function loadInspectionIntoForm(pileId) {
            const existing = state.inspections.find(function(i) { return i.pileId === pileId; });
            state.inspectionDepth = existing && existing.depth != null ? String(existing.depth) : '';
            state.inspectionPlumbNS = existing && existing.plumbNS != null ? String(existing.plumbNS) : '';
            state.inspectionPlumbEW = existing && existing.plumbEW != null ? String(existing.plumbEW) : '';
            state.inspectionHeight = existing && existing.heightIn != null ? String(existing.heightIn) : '';
            state.inspectionTwist = existing && existing.twistDeg != null ? String(existing.twistDeg) : '';
            state.inspectionSpacing = existing && existing.spacingIn != null ? String(existing.spacingIn) : '';
            state.inspectionAlignment = existing && existing.alignmentIn != null ? String(existing.alignmentIn) : '';
            state.inspectionFailReason = existing ? (existing.failReason || null) : null;
            // A prior inspection's own recorded pile type wins (shows
            // exactly what was logged); only fall back to the layout's
            // assigned type when there's no prior inspection to show.
            state.inspectionPileType = existing && existing.pileType ? existing.pileType : '';
            if (!existing) syncInspectionPileTypeFromLayout();
            state.inspectionPhotos = [];
          }

          // Keeps the project's cached layout-mode/totals in sync locally
          // right after a pile write, so the Pile Map header, Company
          // Dashboard, etc. don't wait on a full loadSettings() round trip
          // to reflect a change that just happened. Mirrors exactly what
          // recomputeProjectPileStats() does server-side.
          function syncProjectPileMode(mode) {
            if (!state.currentProject) return;
            state.currentProject.pileLayoutMode = mode;
            if (mode === 'custom') {
              const real = state.piles.filter(function(p) { return !p.skip; });
              const maxRow = state.piles.reduce(function(m, p) { return Math.max(m, p.row); }, 0);
              state.currentProject.totalPiles = real.length;
              if (maxRow) state.currentProject.totalRows = maxRow;
            } else {
              state.currentProject.totalPiles = (state.currentProject.totalRows || 0) * (state.currentProject.pilesPerRow || 0);
            }
            const idx = state.projects.findIndex(function(p) { return p.id === state.currentProject.id; });
            if (idx !== -1) state.projects[idx] = Object.assign({}, state.projects[idx], { pileLayoutMode: state.currentProject.pileLayoutMode, totalPiles: state.currentProject.totalPiles, totalRows: state.currentProject.totalRows });
          }

          function parseCsvLine(line) {
            const out = []; let cur = ''; let inQuotes = false;
            for (let i = 0; i < line.length; i++) {
              const c = line[i];
              if (inQuotes) {
                if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else { inQuotes = false; } }
                else cur += c;
              } else {
                if (c === '"') inQuotes = true;
                else if (c === ',') { out.push(cur); cur = ''; }
                else cur += c;
              }
            }
            out.push(cur);
            return out;
          }
          // Generic column format (see the pending-tasks writeup): row,
          // position, zone, pileType, color, skip, lat, lng, notes, pileId.
          // pileType is matched by label (or profile) against the project's
          // active racking profile - there's no real Hogan/OMCO stakeout
          // export to build against yet, so this stays a generic importer
          // rather than one tuned to a specific vendor format.
          function parsePileCsvText(text) {
            const lines = text.split(/\\r?\\n/).filter(function(l) { return l.trim().length > 0; });
            if (lines.length < 2) return { rows: [], warnings: ['The file needs a header row plus at least one data row.'] };
            const header = parseCsvLine(lines[0]).map(function(h) { return h.trim().toLowerCase(); });
            const idx = {};
            header.forEach(function(h, i) { idx[h] = i; });
            if (idx.row === undefined || idx.position === undefined) {
              return { rows: [], warnings: ['The CSV must include "row" and "position" columns.'] };
            }
            const activeProfile = state.rackingProfiles.find(function(r) { return r.id === state.currentProject?.rackingProfileId; });
            const typeSpecs = (activeProfile && activeProfile.pileTypeSpecs) || [];
            const rows = []; const warnings = [];
            for (let li = 1; li < lines.length; li++) {
              const cells = parseCsvLine(lines[li]);
              const get = function(key) { return idx[key] !== undefined ? (cells[idx[key]] || '').trim() : ''; };
              const rowNum = parseInt(get('row'), 10);
              const posNum = parseInt(get('position'), 10);
              if (!rowNum || !posNum) { warnings.push('Line ' + (li + 1) + ': missing or invalid row/position - skipped.'); continue; }
              const zone = get('zone') || null;
              const typeLabel = get('piletype');
              const colorRaw = get('color') || null;
              const skipRaw = get('skip').toLowerCase();
              const skip = skipRaw === 'true' || skipRaw === 'yes' || skipRaw === '1' || skipRaw === 'y';
              const latRaw = get('lat'); const lngRaw = get('lng');
              const notes = get('notes') || null;
              const pileIdOverride = get('pileid');
              let pileType = null;
              if (typeLabel) {
                const match = typeSpecs.find(function(t) { return (t.label || '').trim().toLowerCase() === typeLabel.toLowerCase() || (t.profile || '').trim().toLowerCase() === typeLabel.toLowerCase(); });
                if (match) pileType = match.id;
                else warnings.push('Line ' + (li + 1) + ': pile type "' + typeLabel + '" doesn\\'t match any type on the active racking profile - imported with no type set.');
              }
              rows.push({
                pileId: pileIdOverride || (rowNum + '-' + posNum),
                row: rowNum, position: posNum, zone: zone, pileType: pileType,
                color: colorRaw, skip: skip,
                lat: latRaw ? parseFloat(latRaw) : null, lng: lngRaw ? parseFloat(lngRaw) : null,
                notes: notes, typeLabelRaw: typeLabel || '',
              });
            }
            return { rows: rows, warnings: warnings };
          }
          function downloadPileCsvTemplate() {
            const rows = [
              { row: 1, position: 1, zone: 'Zone A', pileType: '', color: '', skip: 'false', lat: '', lng: '', notes: '', pileId: '' },
              { row: 1, position: 2, zone: 'Zone A', pileType: '', color: '', skip: 'false', lat: '', lng: '', notes: '', pileId: '' },
              { row: 1, position: 3, zone: 'Zone A', pileType: '', color: '', skip: 'true', lat: '', lng: '', notes: 'obstacle - existing culvert', pileId: '' },
              { row: 2, position: 1, zone: 'Zone B', pileType: '', color: '', skip: 'false', lat: '', lng: '', notes: '', pileId: '' },
            ];
            downloadCSV('pile-layout-template.csv', toCSV(rows, ['row', 'position', 'zone', 'pileType', 'color', 'skip', 'lat', 'lng', 'notes', 'pileId']));
          }
          function triggerPileCsvInput() { document.getElementById('pileCsvInput').click(); }
          function handlePileCsvSelect(event) {
            const file = event.target.files[0]; if (!file) return;
            const reader = new FileReader();
            reader.onload = function(e) {
              const parsed = parsePileCsvText(String(e.target.result || ''));
              state.pileCsvPreview = Object.assign({ fileName: file.name }, parsed);
              render();
            };
            reader.readAsText(file);
            event.target.value = '';
          }
          function cancelPileCsvImport() { state.pileCsvPreview = null; render(); }
          async function confirmPileCsvImport() {
            const preview = state.pileCsvPreview;
            if (!preview || !preview.rows || preview.rows.length === 0) return;
            try {
              const res = await fetch('/api/piles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectId: state.currentProject.id, piles: preview.rows }),
              });
              if (res.ok) {
                state.pileCsvPreview = null;
                await loadPiles();
                syncProjectPileMode('custom');
                render();
              } else {
                const err = await res.json().catch(function() { return {}; });
                alert(err.error || 'Failed to import the pile layout.');
              }
            } catch (e) { console.error('Pile import error:', e); alert('Failed to import the pile layout.'); }
          }

          // MODULE SCAN CSV IMPORT - for a crew that doesn't use the app's
          // own Scan Mode and keeps doing everything in Excel: lets that
          // same spreadsheet (Bluetooth scanner -> keyboard-wedge -> a
          // column of scans, exactly the format this whole feature was
          // modeled on - see claude/module-barcode-scanning-design.md)
          // get uploaded wholesale instead of re-keyed by hand.
          //
          // Columns: "Modules" (required) - the scan log in order, mixing
          // ROWTAG-{rowId} markers with module barcodes exactly like a
          // live scan would read them off a scanner; a barcode before the
          // first ROWTAG- marker is skipped with a warning rather than
          // guessed into a row. "Broken" and "Spares" (both optional) -
          // flat barcode lists, independent of the Modules column and of
          // each other, same as those two inventories already work
          // live - no row/position context, read down their own column
          // regardless of how many rows the Modules column needs.
          // Every barcode is still checked for a conflict against
          // anything already in the project - the server does this with
          // one in-memory set rather than a round trip per barcode (see
          // /api/module-scan-import) since this can be a full field
          // season's worth of scans, not a handful.
          function parseModuleScanCsvText(text) {
            // Strip a UTF-8 BOM - Excel/Numbers/Google Sheets exports
            // routinely lead with one, and it silently breaks an exact
            // string match like header.indexOf('modules') (the cell reads
            // "﻿modules", not "modules") without ever showing up as
            // a visible difference in a preview.
            text = text.replace(/^\\ufeff/, '');
            const lines = text.split(/\\r?\\n/);
            if (!lines.some(function(l) { return l.trim(); })) {
              return { rows: [], spares: [], broken: [], totalModules: 0, warnings: ['The file is empty.'] };
            }
            const firstCells = parseCsvLine(lines[0]);
            // A real header cell is never itself a ROWTAG- marker. A crew
            // that scans straight into a spreadsheet and exports it as-is
            // has no header row at all - column A starts immediately with
            // ROWTAG-{row} markers and barcodes in scan order. Support
            // that directly instead of making every crew add a header
            // first: treat the whole file as the Modules log, column A,
            // starting at line 1. There's no way to guess which (if any)
            // other column holds Broken/Spares without a label, so a
            // headerless file only ever imports modules - add those
            // separately afterward if needed.
            const headerless = /^rowtag-/i.test((firstCells[0] || '').trim());
            let modulesIdx, brokenIdx, sparesIdx, startLine;
            if (headerless) {
              modulesIdx = 0; brokenIdx = -1; sparesIdx = -1; startLine = 0;
            } else {
              const header = firstCells.map(function(h) { return h.trim().toLowerCase(); });
              modulesIdx = header.indexOf('modules');
              brokenIdx = header.indexOf('broken');
              sparesIdx = header.indexOf('spares');
              startLine = 1;
              if (modulesIdx === -1) {
                return { rows: [], spares: [], broken: [], totalModules: 0, warnings: ['Couldn\\'t find a "Modules" column header, and the first row doesn\\'t look like a ROWTAG- marker either - so this doesn\\'t look like a scan log. Either add a "Modules" header (see the template), or if the file has no header at all, make sure column A starts right away with a ROWTAG- marker.'] };
              }
            }
            const warnings = [];
            const rows = []; // { rowId, barcodes: [] }, in first-seen order
            const spares = []; const broken = [];
            let currentRow = null;
            let totalModules = 0;
            for (let li = startLine; li < lines.length; li++) {
              if (!lines[li] || !lines[li].trim()) continue;
              const cells = parseCsvLine(lines[li]);
              const code = (modulesIdx !== -1 ? (cells[modulesIdx] || '') : '').trim();
              if (code) {
                if (/^rowtag-/i.test(code)) {
                  const rowId = code.replace(/^rowtag-/i, '').trim();
                  if (rowId) {
                    currentRow = rows.find(function(r) { return r.rowId === rowId; });
                    if (!currentRow) { currentRow = { rowId: rowId, barcodes: [] }; rows.push(currentRow); }
                  }
                } else if (!currentRow) {
                  warnings.push('Line ' + (li + 1) + ': module barcode "' + code + '" appears before any ROWTAG- marker - skipped.');
                } else {
                  currentRow.barcodes.push(code);
                  totalModules++;
                }
              }
              if (brokenIdx !== -1) { const b = (cells[brokenIdx] || '').trim(); if (b) broken.push(b); }
              if (sparesIdx !== -1) { const s = (cells[sparesIdx] || '').trim(); if (s) spares.push(s); }
            }
            return { rows: rows, spares: spares, broken: broken, totalModules: totalModules, warnings: warnings };
          }
          function downloadModuleScanCsvTemplate() {
            const sample = [
              { Modules: 'ROWTAG-40', Broken: 'F01230801318934', Spares: 'F01231001208745' },
              { Modules: 'F0123100100001', Broken: '', Spares: '' },
              { Modules: 'F0123100100002', Broken: '', Spares: '' },
              { Modules: 'ROWTAG-41', Broken: '', Spares: '' },
              { Modules: 'F0123100100101', Broken: '', Spares: '' },
            ];
            downloadCSV('module-scan-template.csv', toCSV(sample, ['Modules', 'Broken', 'Spares']));
          }
          function triggerModuleScanCsvInput() { document.getElementById('moduleScanCsvInput').click(); }
          function handleModuleScanCsvSelect(event) {
            const file = event.target.files[0]; if (!file) return;
            // A big field-export CSV (thousands of lines) still parses in
            // well under a second, but with no visual change between
            // picking the file and the preview appearing it can look like
            // nothing happened - show a brief "Reading..." state so a tap
            // on a slow phone doesn't get mistaken for a no-op and retried.
            state.moduleScanCsvParsing = true;
            state.moduleScanCsvPreview = null;
            render();
            const reader = new FileReader();
            reader.onload = function(e) {
              const parsed = parseModuleScanCsvText(String(e.target.result || ''));
              state.moduleScanCsvParsing = false;
              state.moduleScanCsvPreview = Object.assign({ fileName: file.name }, parsed);
              render();
            };
            reader.onerror = function() {
              state.moduleScanCsvParsing = false;
              state.moduleScanCsvPreview = { fileName: file.name, rows: [], spares: [], broken: [], totalModules: 0, warnings: ['Couldn\\'t read that file.'] };
              render();
            };
            reader.readAsText(file);
            event.target.value = '';
          }
          function cancelModuleScanCsvImport() { state.moduleScanCsvPreview = null; render(); }
          async function confirmModuleScanCsvImport() {
            const preview = state.moduleScanCsvPreview;
            if (!preview) return;
            state.moduleScanCsvSubmitting = true; render();
            try {
              const res = await fetch('/api/module-scan-import', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectId: state.currentProject.id, rows: preview.rows, spares: preview.spares, broken: preview.broken }),
              });
              const data = await res.json();
              if (res.ok) {
                state.moduleScanCsvPreview = null;
                state.moduleScanCsvResult = data;
                await Promise.all([loadModuleRows(), loadModuleSpares(), loadModuleBroken()]);
              } else {
                alert(data.error || 'Failed to import the module scan data.');
              }
            } catch (e) {
              console.error('Module scan import error:', e);
              alert('Failed to import the module scan data.');
            } finally {
              state.moduleScanCsvSubmitting = false; render();
            }
          }

          // PILE QA/QC BULK IMPORT - takes a field master sheet (pile id,
          // predrilled depth, stickup height, post angle N/S + E/W, drive
          // time, refusal Y/N, final-interval length, comments - the shape
          // of a typical pile-driving QA/QC log) and maps it into the
          // existing Inspection and Refusal tables, one row per pile,
          // instead of keying 1000+ piles through the single-pile
          // Inspect/Log Refusal forms by hand. Column format matches
          // Hogan's field sheet; reused CSV helpers (parseCsvLine) from the
          // Pile Layout importer above.
          //
          // Pile ID accepts either "R<row>P<pile>" (the field sheet's own
          // format, e.g. "R12P5") or this app's own "row-pile" format
          // (e.g. "12-5") - either way it's normalized to "row-pile" before
          // being sent, since that's what Inspection/Refusal/Pile all key
          // on (see parsePileId in the API routes).
          //
          // Post angle readings are the field crew's raw gauge reading in
          // degrees, where 90 = perfectly plumb - NOT the plumbNS/plumbEW
          // fields' own convention, which is degrees OF DEVIATION from
          // plumb (0 = perfectly plumb; see the demo-data generator near
          // the top of this file for the 0-2=pass/2-4=fail range that
          // convention assumes). Converted here as plumb = |90 - reading|.
          function qaqcParsePileId(raw) {
            const s = String(raw || '').trim();
            let m = s.match(/^R(\\d+)P(\\d+)$/i);
            if (m) return { row: parseInt(m[1], 10), pile: parseInt(m[2], 10) };
            m = s.match(/^(\\d+)-(\\d+)$/);
            if (m) return { row: parseInt(m[1], 10), pile: parseInt(m[2], 10) };
            return null;
          }
          function qaqcInferReason(comments) {
            const c = (comments || '').toLowerCase();
            if (c.indexOf('bedrock') !== -1) return 'bedrock';
            if (c.indexOf('cobble') !== -1) return 'cobble';
            if (c.indexOf('obstruction') !== -1) return 'obstruction';
            return 'other';
          }
          function qaqcParseTwist(comments) {
            const m = String(comments || '').match(/twist[-\\s]*(\\d+(?:\\.\\d+)?)[-\\s]*deg/i);
            return m ? parseFloat(m[1]) : null;
          }
          function parseQaqcCsvText(text) {
            const lines = text.split(/\\r?\\n/).filter(function(l) { return l.trim().length > 0; });
            if (lines.length < 2) return { rows: [], warnings: ['The file needs a header row plus at least one data row.'], skippedCount: 0 };
            const header = parseCsvLine(lines[0]).map(function(h) { return h.trim().toLowerCase(); });
            const idx = {};
            header.forEach(function(h, i) { idx[h] = i; });
            if (idx.pileid === undefined) {
              return { rows: [], warnings: ['The CSV must include a "pileId" column.'], skippedCount: 0 };
            }
            const rows = []; const warnings = []; let skippedCount = 0;
            for (let li = 1; li < lines.length; li++) {
              const cells = parseCsvLine(lines[li]);
              const get = function(key) { return idx[key] !== undefined ? (cells[idx[key]] || '').trim() : ''; };
              const parsedId = qaqcParsePileId(get('pileid'));
              if (!parsedId) { warnings.push('Line ' + (li + 1) + ': "' + get('pileid') + '" isn\\'t a recognized pile id (expected R<row>P<pile> or row-pile) - skipped.'); skippedCount++; continue; }
              const num = function(key) { const v = get(key); if (v === '') return null; const f = parseFloat(v); return isNaN(f) ? null : f; };
              const predrilledDepthFt = num('predrilleddepthft');
              const stickupHeightIn = num('stickupheightin');
              const postAngleNS = num('postanglens');
              const postAngleEW = num('postangleew');
              const plumbNS = postAngleNS !== null ? Math.round(Math.abs(90 - postAngleNS) * 10) / 10 : null;
              const plumbEW = postAngleEW !== null ? Math.round(Math.abs(90 - postAngleEW) * 10) / 10 : null;
              const driveTime = get('drivetime') || null;
              const refusalRaw = get('refusalyn').toUpperCase();
              const isRefusal = refusalRaw === 'Y' || refusalRaw === 'YES';
              const finalIntervalIn = num('finalintervalin');
              const comments = get('comments') || '';
              const twistDeg = qaqcParseTwist(comments);
              const reason = isRefusal ? qaqcInferReason(comments) : null;
              const noteParts = [];
              if (comments) noteParts.push(comments);
              if (driveTime) noteParts.push('Drive time: ' + driveTime);
              if (predrilledDepthFt !== null) noteParts.push('Predrilled depth: ' + predrilledDepthFt + ' ft');
              const inspectionNotes = noteParts.join(' \\u2014 ') || null;
              // Refusal piles don't get an Inspection record (see the
              // import route) - these readings have no structured column
              // of their own on a Refusal, so fold them into its notes
              // here rather than silently dropping them.
              const refusalNoteParts = noteParts.slice();
              if (stickupHeightIn !== null) refusalNoteParts.push('Stickup: ' + stickupHeightIn + ' in');
              if (plumbNS !== null) refusalNoteParts.push('Plumb N-S: ' + plumbNS + '\\u00b0');
              if (plumbEW !== null) refusalNoteParts.push('Plumb E-W: ' + plumbEW + '\\u00b0');
              if (finalIntervalIn !== null) refusalNoteParts.push('Final interval: ' + finalIntervalIn + ' in');
              const refusalNotes = refusalNoteParts.join(' \\u2014 ') || null;
              rows.push({
                pileId: parsedId.row + '-' + parsedId.pile, row: parsedId.row, pile: parsedId.pile,
                sourcePileId: get('pileid'), stickupHeightIn: stickupHeightIn, plumbNS: plumbNS, plumbEW: plumbEW,
                twistDeg: twistDeg, inspectionNotes: inspectionNotes,
                isRefusal: isRefusal, reason: reason, finalIntervalIn: finalIntervalIn, refusalNotes: refusalNotes,
              });
            }
            return { rows: rows, warnings: warnings, skippedCount: skippedCount };
          }
          function downloadQaqcCsvTemplate() {
            const rows = [
              { pileId: 'R1P1', predrilledDepthFt: '', stickupHeightIn: 70.5, postAngleNS: 89.6, postAngleEW: 89.5, driveTime: '4:17', refusalYN: 'Y', finalIntervalIn: 157, comments: 'Obstruction' },
              { pileId: 'R1P2', predrilledDepthFt: '', stickupHeightIn: '', postAngleNS: 89.3, postAngleEW: 89.8, driveTime: '13:00', refusalYN: 'N', finalIntervalIn: '', comments: '' },
            ];
            downloadCSV('pile-qaqc-template.csv', toCSV(rows, ['pileId', 'predrilledDepthFt', 'stickupHeightIn', 'postAngleNS', 'postAngleEW', 'driveTime', 'refusalYN', 'finalIntervalIn', 'comments']));
          }
          function triggerQaqcCsvInput() { document.getElementById('qaqcCsvInput').click(); }
          function handleQaqcCsvSelect(event) {
            const file = event.target.files[0]; if (!file) return;
            const reader = new FileReader();
            reader.onload = function(e) {
              const parsed = parseQaqcCsvText(String(e.target.result || ''));
              state.qaqcCsvPreview = Object.assign({ fileName: file.name }, parsed);
              state.qaqcImportResult = null;
              render();
            };
            reader.readAsText(file);
            event.target.value = '';
          }
          function cancelQaqcImport() { state.qaqcCsvPreview = null; render(); }
          function toggleQaqcOverwrite() { state.qaqcOverwriteExisting = !state.qaqcOverwriteExisting; render(); }
          async function confirmQaqcImport() {
            const preview = state.qaqcCsvPreview;
            if (!preview || !preview.rows || preview.rows.length === 0) return;
            try {
              const res = await fetch('/api/pile-qaqc-import', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectId: state.currentProject.id, records: preview.rows, overwriteExisting: state.qaqcOverwriteExisting }),
              });
              const data = await res.json().catch(function() { return {}; });
              if (res.ok) {
                state.qaqcCsvPreview = null;
                state.qaqcImportResult = data;
                await Promise.all([loadPiles(), loadInspections(), loadRefusals()]);
                syncProjectPileMode(data.pilesCreated > 0 ? 'custom' : state.currentProject.pileLayoutMode);
                render();
              } else {
                alert(data.error || 'Failed to import QA/QC data.');
              }
            } catch (e) { console.error('QA/QC import error:', e); alert('Failed to import QA/QC data.'); }
          }

          // Undo for a QA/QC import that turned out wrong (e.g. the file's
          // row numbers didn't match this project's real pile layout) -
          // see /api/pile-qaqc-import/revert. There's no "which import"
          // tracking, so this works off a lookback window: check how many
          // Inspection/Refusal/Pile rows were written in the last N hours
          // (no mutation), show that to the admin, and only delete that
          // exact window if they confirm. Deliberately two steps, not one
          // button - this can't be undone once run.
          async function checkQaqcRevert() {
            hapticFeedback();
            const hours = parseInt(document.getElementById('qaqcRevertHours')?.value, 10) || 2;
            const projectId = state.currentProject?.id || 'proj_001';
            const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
            const until = new Date().toISOString();
            try {
              const res = await fetch('/api/pile-qaqc-import/revert?projectId=' + encodeURIComponent(projectId) + '&since=' + encodeURIComponent(since) + '&until=' + encodeURIComponent(until));
              const data = await res.json().catch(function() { return {}; });
              if (!res.ok) { alert(data.error || 'Failed to check for a recent import.'); return; }
              state.qaqcRevertPreview = Object.assign({}, data, { since: since, until: until, hours: hours });
              render();
            } catch (e) { console.error('Check QA/QC revert error:', e); alert('Failed to check for a recent import.'); }
          }
          function cancelQaqcRevert() { state.qaqcRevertPreview = null; render(); }
          async function confirmQaqcRevert() {
            const preview = state.qaqcRevertPreview;
            if (!preview) return;
            const total = preview.inspectionsToDelete + preview.refusalsToDelete + preview.pilesToDelete;
            if (total === 0) { alert('Nothing to undo in that window.'); return; }
            if (!confirm('Permanently delete ' + preview.inspectionsToDelete + ' inspection(s), ' + preview.refusalsToDelete + ' refusal(s) and ' + preview.pilesToDelete + ' pile layout row(s) added in the last ' + preview.hours + ' hour(s)?\\n\\nThis cannot be undone.')) return;
            hapticFeedback();
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/pile-qaqc-import/revert?projectId=' + encodeURIComponent(projectId) + '&since=' + encodeURIComponent(preview.since) + '&until=' + encodeURIComponent(preview.until), { method: 'DELETE' });
              const data = await res.json().catch(function() { return {}; });
              if (!res.ok) { alert(data.error || 'Failed to undo.'); return; }
              // loadInspections()/loadRefusals() only MERGE in rows that
              // aren't already in local state - they don't drop ones that
              // were just deleted server-side, so stale red/orange cells
              // would linger on the Pile Map until this reloads fresh.
              alert('Undo complete: removed ' + data.deletedInspections + ' inspection(s), ' + data.deletedRefusals + ' refusal(s), ' + data.deletedPiles + ' pile row(s).');
              window.location.reload();
            } catch (e) { console.error('Confirm QA/QC revert error:', e); alert('Failed to undo. Please try again.'); }
          }

          // Preview-then-apply for /api/refusals/recompute-target-depth -
          // same two-step shape as the QA/QC revert above (no mutation
          // until the user sees the counts and confirms), but this one
          // corrects values toward the truth rather than deleting
          // anything, so it's manager+ rather than admin-only.
          async function checkTargetDepthRecompute() {
            hapticFeedback();
            const projectId = state.currentProject?.id;
            if (!projectId) return;
            try {
              const res = await fetch('/api/refusals/recompute-target-depth?projectId=' + encodeURIComponent(projectId));
              const data = await res.json().catch(function() { return {}; });
              if (!res.ok) { state.targetDepthRecomputePreview = { error: data.error || 'Failed to check target depths.' }; render(); return; }
              state.targetDepthRecomputePreview = data;
              render();
            } catch (e) { console.error('Check target depth recompute error:', e); state.targetDepthRecomputePreview = { error: 'Failed to check target depths.' }; render(); }
          }
          function cancelTargetDepthRecompute() { state.targetDepthRecomputePreview = null; render(); }
          async function confirmTargetDepthRecompute() {
            const preview = state.targetDepthRecomputePreview;
            if (!preview || !preview.wouldChange) return;
            hapticFeedback();
            try {
              const projectId = state.currentProject?.id;
              const res = await fetch('/api/refusals/recompute-target-depth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectId }),
              });
              const data = await res.json().catch(function() { return {}; });
              if (!res.ok) { alert(data.error || 'Failed to apply.'); return; }
              alert('Updated target depth on ' + data.updated + ' refusal(s).');
              state.targetDepthRecomputePreview = null;
              await loadRefusals();
              render();
            } catch (e) { console.error('Confirm target depth recompute error:', e); alert('Failed to apply. Please try again.'); }
          }

          function openPileModal(pileId) {
            if (pileId) {
              const p = state.piles.find(function(x) { return x.pileId === pileId; });
              state.editingPile = p ? Object.assign({}, p) : null;
            } else {
              const maxRow = state.piles.reduce(function(m, x) { return Math.max(m, x.row); }, 0);
              state.editingPile = { pileId: null, row: maxRow || 1, position: 1, zone: '', pileType: '', color: '', skip: false, lat: '', lng: '', notes: '' };
            }
            render();
          }
          function closePileEditModal() { state.editingPile = null; render(); }
          async function savePileEditModal() {
            const p = state.editingPile; if (!p) return;
            const row = parseInt(p.row, 10); const position = parseInt(p.position, 10);
            if (!row || !position) { alert('Row and position are required.'); return; }
            const payload = {
              pileId: p.pileId || undefined, row: row, position: position,
              zone: p.zone || null, pileType: p.pileType || null, color: p.color || null,
              skip: !!p.skip,
              lat: (p.lat !== '' && p.lat != null) ? parseFloat(p.lat) : null,
              lng: (p.lng !== '' && p.lng != null) ? parseFloat(p.lng) : null,
              notes: p.notes || null,
            };
            try {
              const res = await fetch('/api/piles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectId: state.currentProject.id, piles: [payload] }),
              });
              if (res.ok) {
                await loadPiles();
                syncProjectPileMode('custom');
                closePileEditModal();
              } else {
                const err = await res.json().catch(function() { return {}; });
                alert(err.error || 'Failed to save the pile.');
              }
            } catch (e) { console.error('Save pile error:', e); alert('Failed to save the pile.'); }
          }
          async function deletePileRow(pileId) {
            if (!confirm('Remove pile ' + pileId + ' from the layout?')) return;
            try {
              const res = await fetch('/api/piles?projectId=' + state.currentProject.id + '&pileId=' + encodeURIComponent(pileId), { method: 'DELETE' });
              if (res.ok) { await loadPiles(); syncProjectPileMode('custom'); render(); }
              else { const err = await res.json().catch(function() { return {}; }); alert(err.error || 'Failed to delete the pile.'); }
            } catch (e) { console.error('Delete pile error:', e); alert('Failed to delete the pile.'); }
          }
          async function clearCustomLayout() {
            if (!confirm('Clear the entire custom pile layout for this project and revert to the standard grid? This cannot be undone.')) return;
            try {
              const res = await fetch('/api/piles?projectId=' + state.currentProject.id + '&clearAll=true', { method: 'DELETE' });
              if (res.ok) { state.piles = []; syncProjectPileMode('grid'); render(); }
              else { const err = await res.json().catch(function() { return {}; }); alert(err.error || 'Failed to clear the layout.'); }
            } catch (e) { console.error('Clear layout error:', e); alert('Failed to clear the layout.'); }
          }

          function renderPileEditModal(typeOptions) {
            const p = state.editingPile;
            if (!p) return '';
            const title = p.pileId ? 'Edit Pile ' + p.pileId : 'Add Pile';
            return '<div class="fixed inset-0 z-50 overflow-y-auto modal-backdrop">' +
              '<div class="min-h-full flex items-center justify-center p-4" onclick="if(event.target === this) closePileEditModal()">' +
                '<div class="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md my-8">' +
                  '<div class="flex items-center justify-between mb-6"><h3 class="font-display font-semibold text-white text-lg">' + title + '</h3><button onclick="closePileEditModal()" class="p-2 hover:bg-slate-800 rounded-lg text-slate-400">' + icon('x', 'w-5 h-5') + '</button></div>' +
                  '<div class="space-y-4">' +
                    '<div class="grid grid-cols-2 gap-3">' +
                      '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Row</label><input type="number" value="' + (p.row ?? '') + '" oninput="state.editingPile.row=this.value" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                      '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Position in Row</label><input type="number" value="' + (p.position ?? '') + '" oninput="state.editingPile.position=this.value" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                    '</div>' +
                    '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Zone (optional)</label><input type="text" value="' + (p.zone || '') + '" oninput="state.editingPile.zone=this.value" placeholder="e.g. Zone A" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                    '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Pile Type</label><select onchange="state.editingPile.pileType=this.value" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white">' +
                      '<option value="">Not set</option>' +
                      typeOptions.map(function(t) { return '<option value="' + t.id + '" ' + (p.pileType === t.id ? 'selected' : '') + '>' + (t.label || t.profile || 'Type') + '</option>'; }).join('') +
                    '</select></div>' +
                    '<div class="grid grid-cols-2 gap-3">' +
                      '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Color (vendor plan)</label><input type="text" value="' + (p.color || '') + '" oninput="state.editingPile.color=this.value" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                      '<div class="flex items-end pb-3"><label class="flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" ' + (p.skip ? 'checked' : '') + ' onchange="state.editingPile.skip=this.checked" class="w-4 h-4"> Gap / obstacle (no pile here)</label></div>' +
                    '</div>' +
                    '<div class="grid grid-cols-2 gap-3">' +
                      '<div><input type="number" step="any" value="' + (p.lat ?? '') + '" oninput="state.editingPile.lat=this.value" placeholder="Latitude" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                      '<div><input type="number" step="any" value="' + (p.lng ?? '') + '" oninput="state.editingPile.lng=this.value" placeholder="Longitude" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                    '</div>' +
                    '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Notes</label><textarea oninput="state.editingPile.notes=this.value" rows="2" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white">' + (p.notes || '') + '</textarea></div>' +
                  '</div>' +
                  '<div class="flex gap-3 mt-6">' +
                    '<button onclick="closePileEditModal()" class="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg font-medium">Cancel</button>' +
                    '<button onclick="savePileEditModal()" class="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-semibold">Save</button>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>';
          }

          function renderPileLayoutSettings() {
            const project = state.currentProject;
            const isCustom = project?.pileLayoutMode === 'custom';
            const canEdit = hasRole('manager');
            const canClear = hasRole('admin');
            const activeProfile = state.rackingProfiles.find(function(r) { return r.id === project?.rackingProfileId; });
            const typeOptions = (activeProfile && activeProfile.pileTypeSpecs) || [];
            const typeLabels = {};
            typeOptions.forEach(function(t) { typeLabels[t.id] = t.label || t.profile || 'Type'; });

            const statusBanner = '<div class="card rounded-xl p-4 flex items-center gap-3">' +
              '<div class="w-10 h-10 rounded-full ' + (isCustom ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-700/50 text-slate-400') + ' flex items-center justify-center">' + icon(isCustom ? 'layout-grid' : 'grid-3x3', 'w-5 h-5') + '</div>' +
              '<div class="flex-1"><p class="text-sm font-semibold text-white">' + (isCustom ? 'Custom layout' : 'Standard grid') + '</p>' +
              '<p class="text-xs text-slate-400">' + (isCustom ? state.piles.filter(function(p) { return !p.skip; }).length + ' piles across ' + (project.totalRows || 0) + ' rows, imported or entered manually.' : 'Procedural ' + (project?.totalRows || 0) + ' x ' + (project?.pilesPerRow || 0) + ' rectangle - the default until a CSV is imported or a pile is added below.') + '</p></div>' +
              '</div>';

            // Standard Grid - the other half of the "custom layout OR a
            // generic rectangle" choice this tab now owns outright. Rows x
            // Piles/Row used to live in the Edit Project modal, where
            // saving ANY project field could silently recompute totalPiles
            // from whatever was sitting in those two boxes (how Hogan's
            // dashboard ended up at 5120/721 - see the Edit Project modal's
            // comment). Moving it here means it only ever changes when
            // someone's deliberately choosing a grid shape, not as a side
            // effect of renaming a project. Gated off while isCustom - this
            // builds a project's whole pile set procedurally, which makes
            // no sense once there's a real per-pile layout on file; Clear
            // Custom Layout in the Danger Zone below is the deliberate way
            // back out of custom mode first.
            const gridCard = !canEdit ? '' : '<div class="card rounded-xl p-4 space-y-3">' +
              '<h3 class="font-display font-semibold text-white text-sm">Standard Grid</h3>' +
              (isCustom ?
                '<p class="text-xs text-slate-400">This project has a real per-pile layout on file, so it isn\\'t built from a generic rows x piles/row rectangle. Use Clear Custom Layout below first if you want to switch it back to a procedural grid.</p>' +
                '<button onclick="recomputePileStats()" class="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1.5">' + icon('refresh-cw', 'w-3.5 h-3.5') + ' Resync Total Piles/Rows from layout</button>' +
                '<p class="text-xs text-slate-500">Recomputes Total Piles and Rows from the ' + state.piles.filter(function(p) { return !p.skip; }).length + ' real piles below - use this if those numbers ever look wrong for this project.</p>' :
                '<p class="text-xs text-slate-400">No real per-pile layout yet - the Pile Map is a procedural rectangle of this shape. Changing it here updates Total Piles to match (rows x piles/row).</p>' +
                '<div class="grid grid-cols-2 gap-3">' +
                  '<div><label class="text-xs text-slate-400 mb-1.5 block">Rows</label>' +
                  '<input type="number" id="gridRows" value="' + (project?.totalRows || 50) + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                  '<div><label class="text-xs text-slate-400 mb-1.5 block">Piles/Row</label>' +
                  '<input type="number" id="gridPilesPerRow" value="' + (project?.pilesPerRow || 30) + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                '</div>' +
                '<button onclick="applyStandardGridLayout()" class="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1.5">' + icon('grid-3x3', 'w-3.5 h-3.5') + ' Apply Grid Layout</button>'
              ) +
              '</div>';

            const preview = state.pileCsvPreview;
            const importCard = !canEdit ? '' : '<div class="card rounded-xl p-4 space-y-3">' +
              '<div class="flex items-center justify-between"><h3 class="font-display font-semibold text-white text-sm">Import from CSV</h3>' +
              '<button onclick="downloadPileCsvTemplate()" class="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1">' + icon('download', 'w-3.5 h-3.5') + ' Download template</button></div>' +
              '<p class="text-xs text-slate-400">Columns: row, position, zone, pileType, color, skip, lat, lng, notes, pileId. Only row and position are required - pileType is matched by label against ' + (activeProfile ? '"' + activeProfile.name + '"' : 'the project\\'s racking profile') + '; mark a gap or obstacle with skip=true.</p>' +
              '<input type="file" id="pileCsvInput" accept=".csv,text/csv" class="hidden" onchange="handlePileCsvSelect(event)">' +
              '<button onclick="triggerPileCsvInput()" class="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1.5">' + icon('upload', 'w-3.5 h-3.5') + ' Choose CSV file</button>' +
              (preview ? (
                '<div class="border-t border-slate-700/50 pt-3 space-y-2">' +
                '<p class="text-xs text-slate-400"><span class="text-white font-medium">' + preview.fileName + '</span> - ' + preview.rows.length + ' pile' + (preview.rows.length === 1 ? '' : 's') + ' ready to import' + (preview.warnings.length > 0 ? ', ' + preview.warnings.length + ' warning' + (preview.warnings.length === 1 ? '' : 's') : '') + '.</p>' +
                (preview.warnings.length > 0 ? '<div class="max-h-28 overflow-y-auto space-y-1">' + preview.warnings.slice(0, 15).map(function(w) { return '<p class="text-xs text-amber-400/90">' + w + '</p>'; }).join('') + (preview.warnings.length > 15 ? '<p class="text-xs text-slate-400">+ ' + (preview.warnings.length - 15) + ' more</p>' : '') + '</div>' : '') +
                (preview.rows.length > 0 ? '<div class="max-h-40 overflow-y-auto rounded-lg border border-slate-700/50"><table class="w-full text-xs"><thead class="bg-slate-800/70 text-slate-400"><tr><th class="text-left px-2 py-1.5">Pile</th><th class="text-left px-2 py-1.5">Zone</th><th class="text-left px-2 py-1.5">Type</th><th class="text-left px-2 py-1.5">Skip</th></tr></thead><tbody>' +
                  preview.rows.slice(0, 25).map(function(r) { return '<tr class="border-t border-slate-800"><td class="px-2 py-1 text-slate-300">' + r.pileId + '</td><td class="px-2 py-1 text-slate-400">' + (r.zone || '-') + '</td><td class="px-2 py-1 text-slate-400">' + (r.pileType ? (typeLabels[r.pileType] || r.pileType) : (r.typeLabelRaw || '-')) + '</td><td class="px-2 py-1 text-slate-400">' + (r.skip ? 'Yes' : '') + '</td></tr>'; }).join('') +
                '</tbody></table>' + (preview.rows.length > 25 ? '<p class="text-xs text-slate-400 px-2 py-1.5">+ ' + (preview.rows.length - 25) + ' more row' + (preview.rows.length - 25 === 1 ? '' : 's') + ' not shown</p>' : '') + '</div>' : '') +
                '<div class="flex gap-2 pt-1">' +
                  '<button onclick="cancelPileCsvImport()" class="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-sm font-medium">Cancel</button>' +
                  (preview.rows.length > 0 ? '<button onclick="confirmPileCsvImport()" class="flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg text-sm font-semibold">Import ' + preview.rows.length + ' pile' + (preview.rows.length === 1 ? '' : 's') + '</button>' : '') +
                '</div>' +
                '</div>'
              ) : '') +
              '</div>';

            const byRow = {};
            state.piles.forEach(function(p) { (byRow[p.row] = byRow[p.row] || []).push(p); });
            const rowNums = Object.keys(byRow).map(Number).sort(function(a, b) { return a - b; });
            const manualCard = !canEdit ? '' : '<div class="card rounded-xl p-4 space-y-3">' +
              '<div class="flex items-center justify-between"><h3 class="font-display font-semibold text-white text-sm">Piles (' + state.piles.length + ')</h3>' +
              '<button onclick="openPileModal(null)" class="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-medium text-xs flex items-center gap-1">' + icon('plus', 'w-3.5 h-3.5') + ' Add Pile</button></div>' +
              (state.piles.length === 0 ? '<p class="text-sm text-slate-400 text-center py-6">No custom piles yet. Import a CSV above or add piles one at a time.</p>' :
                '<div class="max-h-96 overflow-y-auto rounded-lg border border-slate-700/50"><table class="w-full text-xs"><thead class="bg-slate-800/70 text-slate-400 sticky top-0"><tr><th class="text-left px-2 py-1.5">Row</th><th class="text-left px-2 py-1.5">Pile</th><th class="text-left px-2 py-1.5">Zone</th><th class="text-left px-2 py-1.5">Type</th><th class="text-left px-2 py-1.5">Skip</th><th class="text-right px-2 py-1.5">Actions</th></tr></thead><tbody>' +
                rowNums.map(function(rowNum) {
                  return byRow[rowNum].sort(function(a, b) { return a.position - b.position; }).map(function(p) {
                    return '<tr class="border-t border-slate-800' + (p.skip ? ' opacity-50' : '') + '"><td class="px-2 py-1.5 text-slate-400">' + rowNum + '</td><td class="px-2 py-1.5 text-slate-200 font-mono">' + p.pileId + '</td><td class="px-2 py-1.5 text-slate-400">' + (p.zone || '-') + '</td><td class="px-2 py-1.5 text-slate-400">' + (p.pileType && typeLabels[p.pileType] ? typeLabels[p.pileType] : '-') + '</td><td class="px-2 py-1.5 text-slate-400">' + (p.skip ? 'Yes' : '') + '</td><td class="px-2 py-1.5 text-right"><button onclick="openPileModal(\\'' + p.pileId + '\\')" class="text-slate-400 hover:text-white p-1">' + icon('pencil', 'w-3.5 h-3.5') + '</button><button onclick="deletePileRow(\\'' + p.pileId + '\\')" class="text-red-400 hover:text-red-300 p-1">' + icon('trash-2', 'w-3.5 h-3.5') + '</button></td></tr>';
                  }).join('');
                }).join('')
              + '</tbody></table></div>') +
              '</div>';

            const remediationMethods = (function() { try { return JSON.parse(project?.remediationMethods || '[]'); } catch (e) { return []; } })();
            const remediationCard = !canEdit ? '' : '<div class="card rounded-xl p-4 space-y-3">' +
              '<h3 class="font-display font-semibold text-white text-sm">Refusal Remediation Methods</h3>' +
              '<p class="text-xs text-slate-400">Approved methods for closing out a refusal on this project (e.g. Cut &amp; Punch). Required when marking a refusal Resolved in the Refusals tab, so the Pile Map and as-built reports can show how each one was actually closed out, not just that it was.</p>' +
              (remediationMethods.length === 0 ? '<p class="text-sm text-slate-500 italic">No methods added yet.</p>' :
                '<div class="flex flex-wrap gap-2 items-start">' + remediationMethods.map(function(m, idx) {
                  const currentColor = remediationColorFor(m);
                  const pickerOpen = state.remediationColorPickerFor === idx;
                  const picker = !pickerOpen ? '' : '<div class="grid grid-cols-5 gap-1.5 bg-slate-900 border border-slate-700 rounded-lg p-2 mt-1 w-max">' +
                    REMEDIATION_SWATCHES.map(function(s, swatchIdx) {
                      const active = s.hex === currentColor;
                      return '<button onclick="setRemediationColor(' + idx + ', ' + swatchIdx + ')" title="' + s.name + '" class="w-5 h-5 rounded-full ' + (active ? 'ring-2 ring-offset-2 ring-offset-slate-900 ring-white' : 'opacity-70 hover:opacity-100') + '" style="background:' + s.hex + '"></button>';
                    }).join('') + '</div>';
                  return '<div class="flex flex-col">' +
                    '<span class="inline-flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-full pl-2.5 pr-1.5 py-1 text-xs text-slate-200">' +
                      '<button onclick="toggleRemediationColorPicker(' + idx + ')" title="Change color" class="w-2.5 h-2.5 rounded-full hover:ring-2 hover:ring-white/50" style="background:' + currentColor + '"></button>' +
                      escapeHtml(m) +
                      '<button onclick="removeRemediationMethod(' + idx + ')" class="text-slate-500 hover:text-red-400 p-0.5">' + icon('x', 'w-3 h-3') + '</button>' +
                    '</span>' + picker +
                  '</div>';
                }).join('') + '</div>' +
                (function() {
                  const warnings = remediationColorWarnings(project);
                  if (warnings.length === 0) return '';
                  return '<p class="text-xs text-amber-400/80">' + icon('alert-triangle', 'w-3 h-3') + ' Hard to tell apart at a glance: ' + warnings.map(function(w) { return escapeHtml(w.a) + ' / ' + escapeHtml(w.b); }).join(', ') + '. Click a dot above to pick a more distinct color.</p>';
                })()) +
              '<div class="flex gap-2"><input type="text" id="newRemediationMethod" placeholder="e.g. Drill &amp; Redrive" class="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"><button onclick="addRemediationMethod()" class="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-medium">Add</button></div>' +
              (hasRole('admin') && remediationMethods.length > 0 ? '<div class="border-t border-slate-700/50 pt-3 space-y-2">' +
                '<p class="text-xs text-slate-400">Already-resolved refusals from before this field existed only have their method typed into the resolution notes. ' + (state.remediationBackfillPreview ? '' : '<button onclick="previewRemediationBackfill()" class="text-amber-400 hover:text-amber-300 underline">Preview a one-time backfill</button> from those notes.') + '</p>' +
                (state.remediationBackfillPreview ? (
                  '<div class="bg-slate-900/60 border border-amber-500/40 rounded-lg p-3 space-y-1.5">' +
                    '<p class="text-xs text-slate-300">Of ' + state.remediationBackfillPreview.total + ' resolved refusal(s) with no method on file:</p>' +
                    Object.keys(state.remediationBackfillPreview.matches).map(function(m) {
                      const n = state.remediationBackfillPreview.matches[m].length;
                      return n > 0 ? '<p class="text-xs text-slate-400">&bull; ' + n + ' match' + (n === 1 ? '' : 'es') + ' "' + escapeHtml(m) + '"</p>' : '';
                    }).join('') +
                    (state.remediationBackfillPreview.unmatched.length > 0 ? '<p class="text-xs text-amber-400">&bull; ' + state.remediationBackfillPreview.unmatched.length + ' unmatched - left for manual tagging: ' + state.remediationBackfillPreview.unmatched.slice(0, 8).map(function(id) { return escapeHtml(id); }).join(', ') + (state.remediationBackfillPreview.unmatched.length > 8 ? ' (+' + (state.remediationBackfillPreview.unmatched.length - 8) + ' more)' : '') + '</p>' : '') +
                    '<div class="flex gap-2 pt-1"><button onclick="applyRemediationBackfill()" class="flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg text-xs font-bold">Apply backfill</button><button onclick="cancelRemediationBackfillPreview()" class="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-xs">Cancel</button></div>' +
                  '</div>'
                ) : '') +
              '</div>' : '') +
              '</div>';

            const dangerCard = (canClear && isCustom) ? '<div class="card rounded-xl p-4 border-red-500/30 space-y-2">' +
              '<h3 class="font-display font-semibold text-red-400 text-sm">Danger Zone</h3>' +
              '<p class="text-xs text-slate-400">Deletes every custom pile record for this project and reverts the Pile Map back to the standard procedural grid.</p>' +
              '<button onclick="clearCustomLayout()" class="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-medium flex items-center gap-1.5">' + icon('trash-2', 'w-3.5 h-3.5') + ' Clear custom layout</button>' +
              '</div>' : '';

            return '<div class="space-y-4 max-w-3xl">' +
              '<p class="text-sm text-slate-400">Import or edit the real pile-by-pile layout so the Pile Map and QC tolerances follow the actual site, gaps included - or use Standard Grid below for a project with no real layout yet.</p>' +
              statusBanner + remediationCard + gridCard + importCard + manualCard + dangerCard +
              renderPileEditModal(typeOptions) +
            '</div>';
          }

          // Applies a procedural Rows x Piles/Row rectangle to a project
          // that doesn't have a real per-pile layout on file. Sends the
          // full current project back (not just the two changed fields) -
          // /api/settings's project-update path has no "leave everything
          // else alone" fallback for a partial payload (totalTables/
          // totalModules in particular default to 0 when absent), the same
          // reason the Edit Project modal always sends every field it owns.
          // REMEDIATION METHODS - per-project approved list of ways a
          // refusal gets closed out (Cut & Punch, Drill & Redrive, etc.),
          // managed here and required when resolving a refusal in the
          // Refusals tab. Stored as a plain JSON string array on the
          // project, same pattern as RackingProfile.pileTypeSpecs.
          function remediationMethodsFor(project) {
            try { return JSON.parse((project && project.remediationMethods) || '[]'); } catch (e) { return []; }
          }
          async function saveRemediationMethods(methods) {
            const project = state.currentProject;
            if (!project) return;
            const prev = project.remediationMethods;
            project.remediationMethods = JSON.stringify(methods);
            render();
            try {
              const response = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'project', companyId: state.companyId, data: { id: project.id, remediationMethods: JSON.stringify(methods) } })
              });
              if (!response.ok) {
                const err = await response.json().catch(function() { return {}; });
                showToast(err.error || 'Failed to save remediation methods.', 'error');
                project.remediationMethods = prev;
                render();
              }
            } catch (e) {
              console.error('Save remediation methods error:', e);
              showToast('Failed to save remediation methods - check your connection.', 'error');
              project.remediationMethods = prev;
              render();
            }
          }
          function addRemediationMethod() {
            const input = document.getElementById('newRemediationMethod');
            const value = (input?.value || '').trim();
            if (!value) return;
            const methods = remediationMethodsFor(state.currentProject);
            if (methods.some(function(m) { return m.toLowerCase() === value.toLowerCase(); })) {
              showToast('That method is already on the list.', 'error');
              return;
            }
            methods.push(value);
            saveRemediationMethods(methods);
          }
          function removeRemediationMethod(idx) {
            const methods = remediationMethodsFor(state.currentProject);
            methods.splice(idx, 1);
            saveRemediationMethods(methods);
          }
          // Per-method swatch override (see REMEDIATION_SWATCHES /
          // remediationColorFor above). Stored separately from the methods
          // list itself so reordering or renaming methods doesn't disturb
          // a color someone deliberately picked. Both take the method's
          // INDEX in the project's methods list rather than its label, so
          // the onclick markup never has to escape arbitrary method text
          // into a JS string (same reasoning as removeRemediationMethod(idx)
          // above).
          function toggleRemediationColorPicker(idx) {
            state.remediationColorPickerFor = state.remediationColorPickerFor === idx ? null : idx;
            render();
          }
          async function setRemediationColor(idx, swatchIdx) {
            const project = state.currentProject;
            if (!project) return;
            const methods = remediationMethodsFor(project);
            const method = methods[idx];
            const swatch = REMEDIATION_SWATCHES[swatchIdx];
            if (!method || !swatch) return;
            const prev = project.remediationColors;
            const overrides = remediationColorOverridesFor(project);
            overrides[method] = swatch.hex;
            project.remediationColors = JSON.stringify(overrides);
            state.remediationColorPickerFor = null;
            render();
            try {
              const response = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'project', companyId: state.companyId, data: { id: project.id, remediationColors: project.remediationColors } })
              });
              if (!response.ok) {
                const err = await response.json().catch(function() { return {}; });
                showToast(err.error || 'Failed to save that color.', 'error');
                project.remediationColors = prev;
                render();
              }
            } catch (e) {
              console.error('Save remediation color error:', e);
              showToast('Failed to save that color - check your connection.', 'error');
              project.remediationColors = prev;
              render();
            }
          }
          // One-time backfill for refusals that were marked Resolved
          // before this field existed, where the method actually used was
          // only ever typed as free text into resolutionNotes (e.g. Glen
          // resolving 400+ Hogan piles as "Cut & Punch" before there was
          // anywhere structured to put that). Never guesses: a refusal
          // only gets auto-tagged when its notes clearly name exactly ONE
          // of the project's configured methods (every significant word
          // in that method's label - "cut"/"punch", say - appears in the
          // notes); anything that matches zero or more than one method is
          // left for manual tagging via the normal resolve panel instead,
          // which already prefills the existing notes.
          function remediationMethodWords(label) {
            return String(label || '').toLowerCase().replace(/&/g, ' ').split(/[^a-z0-9]+/).filter(function(w) { return w && w !== 'and'; });
          }
          function matchRemediationMethod(notes, methods) {
            const normalized = String(notes || '').toLowerCase();
            const matches = methods.filter(function(m) {
              const words = remediationMethodWords(m);
              return words.length > 0 && words.every(function(w) { return normalized.indexOf(w) !== -1; });
            });
            return matches.length === 1 ? matches[0] : null;
          }
          function previewRemediationBackfill() {
            const methods = remediationMethodsFor(state.currentProject);
            if (methods.length === 0) { showToast('Add at least one remediation method above first.', 'error'); return; }
            const candidates = state.refusals.filter(function(r) { return r.status === 'resolved' && !r.remediationMethod; });
            const matches = {};
            methods.forEach(function(m) { matches[m] = []; });
            const unmatched = [];
            candidates.forEach(function(r) {
              const m = matchRemediationMethod(r.resolutionNotes, methods);
              if (m) matches[m].push(r.pileId); else unmatched.push(r.pileId);
            });
            state.remediationBackfillPreview = { matches: matches, unmatched: unmatched, total: candidates.length };
            render();
          }
          function cancelRemediationBackfillPreview() {
            state.remediationBackfillPreview = null;
            render();
          }
          async function applyRemediationBackfill() {
            const preview = state.remediationBackfillPreview;
            if (!preview) return;
            const matchedCount = preview.total - preview.unmatched.length;
            if (!confirm('Set the remediation method on ' + matchedCount + ' resolved refusal(s) based on their existing resolution notes? ' + preview.unmatched.length + ' unmatched pile(s) will be left alone for you to tag manually.')) return;
            const projectId = state.currentProject?.id;
            let okCount = 0, failCount = 0;
            for (const method of Object.keys(preview.matches)) {
              for (const pileId of preview.matches[method]) {
                try {
                  const res = await fetch('/api/refusals', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ projectId: projectId, pileId: pileId, remediationMethod: method })
                  });
                  if (res.ok) {
                    okCount++;
                    const idx = state.refusals.findIndex(function(r) { return r.pileId === pileId; });
                    if (idx >= 0) state.refusals[idx] = Object.assign({}, state.refusals[idx], { remediationMethod: method });
                  } else {
                    failCount++;
                  }
                } catch (e) {
                  failCount++;
                }
              }
            }
            state.remediationBackfillPreview = null;
            render();
            showToast('Backfilled ' + okCount + ' refusal(s)' + (failCount > 0 ? ', ' + failCount + ' failed' : '') + '.', failCount > 0 ? 'error' : 'success');
          }
          async function applyStandardGridLayout() {
            const project = state.currentProject;
            if (!project) return;
            const totalRows = parseInt(document.getElementById('gridRows')?.value) || 50;
            const pilesPerRow = parseInt(document.getElementById('gridPilesPerRow')?.value) || 30;
            if (!confirm('Set this project to a ' + totalRows + ' x ' + pilesPerRow + ' grid (' + (totalRows * pilesPerRow) + ' piles)? This replaces the current Total Piles value.')) return;
            try {
              const response = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  type: 'project',
                  companyId: state.companyId,
                  data: {
                    id: project.id,
                    name: project.name,
                    location: project.location,
                    client: project.client,
                    projectManager: project.projectManager,
                    dailyTarget: project.dailyTarget,
                    totalTables: project.totalTables || 0,
                    totalModules: project.totalModules || 0,
                    rackingProfileId: project.rackingProfileId || null,
                    status: project.status,
                    latitude: project.latitude ?? null,
                    longitude: project.longitude ?? null,
                    totalRows: totalRows,
                    pilesPerRow: pilesPerRow,
                    pileLayoutMode: 'grid',
                  }
                })
              });
              if (response.ok) {
                await loadSettings();
                showToast('Grid layout applied - ' + (totalRows * pilesPerRow) + ' piles.', 'success');
              } else {
                const err = await response.json().catch(function() { return {}; });
                alert(err.error || 'Failed to apply grid layout. Please try again.');
              }
            } catch (e) {
              console.error('Apply grid layout error:', e);
              alert('Failed to apply grid layout. Please try again.');
            }
          }

          // Re-syncs totalPiles/totalRows on a custom-layout project from
          // the real Pile table - see /api/piles/recompute/route.ts. The
          // one recovery path left for a custom project whose cached
          // totals have drifted from its actual layout.
          async function recomputePileStats() {
            const project = state.currentProject;
            if (!project) return;
            try {
              const response = await fetch('/api/piles/recompute', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectId: project.id })
              });
              if (response.ok) {
                const result = await response.json();
                await loadSettings();
                showToast('Resynced - ' + result.totalPiles + ' piles across ' + result.totalRows + ' rows.', 'success');
              } else {
                const err = await response.json().catch(function() { return {}; });
                alert(err.error || 'Failed to resync. Please try again.');
              }
            } catch (e) {
              console.error('Resync pile stats error:', e);
              alert('Failed to resync. Please try again.');
            }
          }

          // MODULE ROWS SETTINGS - pre-building a project's expected rows
          // ahead of time, manual paste/type for now (see
          // claude/module-barcode-scanning-design.md), so Scan Mode's row
          // picker never has to create a row on the fly. Mirrors Pile
          // Layout's edit/delete gates (manager+ to add, admin to delete)
          // and its "never auto-create from field logging" lesson -
          // rows only ever come from here.
          function renderModuleRowSettings() {
            const canEdit = hasRole('manager');
            const canDelete = hasRole('admin');
            const rows = state.moduleRows.slice().sort(function(a, b) { return (a.rowId + '').localeCompare(b.rowId + '', undefined, { numeric: true }); });

            const statusBanner = '<div class="card rounded-xl p-4 flex items-center gap-3">' +
              '<div class="w-10 h-10 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center">' + icon('list-ordered', 'w-5 h-5') + '</div>' +
              '<div class="flex-1"><p class="text-sm font-semibold text-white">' + rows.length + ' row' + (rows.length === 1 ? '' : 's') + ' set up</p>' +
              '<p class="text-xs text-slate-400">These are exactly the rows that show up to pick from in Module Scan - no printed ROWTAG- tags needed anymore.</p></div>' +
              '</div>';

            const result = state.moduleRowBulkResult;
            const resultBanner = !result ? '' : '<div class="px-4 py-3 rounded-xl text-xs ' + (result.failed.length > 0 ? 'bg-amber-500/10 border border-amber-500/30 text-amber-300' : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300') + '">' +
              'Added ' + result.added + ', already existed ' + result.skipped +
              (result.failed.length > 0 ? ', failed: ' + result.failed.map(function(f) { return f.rowId + ' (' + f.error + ')'; }).join(', ') : '') +
              '.</div>';

            const addCard = !canEdit ? '' : '<div class="card rounded-xl p-4 space-y-3">' +
              '<h3 class="font-display font-semibold text-white text-sm">Add Rows</h3>' +
              '<p class="text-xs text-slate-400">Paste or type the row IDs for this project - one per line, or comma-separated. Whatever format the project\\'s own tags/drawing use (plain numbers, N-1/S-28, anything else) - same free-text identity as before, just entered here instead of scanned. Add an expected module count with a colon (e.g. <span class="font-mono">40:32</span>) to see "scanned / expected" and flag incomplete rows at a glance - leave it off and add it later if you don\\'t know it yet.</p>' +
              '<textarea id="moduleRowBulkTextarea" oninput="state.moduleRowBulkInput=this.value" placeholder="40:32\\n41:32\\n42\\n43:28" rows="4" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm font-mono">' + (state.moduleRowBulkInput || '') + '</textarea>' +
              resultBanner +
              '<button onclick="submitModuleRowBulkAdd()" ' + (state.moduleRowBulkSubmitting ? 'disabled' : '') + ' class="px-4 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black rounded-lg font-medium text-sm flex items-center gap-2">' + (state.moduleRowBulkSubmitting ? (icon('loader-2', 'w-4 h-4 animate-spin') + ' Adding...') : (icon('plus', 'w-4 h-4') + ' Add Rows')) + '</button>' +
              '</div>';

            const csvPreview = state.moduleScanCsvPreview;
            const csvResult = state.moduleScanCsvResult;
            const csvResultBanner = !csvResult ? '' : (function() {
              const skippedTotal = csvResult.slotsSkippedTotal + csvResult.sparesSkippedTotal + csvResult.brokenSkippedTotal;
              return '<div class="border-t border-slate-700/50 pt-3"><p class="text-xs text-emerald-400">Imported: ' + csvResult.rowsCreated + ' new row' + (csvResult.rowsCreated === 1 ? '' : 's') + ' (' + csvResult.rowsFound + ' already existed), ' + csvResult.slotsCreated + ' module' + (csvResult.slotsCreated === 1 ? '' : 's') + ', ' + csvResult.sparesCreated + ' spare' + (csvResult.sparesCreated === 1 ? '' : 's') + ', ' + csvResult.brokenCreated + ' broken.' + (skippedTotal > 0 ? ' Skipped ' + skippedTotal + ' barcode' + (skippedTotal === 1 ? '' : 's') + ' already recorded elsewhere in this project.' : '') + '</p></div>';
            })();
            const csvCard = !canEdit ? '' : '<div class="card rounded-xl p-4 space-y-3">' +
              '<div class="flex items-center justify-between"><h3 class="font-display font-semibold text-white text-sm">Import from CSV (crews not using the app)</h3>' +
              '<button onclick="downloadModuleScanCsvTemplate()" class="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1">' + icon('download', 'w-3.5 h-3.5') + ' Download template</button></div>' +
              '<p class="text-xs text-slate-400">For a crew still scanning into their own spreadsheet. Columns: Modules (required - the scan log in order, ROWTAG-{row} markers mixed with module barcodes, same as a live scan would read them), Broken and Spares (both optional flat barcode lists, no row/position needed). No header row at all also works, as long as column A starts right away with a ROWTAG- marker - just drop the raw sheet in as-is. A barcode already recorded anywhere in this project is skipped, never overwritten.</p>' +
              '<input type="file" id="moduleScanCsvInput" accept=".csv,text/csv" class="hidden" onchange="handleModuleScanCsvSelect(event)">' +
              '<button onclick="triggerModuleScanCsvInput()" ' + (state.moduleScanCsvParsing ? 'disabled' : '') + ' class="px-3 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1.5">' + (state.moduleScanCsvParsing ? (icon('loader-2', 'w-3.5 h-3.5 animate-spin') + ' Reading file...') : (icon('upload', 'w-3.5 h-3.5') + ' Choose CSV file')) + '</button>' +
              (csvPreview ? (function() {
                const nothingFound = csvPreview.rows.length === 0 && csvPreview.spares.length === 0 && csvPreview.broken.length === 0;
                return '<div class="border-t border-slate-700/50 pt-3 space-y-2">' +
                (nothingFound
                  ? '<p class="text-xs text-red-400"><span class="text-white font-medium">' + csvPreview.fileName + '</span> - couldn\\'t find anything to import. See below.</p>'
                  : '<p class="text-xs text-slate-400"><span class="text-white font-medium">' + csvPreview.fileName + '</span> - ' + csvPreview.rows.length + ' row' + (csvPreview.rows.length === 1 ? '' : 's') + ', ' + csvPreview.totalModules + ' module' + (csvPreview.totalModules === 1 ? '' : 's') + (csvPreview.broken.length > 0 ? ', ' + csvPreview.broken.length + ' broken' : '') + (csvPreview.spares.length > 0 ? ', ' + csvPreview.spares.length + ' spare' + (csvPreview.spares.length === 1 ? '' : 's') : '') + ' ready to import.</p>') +
                (csvPreview.warnings.length > 0 ? '<div class="max-h-28 overflow-y-auto space-y-1">' + csvPreview.warnings.slice(0, 15).map(function(w) { return '<p class="text-xs text-amber-400/90">' + w + '</p>'; }).join('') + (csvPreview.warnings.length > 15 ? '<p class="text-xs text-slate-400">+ ' + (csvPreview.warnings.length - 15) + ' more</p>' : '') + '</div>' : '') +
                (csvPreview.rows.length > 0 ? '<div class="max-h-40 overflow-y-auto rounded-lg border border-slate-700/50"><table class="w-full text-xs"><thead class="bg-slate-800/70 text-slate-400"><tr><th class="text-left px-2 py-1.5">Row</th><th class="text-left px-2 py-1.5">Modules</th></tr></thead><tbody>' +
                  csvPreview.rows.slice(0, 25).map(function(r) { return '<tr class="border-t border-slate-800"><td class="px-2 py-1 text-slate-300 font-mono">' + r.rowId + '</td><td class="px-2 py-1 text-slate-400">' + r.barcodes.length + '</td></tr>'; }).join('') +
                '</tbody></table>' + (csvPreview.rows.length > 25 ? '<p class="text-xs text-slate-400 px-2 py-1.5">+ ' + (csvPreview.rows.length - 25) + ' more row' + (csvPreview.rows.length - 25 === 1 ? '' : 's') + ' not shown</p>' : '') + '</div>' : '') +
                '<div class="flex gap-2 pt-1">' +
                  '<button onclick="cancelModuleScanCsvImport()" class="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-sm font-medium">Cancel</button>' +
                  ((csvPreview.rows.length > 0 || csvPreview.spares.length > 0 || csvPreview.broken.length > 0) ? '<button onclick="confirmModuleScanCsvImport()" ' + (state.moduleScanCsvSubmitting ? 'disabled' : '') + ' class="flex-1 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black rounded-lg text-sm font-semibold">' + (state.moduleScanCsvSubmitting ? 'Importing...' : 'Import') + '</button>' : '') +
                '</div>' +
                '</div>';
              })() : '') +
              csvResultBanner +
              '</div>';

            const incompleteCount = rows.filter(function(r) { return r.expectedCount != null && (r.slots || []).length < r.expectedCount; }).length;
            const listCard = '<div class="card rounded-xl p-4 space-y-3">' +
              '<div class="flex items-center justify-between"><h3 class="font-display font-semibold text-white text-sm">Rows (' + rows.length + ')</h3>' +
              (incompleteCount > 0 ? '<span class="text-xs font-medium text-amber-400">' + incompleteCount + ' incomplete</span>' : '') + '</div>' +
              (rows.length === 0 ? '<p class="text-sm text-slate-400 text-center py-6">No rows yet. Add some above to start scanning.</p>' :
                '<div class="max-h-96 overflow-y-auto rounded-lg border border-slate-700/50"><table class="w-full text-xs"><thead class="bg-slate-800/70 text-slate-400 sticky top-0"><tr><th class="text-left px-2 py-1.5">Row</th><th class="text-left px-2 py-1.5">Progress</th><th class="text-left px-2 py-1.5">Offset</th><th class="text-left px-2 py-1.5">Expected</th><th class="text-right px-2 py-1.5">Actions</th></tr></thead><tbody>' +
                rows.map(function(r) {
                  const scanned = (r.slots || []).length;
                  const hasExpected = r.expectedCount != null;
                  const incomplete = hasExpected && scanned < r.expectedCount;
                  const progressHtml = !hasExpected ? ('<span class="text-slate-400">' + scanned + ' scanned</span>') :
                    ('<span class="font-mono ' + (incomplete ? 'text-amber-400' : 'text-emerald-400') + '">' + scanned + ' / ' + r.expectedCount + '</span>' + (incomplete ? ' ' + icon('alert-triangle', 'w-3 h-3 inline text-amber-400 -mt-0.5') : ''));
                  return '<tr class="border-t border-slate-800' + (incomplete ? ' bg-amber-500/5' : '') + '"><td class="px-2 py-1.5 text-slate-200 font-mono">' + r.rowId + '</td><td class="px-2 py-1.5">' + progressHtml + '</td><td class="px-2 py-1.5 text-slate-400">' + (r.offset || 0) + '</td><td class="px-2 py-1.5">' + (canEdit ? '<input type="number" min="0" value="' + (r.expectedCount != null ? r.expectedCount : '') + '" placeholder="-" onchange="updateModuleRowExpectedCount(\\'' + r.id + '\\', this.value)" class="w-16 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-white">' : (r.expectedCount || '-')) + '</td><td class="px-2 py-1.5 text-right">' + (canDelete ? '<button onclick="deleteModuleRowSettings(\\'' + r.id + '\\',\\'' + r.rowId + '\\')" class="text-red-400 hover:text-red-300 p-1">' + icon('trash-2', 'w-3.5 h-3.5') + '</button>' : '') + '</td></tr>';
                }).join('') +
              '</tbody></table></div>') +
              (rows.length > 0 ? '<p class="text-xs text-slate-500">Expected can be set right here, or in bulk when pasting rows above. Offset (row-to-row visual alignment) is still set from the gear icon on the Module Map tab.</p>' : '') +
              '</div>';

            return '<div class="space-y-4 max-w-3xl">' +
              '<p class="text-sm text-slate-400">Pre-build the rows this project will scan into, so field crews pick a row by tapping it in Module Scan instead of scanning a printed tag.</p>' +
              statusBanner + addCard + csvCard + listCard +
            '</div>';
          }

          // PILE QA/QC IMPORT SETTINGS - uploads a field QA/QC master sheet
          // (pile id, predrilled depth, stickup, post angle N/S+E/W, drive
          // time, refusal Y/N, final interval, comments) and maps every row
          // into the existing Inspection + Refusal tables via
          // /api/pile-qaqc-import, instead of keying each pile by hand
          // through Inspect/Log Refusal. See parseQaqcCsvText above for the
          // column mapping and unit conversions.
          function renderQaqcImportSettings() {
            const canEdit = hasRole('manager');
            const preview = state.qaqcCsvPreview;
            const result = state.qaqcImportResult;
            const refusalCount = preview ? preview.rows.filter(function(r) { return r.isRefusal; }).length : 0;

            const importCard = !canEdit ? '<div class="card rounded-xl p-4"><p class="text-sm text-slate-400">Only managers and admins can run a QA/QC import.</p></div>' : '<div class="card rounded-xl p-4 space-y-3">' +
              '<div class="flex items-center justify-between"><h3 class="font-display font-semibold text-white text-sm">Import from CSV</h3>' +
              '<button onclick="downloadQaqcCsvTemplate()" class="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1">' + icon('download', 'w-3.5 h-3.5') + ' Download template</button></div>' +
              '<p class="text-xs text-slate-400">Columns: pileId, predrilledDepthFt, stickupHeightIn, postAngleNS, postAngleEW, driveTime, refusalYN, finalIntervalIn, comments. Only pileId is required (accepts "R12P5" or "12-5"). Post angle readings are the raw gauge value where 90&deg; = plumb - converted automatically to a plumb-deviation reading. A row with refusalYN=N creates an Inspection record (status: pass). A row with refusalYN=Y creates a Refusal record instead - not also a passing inspection, since a drive log doesn\\'t carry a real QC sign-off; its reason is inferred from the comments (bedrock/cobble/obstruction/other), its readings go in its notes, and its target depth is pulled from the pile\\'s assigned racking profile type where one\\'s on file, falling back to 72in only when it isn\\'t.</p>' +
              '<input type="file" id="qaqcCsvInput" accept=".csv,text/csv" class="hidden" onchange="handleQaqcCsvSelect(event)">' +
              '<button onclick="triggerQaqcCsvInput()" class="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1.5">' + icon('upload', 'w-3.5 h-3.5') + ' Choose CSV file</button>' +
              (preview ? (
                '<div class="border-t border-slate-700/50 pt-3 space-y-2">' +
                '<p class="text-xs text-slate-400"><span class="text-white font-medium">' + preview.fileName + '</span> - ' + preview.rows.length + ' pile' + (preview.rows.length === 1 ? '' : 's') + ' ready (' + refusalCount + ' refusal' + (refusalCount === 1 ? '' : 's') + ')' + (preview.skippedCount > 0 ? ', ' + preview.skippedCount + ' row' + (preview.skippedCount === 1 ? '' : 's') + ' unreadable' : '') + '.</p>' +
                (preview.warnings.length > 0 ? '<div class="max-h-28 overflow-y-auto space-y-1">' + preview.warnings.slice(0, 15).map(function(w) { return '<p class="text-xs text-amber-400/90">' + w + '</p>'; }).join('') + (preview.warnings.length > 15 ? '<p class="text-xs text-slate-400">+ ' + (preview.warnings.length - 15) + ' more</p>' : '') + '</div>' : '') +
                '<label class="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" ' + (state.qaqcOverwriteExisting ? 'checked' : '') + ' onchange="toggleQaqcOverwrite()" class="rounded"> Overwrite piles that already have an inspection or refusal on file (off = those piles are skipped, not touched)</label>' +
                '<div class="flex gap-2 pt-1"><button onclick="confirmQaqcImport()" class="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg text-xs font-bold">Import ' + preview.rows.length + ' pile' + (preview.rows.length === 1 ? '' : 's') + '</button><button onclick="cancelQaqcImport()" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-xs font-medium">Cancel</button></div>' +
                '</div>'
              ) : '') +
              (result ? '<div class="border-t border-slate-700/50 pt-3"><p class="text-xs text-emerald-400">Imported: ' + result.inspectionsCreated + ' inspection' + (result.inspectionsCreated === 1 ? '' : 's') + ', ' + result.refusalsCreated + ' refusal' + (result.refusalsCreated === 1 ? '' : 's') + (result.pilesCreated > 0 ? ', ' + result.pilesCreated + ' new pile layout row' + (result.pilesCreated === 1 ? '' : 's') : '') + '.' + ((result.inspectionsSkipped + result.refusalsSkipped) > 0 ? ' Skipped ' + result.inspectionsSkipped + ' inspection' + (result.inspectionsSkipped === 1 ? '' : 's') + ' and ' + result.refusalsSkipped + ' refusal' + (result.refusalsSkipped === 1 ? '' : 's') + ' that already had a record (check "overwrite" to replace them instead).' : '') + '</p></div>' : '') +
              '</div>';

            const depthPreview = state.targetDepthRecomputePreview;
            const depthCard = !canEdit ? '' : '<div class="card rounded-xl p-4 space-y-3">' +
              '<h3 class="font-display font-semibold text-white text-sm">Recalculate refusal target depths</h3>' +
              '<p class="text-xs text-slate-400">Every refusal on this project - imported or hand-logged, old or new - has its target embedment depth checked against the project\\'s active racking profile and each pile\\'s assigned type. Fixes it where a real number is on file; piles with no type assigned (or a profile with more than one type and nothing to match against) are left as-is. Safe to re-run any time pile types or racking profile tolerances change.</p>' +
              '<button onclick="checkTargetDepthRecompute()" class="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-medium">Check</button>' +
              (depthPreview ? (
                '<div class="border-t border-slate-700/50 pt-3 space-y-2">' +
                (depthPreview.error ? '<p class="text-xs text-red-400">' + depthPreview.error + '</p>' :
                  depthPreview.wouldChange === 0 ? '<p class="text-xs text-slate-400">All ' + depthPreview.totalRefusals + ' refusal(s) on this project already match the active racking profile.' + (depthPreview.pileTypeCount === 0 ? ' (No pile types are configured on ' + (depthPreview.rackingProfileName || 'this project\\'s racking profile') + ' yet, so nothing can be matched.)' : '') + '</p>' :
                  '<p class="text-xs text-amber-400">' + depthPreview.wouldChange + ' of ' + depthPreview.totalRefusals + ' refusal(s) would change: ' + depthPreview.matchedByPileType + ' matched by the pile\\'s own type, ' + depthPreview.matchedBySingleType + ' by ' + (depthPreview.rackingProfileName || 'the racking profile') + ' having a single pile type, ' + depthPreview.stillFallback + ' falling back to the 72in default (no type data to match).</p>' +
                  '<div class="max-h-28 overflow-y-auto space-y-1">' + depthPreview.sample.map(function(c) { return '<p class="text-xs text-slate-400">' + c.pileId + ': ' + c.from + '" &rarr; ' + c.to + '"</p>'; }).join('') + (depthPreview.wouldChange > depthPreview.sample.length ? '<p class="text-xs text-slate-500">+ ' + (depthPreview.wouldChange - depthPreview.sample.length) + ' more</p>' : '') + '</div>' +
                  '<div class="flex gap-2 pt-1"><button onclick="confirmTargetDepthRecompute()" class="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg text-xs font-bold">Apply to ' + depthPreview.wouldChange + ' refusal' + (depthPreview.wouldChange === 1 ? '' : 's') + '</button><button onclick="cancelTargetDepthRecompute()" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-xs font-medium">Cancel</button></div>') +
                '</div>'
              ) : '') +
            '</div>';

            const revertPreview = state.qaqcRevertPreview;
            const revertTotal = revertPreview ? (revertPreview.inspectionsToDelete + revertPreview.refusalsToDelete + revertPreview.pilesToDelete) : 0;
            const dangerCard = !hasRole('admin') ? '' : '<div class="card rounded-xl p-4 space-y-3 border border-red-500/30">' +
              '<h3 class="font-display font-semibold text-red-400 text-sm">Undo a recent import</h3>' +
              '<p class="text-xs text-slate-400">If an import used the wrong file or the wrong row mapping, this deletes every Inspection, Refusal and Pile layout row written to this project in the window below - not just the bad import\\'s. Nothing older than the window is touched, so pick the smallest window that covers it (just this import, not your original pile layout too). Admin only.</p>' +
              '<div class="flex items-center gap-2"><label class="text-xs text-slate-400">Look back</label><input type="number" id="qaqcRevertHours" value="' + (revertPreview ? revertPreview.hours : 2) + '" min="1" class="w-16 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-white text-xs"><label class="text-xs text-slate-400">hour(s)</label><button onclick="checkQaqcRevert()" class="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-medium">Check</button></div>' +
              (revertPreview ? (
                '<div class="border-t border-slate-700/50 pt-3 space-y-2">' +
                (revertTotal === 0 ? '<p class="text-xs text-slate-400">Nothing written in the last ' + revertPreview.hours + ' hour(s).</p>' :
                  '<p class="text-xs text-amber-400">In the last ' + revertPreview.hours + ' hour(s): ' + revertPreview.inspectionsToDelete + ' inspection(s), ' + revertPreview.refusalsToDelete + ' refusal(s), ' + revertPreview.pilesToDelete + ' pile layout row(s).</p>' +
                  '<div class="flex gap-2"><button onclick="confirmQaqcRevert()" class="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold">Delete permanently</button><button onclick="cancelQaqcRevert()" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-xs font-medium">Cancel</button></div>') +
                '</div>'
              ) : '') +
            '</div>';

            return '<div class="space-y-4 max-w-3xl">' +
              '<p class="text-sm text-slate-400">Bulk-load a field QA/QC master sheet into this project\\'s Inspection and Refusal logs - no per-pile hand entry.</p>' +
              importCard +
              depthCard +
              dangerCard +
            '</div>';
          }

          // INSPECTION - WITH PHOTO CAPTURE
          function renderInspection() {
            state.currentPile = snapOffGap(state.currentRow, state.currentPile, 1);
            const pid = resolvePileAt(state.currentRow, state.currentPile).pileId;
            if (state.inspectionLoadedPileId !== pid) {
              loadInspectionIntoForm(pid);
              state.inspectionLoadedPileId = pid;
            }
            const existingInspection = state.inspections.find(function(i) { return i.pileId === pid; });
            // Shown right under the pile selector so it's the first thing
            // seen on landing here, not something you'd only find by
            // backing out to the Pile Map - see Glen's original question:
            // no way to tell from this screen alone whether a pile had
            // already been inspected, or what was recorded if so.
            const alreadyLoggedBanner = !existingInspection ? '' : (
              '<div class="rounded-xl p-4 border ' + (existingInspection.status === 'pass' ? 'border-green-500/30 bg-green-500/10' : 'border-red-500/30 bg-red-500/10') + '">' +
                '<div class="flex items-center justify-between"><span class="text-sm font-semibold ' + (existingInspection.status === 'pass' ? 'text-green-400' : 'text-red-400') + '">Already logged · ' + existingInspection.status.toUpperCase() + '</span><span class="text-xs text-slate-400">' + new Date(existingInspection.timestamp).toLocaleString() + '</span></div>' +
                '<p class="text-xs text-slate-400 mt-1">By ' + (existingInspection.user || 'Unknown') + (existingInspection.failReason ? ' · ' + existingInspection.failReason : '') + '</p>' +
                ([
                  existingInspection.depth != null ? 'Depth ' + existingInspection.depth + '"' : null,
                  existingInspection.plumbNS != null ? 'Plumb N-S ' + existingInspection.plumbNS + '°' : null,
                  existingInspection.plumbEW != null ? 'Plumb E-W ' + existingInspection.plumbEW + '°' : null,
                  existingInspection.heightIn != null ? 'Height ' + existingInspection.heightIn + '"' : null,
                  existingInspection.twistDeg != null ? 'Twist ' + existingInspection.twistDeg + '°' : null,
                ].filter(Boolean).join(' · ') ? '<p class="text-xs text-slate-400 mt-1">' + [
                  existingInspection.depth != null ? 'Depth ' + existingInspection.depth + '"' : null,
                  existingInspection.plumbNS != null ? 'Plumb N-S ' + existingInspection.plumbNS + '°' : null,
                  existingInspection.plumbEW != null ? 'Plumb E-W ' + existingInspection.plumbEW + '°' : null,
                  existingInspection.heightIn != null ? 'Height ' + existingInspection.heightIn + '"' : null,
                  existingInspection.twistDeg != null ? 'Twist ' + existingInspection.twistDeg + '°' : null,
                ].filter(Boolean).join(' · ') + '</p>' : '') +
                '<p class="text-xs text-slate-500 mt-1.5">The fields below are loaded from this - tapping PASS/FAIL again overwrites it.</p>' +
              '</div>'
            );
            // Reference-only: shows the project's active racking profile
            // tolerance next to the measurement inputs so the inspector can
            // see the target while entering readings. This does not
            // validate or change the Pass/Fail logic - that stays a manual
            // call either way.
            const activeProfile = state.rackingProfiles.find(function(r) { return r.id === state.currentProject?.rackingProfileId; });
            const activeTypes = (activeProfile && Array.isArray(activeProfile.pileTypeSpecs)) ? activeProfile.pileTypeSpecs : [];
            const selectedType = activeTypes.find(function(t) { return t.id === state.inspectionPileType; });
            const selTol = selectedType ? (selectedType.tolerances || {}) : null;
            const detailedPanel = state.inspectionMode === 'detailed' ? (
              '<div class="card rounded-xl p-4 mb-3"><h3 class="font-display font-semibold text-white text-sm mb-3">Detailed Measurements</h3>' +
              (!activeProfile ? '<p class="text-xs text-slate-400 mb-3">No racking profile set for this project (set one in Settings → Projects)</p>' :
                activeTypes.length === 0 ? '<p class="text-xs text-amber-400/80 mb-3">' + activeProfile.name + ' has no pile types configured yet (Settings → Racking).</p>' :
                '<label class="text-xs text-slate-400 mb-1 block">Pile Type (' + activeProfile.name + ')</label>' +
                '<select id="inspPileTypeInput" onchange="state.inspectionPileType=this.value; render();" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-white text-sm mb-2">' +
                  '<option value="">Select pile type...</option>' +
                  activeTypes.map(function(t) { return '<option value="' + t.id + '" ' + (state.inspectionPileType === t.id ? 'selected' : '') + '>' + (t.label || t.profile || 'Type') + '</option>'; }).join('') +
                '</select>' +
                (selTol ? '<p class="text-xs text-slate-400 mb-3">Target: ' + [
                  selTol.embedmentMinIn ? 'min embed ' + selTol.embedmentMinIn + '"' : null,
                  selTol.plumbMaxDeg ? 'max plumb ' + selTol.plumbMaxDeg + '°' : null,
                  selTol.twistMaxDeg ? 'max twist ' + selTol.twistMaxDeg + '°' : null,
                ].filter(Boolean).join(', ') + '</p>' : '<p class="text-xs text-slate-400 mb-3">Pick a pile type to see its tolerances.</p>')
              ) +
              '<div class="grid grid-cols-3 gap-3 mb-3">' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Embedment (in)</label><input type="number" id="inspDepthInput" value="' + (state.inspectionDepth||'') + '" oninput="state.inspectionDepth=this.value" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-white text-sm"></div>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Plumb N-S (°)</label><input type="number" step="0.1" id="inspPlumbNSInput" value="' + (state.inspectionPlumbNS||'') + '" oninput="state.inspectionPlumbNS=this.value" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-white text-sm"></div>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Plumb E-W (°)</label><input type="number" step="0.1" id="inspPlumbEWInput" value="' + (state.inspectionPlumbEW||'') + '" oninput="state.inspectionPlumbEW=this.value" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-white text-sm"></div>' +
              '</div>' +
              '<div class="grid grid-cols-2 gap-3 mb-3">' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Reveal Height (in)</label><input type="number" step="0.1" id="inspHeightInput" value="' + (state.inspectionHeight||'') + '" oninput="state.inspectionHeight=this.value" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-white text-sm"></div>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Twist (°)</label><input type="number" step="0.1" id="inspTwistInput" value="' + (state.inspectionTwist||'') + '" oninput="state.inspectionTwist=this.value" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-white text-sm"></div>' +
              '</div>' +
              '<div class="grid grid-cols-2 gap-3 mb-3">' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Spacing (± in)</label><input type="number" step="0.1" id="inspSpacingInput" value="' + (state.inspectionSpacing||'') + '" oninput="state.inspectionSpacing=this.value" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-white text-sm"></div>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Alignment (± in)</label><input type="number" step="0.1" id="inspAlignmentInput" value="' + (state.inspectionAlignment||'') + '" oninput="state.inspectionAlignment=this.value" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-white text-sm"></div>' +
              '</div>' +
              '<label class="text-xs text-slate-400 mb-1.5 block">Fail Reason (if failing)</label>' +
              '<div class="grid grid-cols-3 gap-2">' +
              ['plumb', 'twist', 'height', 'alignment', 'spacing', 'other'].map(function(r) {
                return '<button onclick="selectInspectionFailReason(\\'' + r + '\\')" class="reason-btn text-xs py-2 ' + (state.inspectionFailReason === r ? 'reason-btn-selected text-white' : 'text-slate-300') + '">' + r.charAt(0).toUpperCase() + r.slice(1) + '</button>';
              }).join('') +
              '</div></div>'
            ) : '';
            return '<div class="space-y-4 animate-fade-in max-w-lg mx-auto"><div class="flex items-center justify-between"><div><h1 class="font-display text-xl font-bold text-white">QC Inspection</h1></div><div class="flex items-center gap-2"><span class="badge-pass px-3 py-1.5 rounded-full text-sm">' + state.session.passed + ' Pass</span><span class="badge-fail px-3 py-1.5 rounded-full text-sm">' + state.session.failed + ' Fail</span></div></div><div class="flex gap-2"><button onclick="setInspectionMode(\\'quick\\')" class="mode-btn ' + (state.inspectionMode === 'quick' ? 'mode-btn-active' : 'mode-btn-inactive') + '">quick</button><button onclick="setInspectionMode(\\'detailed\\')" class="mode-btn ' + (state.inspectionMode === 'detailed' ? 'mode-btn-active' : 'mode-btn-inactive') + '">detailed</button></div><div class="pile-display p-6"><p class="text-xs text-slate-400 uppercase tracking-wider text-center mb-3">INSPECTING</p><div class="flex items-center justify-center gap-4 mb-4"><button onclick="decPile()" class="nav-arrow nav-arrow-large bg-slate-700 text-white">' + icon('chevron-left', 'w-8 h-8') + '</button><div class="flex-1 text-center"><span class="font-display text-5xl font-bold text-white">' + pid + '</span></div><button onclick="incPile()" class="nav-arrow nav-arrow-large bg-slate-700 text-white">' + icon('chevron-right', 'w-8 h-8') + '</button></div><div class="flex items-center justify-center gap-3"><button onclick="decRow()" class="nav-arrow nav-arrow-small bg-slate-700/50 text-slate-300">' + icon('chevron-left', 'w-5 h-5') + '</button><span class="text-sm text-slate-400 px-3">Row #' + state.currentRow + '</span><button onclick="incRow()" class="nav-arrow nav-arrow-small bg-slate-700/50 text-slate-300">' + icon('chevron-right', 'w-5 h-5') + '</button></div></div>' + alreadyLoggedBanner + detailedPanel + '<div class="grid grid-cols-2 gap-3"><button onclick="recordInspection(\\'pass\\')" class="btn-action bg-green-600 text-white flex flex-col items-center justify-center gap-2">' + icon('check-circle', 'w-12 h-12') + '<span>PASS</span></button><button onclick="recordInspection(\\'fail\\')" class="btn-action bg-red-600 text-white flex flex-col items-center justify-center gap-2">' + icon('x-circle', 'w-12 h-12') + '<span>FAIL</span></button></div><div class="border-t border-slate-700 pt-4 mt-4">' + renderPhotoCapture('inspection') + '</div></div>';
          }
          // Loading whichever pile's already-logged data into the form
          // (see loadInspectionIntoForm()) now happens inside
          // renderInspection() itself, keyed off currentRow/currentPile -
          // every path that changes either one (these two, incRow/decRow
          // below, or reinspectPile() from the Pile Map) picks it up on
          // the very next render() without needing its own explicit call.
          // Each nudges state.currentPile by one real (non-gap) pile in the
          // given direction via snapOffGap - without it, a plain +/-1 could
          // land on a gap/obstacle placeholder, which isn't a real pile to
          // log anything against (grid-mode projects are unaffected -
          // snapOffGap is a no-op there).
          function incPile() { hapticFeedback(); if (state.currentPile < getRowPileCount(state.currentRow)) state.currentPile++; state.currentPile = snapOffGap(state.currentRow, state.currentPile, 1); render(); }
          function decPile() { hapticFeedback(); if (state.currentPile > 1) state.currentPile--; state.currentPile = snapOffGap(state.currentRow, state.currentPile, -1); render(); }
          // Clamp currentPile to the row just switched to - on a custom
          // layout a row can be shorter than the one just left (see
          // getRowPileCount), so without this, moving from a long row while
          // sitting on pile 25 onto a 9-pile row left the counter on "2-25",
          // a pile that doesn't exist.
          function clampCurrentPileToRow() { const max = getRowPileCount(state.currentRow); if (max > 0 && state.currentPile > max) state.currentPile = max; }
          // totalRows is a hard ceiling in both layout modes: for a custom
          // layout, it's however many rows exist in the real Pile table
          // (from the CSV import or Settings -> Pile Layout) - not a guess
          // at how many rows "should" exist. A project whose real site has
          // grown needs its layout updated in Settings, not a way to log
          // against rows that were never imported - see the comment on
          // recomputeProjectPileStats() in src/lib/pileStats.ts for why
          // auto-registering a pile here was tried and removed.
          function incRow() { hapticFeedback(); if (state.currentRow < state.heatmap.totalRows) state.currentRow++; clampCurrentPileToRow(); state.currentPile = snapOffGap(state.currentRow, state.currentPile, 1); render(); }
          function decRow() { hapticFeedback(); if (state.currentRow > 1) state.currentRow--; clampCurrentPileToRow(); state.currentPile = snapOffGap(state.currentRow, state.currentPile, -1); render(); }
          function setInspectionMode(mode) { state.inspectionMode = mode; render(); }
          function selectInspectionFailReason(reason) { hapticFeedback(); state.inspectionFailReason = state.inspectionFailReason === reason ? null : reason; render(); }
          function recordInspection(status) {
            hapticFeedback();
            const currentPileRec = resolvePileAt(state.currentRow, state.currentPile);
            if (currentPileRec.skip) { alert('This position is a gap/obstacle, not a real pile - nothing to inspect here.'); return; }
            playSound(status);
            const photos = state.inspectionPhotos;
            const pileId = currentPileRec.pileId;
            // In detailed mode, pick up the depth/plumb measurement inputs -
            // these existed on the API and database already, but the form
            // never rendered or collected them, so every inspection saved
            // depth/plumbNS/plumbEW/failReason as null regardless of mode.
            // Read from state (kept in sync via each input's oninput), not
            // the DOM directly - selecting a fail reason re-renders this
            // panel, which would otherwise wipe whatever was typed.
            const depthVal = state.inspectionMode === 'detailed' ? state.inspectionDepth : '';
            const plumbNSVal = state.inspectionMode === 'detailed' ? state.inspectionPlumbNS : '';
            const plumbEWVal = state.inspectionMode === 'detailed' ? state.inspectionPlumbEW : '';
            const heightVal = state.inspectionMode === 'detailed' ? state.inspectionHeight : '';
            const twistVal = state.inspectionMode === 'detailed' ? state.inspectionTwist : '';
            const spacingVal = state.inspectionMode === 'detailed' ? state.inspectionSpacing : '';
            const alignmentVal = state.inspectionMode === 'detailed' ? state.inspectionAlignment : '';
            const inspection = {
              pileId,
              status,
              timestamp: Date.now(),
              user: state.currentUser.name,
              depth: depthVal ? parseInt(depthVal, 10) : null,
              plumbNS: plumbNSVal ? parseFloat(plumbNSVal) : null,
              plumbEW: plumbEWVal ? parseFloat(plumbEWVal) : null,
              pileType: state.inspectionMode === 'detailed' ? (state.inspectionPileType || null) : null,
              heightIn: heightVal ? parseFloat(heightVal) : null,
              twistDeg: twistVal ? parseFloat(twistVal) : null,
              spacingIn: spacingVal ? parseFloat(spacingVal) : null,
              alignmentIn: alignmentVal ? parseFloat(alignmentVal) : null,
              failReason: status === 'fail' ? state.inspectionFailReason : null,
              // Starts empty because the photos the user just took haven't
              // been uploaded yet at this point (see saveInspection below) -
              // without this field at all, the Gallery/Daily Report photo
              // appendix silently showed zero photos for any inspection
              // recorded this session, since they read inspection.photos
              // directly and undefined isn't an array to iterate.
              photos: []
            };
            // Replace, don't append: an earlier local record for this pile
            // (from initial load, or an earlier reinspect this session)
            // would otherwise leave two entries for the same pile, and
            // Array.find() always finds the OLDER one - the pile would
            // keep showing its previous status forever.
            const existingIdx = state.inspections.findIndex(i => i.pileId === pileId);
            const prevStatus = existingIdx >= 0 ? state.inspections[existingIdx].status : null;
            if (existingIdx >= 0) state.inspections[existingIdx] = inspection; else state.inspections.push(inspection);
            // Keep the project's cached pass/fail counts in sync with what
            // actually changed - mirrors the server-side logic in
            // /api/inspections, so a reinspect moves a pile between
            // buckets instead of counting it twice.
            if (state.currentProject) {
              if (prevStatus === 'pass') state.currentProject.passedInspections = Math.max(0, (state.currentProject.passedInspections || 0) - 1);
              else if (prevStatus === 'fail') state.currentProject.failedInspections = Math.max(0, (state.currentProject.failedInspections || 0) - 1);
              if (status === 'pass') state.currentProject.passedInspections = (state.currentProject.passedInspections || 0) + 1;
              else if (status === 'fail') state.currentProject.failedInspections = (state.currentProject.failedInspections || 0) + 1;
            }
            state.session[status === 'pass' ? 'passed' : 'failed']++;
            if (state.currentPile < getRowPileCount(state.currentRow)) state.currentPile++;
            state.inspectionPhotos = [];
            state.inspectionFailReason = null;
            state.inspectionDepth = '';
            state.inspectionPlumbNS = '';
            state.inspectionPlumbEW = '';
            state.inspectionPileType = '';
            state.inspectionHeight = '';
            state.inspectionTwist = '';
            state.inspectionSpacing = '';
            state.inspectionAlignment = '';
            render();
            // Save to database
            saveInspection(inspection, photos);
          }
          
          // API FUNCTIONS - DATA PERSISTENCE
          async function seedDatabase() {
            try {
              const res = await fetch('/api/seed', { method: 'POST' });
              const data = await res.json();
              if (data.success) console.log('Database seeded:', data.stats);
            } catch (e) { console.error('Seed error:', e); }
            await loadProjectData();
          }

          // Loads inspections, refusals, and production entries for the
          // CURRENT project only, clearing whatever was loaded before.
          // Called on boot and whenever the active project changes -
          // without the clear+reload, switching projects left the
          // previous project's piles/refusals/production numbers showing
          // under the new one, since none of those arrays were ever
          // filtered by project on the client.
          async function loadProjectData() {
            state.inspections = [];
            state.refusals = [];
            state.production = [];
            state.delays = [];
            state.punchItems = [];
            state.toolboxTalks = [];
            state.safetyObservations = [];
            state.safetyIncidents = [];
            state.milestones = [];
            state.documents = [];
            state.cois = [];
            state.materials = [];
            state.deliveries = [];
            state.rfis = [];
            state.submittals = [];
            state.piles = [];
            state.gallery = [];
            state.dailyLogs = [];
            state.moduleRows = [];
            state.moduleSpares = [];
            state.moduleBroken = [];
            state.moduleFlagHistory = [];
            // Every one of these 18 loaders calls render() on its own as
            // soon as its own fetch resolves (see loadInspections etc.
            // below) - each independently useful when a loader runs on its
            // own elsewhere in the app. Run together here via Promise.all,
            // their resolutions land in a burst over however long the
            // slowest request takes, so #app's entire innerHTML got
            // rebuilt - and Tailwind's CDN build re-scanned the whole page
            // - up to 18 times in quick succession. That's the "blinks
            // several times rapidly" reported switching back to a tab
            // (refreshAllData calls this on visibilitychange) - also hit
            // switching projects, just less noticed. renderSuppressCount
            // makes every render() inside this batch a no-op; the single
            // real render() after Promise.all settles catches up all of
            // them at once. A counter rather than a boolean so an
            // overlapping second loadProjectData() call (e.g. switching
            // projects twice in quick succession) can't have its finally
            // clear the first call's suppression early.
            renderSuppressCount++;
            try {
              await Promise.all([
                loadInspections(), loadRefusals(), loadProduction(), loadDelays(), loadPunchItems(),
                loadToolboxTalks(), loadSafetyObservations(), loadSafetyIncidents(),
                loadMilestones(), loadDocuments(), loadCois(), loadMaterials(), loadDeliveries(),
                loadRfis(), loadSubmittals(), loadPiles(), loadGalleryPhotos(), loadDailyLogs(),
                loadModuleRows(), loadModuleSpares(), loadModuleBroken(), loadModuleFlagHistory()
              ]);
            } finally {
              renderSuppressCount--;
            }
            render();
          }
          async function loadDailyLogs() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/daily-logs?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.dailyLogs = data; render(); }
            } catch (e) { console.error('Load daily logs error:', e); }
          }
          async function loadGalleryPhotos() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/gallery?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.gallery = data; render(); }
            } catch (e) { console.error('Load gallery photos error:', e); }
          }
          async function loadPiles() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/piles?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.piles = data; render(); }
            } catch (e) { console.error('Load piles error:', e); }
          }
          async function loadModuleRows() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/module-rows?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.moduleRows = data; render(); }
            } catch (e) { console.error('Load module rows error:', e); }
          }
          async function loadModuleSpares() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/module-spares?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.moduleSpares = data; render(); }
            } catch (e) { console.error('Load module spares error:', e); }
          }
          async function loadModuleBroken() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/module-broken?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.moduleBroken = data; render(); }
            } catch (e) { console.error('Load module broken error:', e); }
          }
          async function loadModuleFlagHistory() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/module-flag-history?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.moduleFlagHistory = data; render(); }
            } catch (e) { console.error('Load module flag history error:', e); }
          }

          async function loadToolboxTalks() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/safety/toolbox-talks?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.toolboxTalks = data; render(); }
            } catch (e) { console.error('Load toolbox talks error:', e); }
          }
          async function loadSafetyObservations() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/safety/observations?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.safetyObservations = data; render(); }
            } catch (e) { console.error('Load safety observations error:', e); }
          }
          async function loadSafetyIncidents() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/safety/incidents?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.safetyIncidents = data; render(); }
            } catch (e) { console.error('Load safety incidents error:', e); }
          }
          async function loadMilestones() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/milestones?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.milestones = data; render(); }
            } catch (e) { console.error('Load milestones error:', e); }
          }
          async function loadDocuments() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/documents?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.documents = data; render(); }
            } catch (e) { console.error('Load documents error:', e); }
          }
          async function loadCois() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/coi?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.cois = data; render(); }
            } catch (e) { console.error('Load COIs error:', e); }
          }
          async function loadMaterials() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/materials?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.materials = data; render(); }
            } catch (e) { console.error('Load materials error:', e); }
          }
          async function loadDeliveries() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/deliveries?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.deliveries = data; render(); }
            } catch (e) { console.error('Load deliveries error:', e); }
          }
          async function loadRfis() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/rfis?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.rfis = data; render(); }
            } catch (e) { console.error('Load RFIs error:', e); }
          }
          async function loadSubmittals() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/submittals?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) { state.submittals = data; render(); }
            } catch (e) { console.error('Load submittals error:', e); }
          }

          // SAFETY - toolbox talks, observations, and incidents. Three
          // sub-tabs on one screen, same shape as the Analytics tabs.
          function renderSafety() {
            const tabs = [
              { id: 'talks', label: 'Toolbox Talks' },
              { id: 'observations', label: 'Observations' },
              { id: 'incidents', label: 'Incidents' }
            ];
            const sortedIncidents = state.safetyIncidents.slice().sort(function(a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
            const daysSinceIncident = sortedIncidents.length > 0 ? Math.floor((Date.now() - new Date(sortedIncidents[0].createdAt).getTime()) / 86400000) : null;
            const now = new Date();
            const thisMonthTalks = state.toolboxTalks.filter(function(t) { const d = new Date(t.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).length;
            const thisMonthObs = state.safetyObservations.filter(function(o) { const d = new Date(o.createdAt); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).length;
            const openIncidents = state.safetyIncidents.filter(function(i) { return i.status !== 'closed'; }).length;

            const statRow = '<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">' +
              '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase mb-1">Days Since Last Incident</p><p class="text-2xl font-display font-bold ' + (daysSinceIncident === null ? 'text-slate-400' : 'text-emerald-400') + '">' + (daysSinceIncident === null ? '—' : daysSinceIncident) + '</p></div>' +
              '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase mb-1">Talks This Month</p><p class="text-2xl font-display font-bold text-white">' + thisMonthTalks + '</p></div>' +
              '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase mb-1">Observations This Month</p><p class="text-2xl font-display font-bold text-white">' + thisMonthObs + '</p></div>' +
              '<div class="card rounded-xl p-4"><p class="text-xs text-slate-400 uppercase mb-1">Open Corrective Actions</p><p class="text-2xl font-display font-bold ' + (openIncidents > 0 ? 'text-amber-400' : 'text-white') + '">' + openIncidents + '</p></div>' +
            '</div>';

            const tabBar = '<div class="flex gap-2 mb-4 flex-wrap">' + tabs.map(function(t) { return '<button onclick="setSafetyTab(\\'' + t.id + '\\')" class="mode-btn ' + (state.safetyTab === t.id ? 'mode-btn-active' : 'mode-btn-inactive') + '">' + t.label + '</button>'; }).join('') + '</div>';

            const body = state.safetyTab === 'talks' ? renderToolboxTalksTab() : state.safetyTab === 'observations' ? renderObservationsTab() : renderIncidentsTab();

            return '<div class="space-y-4 animate-fade-in max-w-2xl mx-auto">' +
              '<div class="flex items-center justify-between"><h1 class="font-display text-xl font-bold text-white">Safety</h1></div>' +
              statRow + tabBar + body +
            '</div>';
          }
          function setSafetyTab(tab) { state.safetyTab = tab; render(); }

          function renderToolboxTalksTab() {
            const talks = state.toolboxTalks;
            return '<div class="card rounded-xl p-5 space-y-3 mb-4">' +
              '<h3 class="font-display font-semibold text-white text-sm">Log a Toolbox Talk</h3>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Topic</label><input type="text" value="' + (state.talkTopic || '') + '" oninput="state.talkTopic=this.value" placeholder="e.g. Ladder Safety" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
              '<div class="grid grid-cols-2 gap-3">' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Conducted By</label><input type="text" value="' + (state.talkConductedBy || '') + '" oninput="state.talkConductedBy=this.value" placeholder="' + (state.currentUser.name || '') + '" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Crew</label><select oninput="state.talkCrewName=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"><option value="">—</option>' + state.crews.map(function(c) { return '<option value="' + c.name + '"' + (state.talkCrewName === c.name ? ' selected' : '') + '>' + c.name + '</option>'; }).join('') + '</select></div>' +
              '</div>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Attendees</label><input type="number" min="0" value="' + (state.talkAttendeeCount || '') + '" oninput="state.talkAttendeeCount=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Notes</label><textarea rows="2" oninput="state.talkNotes=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none">' + (state.talkNotes || '') + '</textarea></div>' +
              '<button onclick="submitToolboxTalk()" class="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-xl font-bold">Log Talk</button>' +
            '</div>' +
            '<div class="space-y-2">' + (talks.length > 0 ? talks.map(function(t) {
              return '<div class="card rounded-xl p-4 flex items-center justify-between"><div><p class="text-sm font-medium text-white">' + t.topic + '</p><p class="text-xs text-slate-400">' + (t.conductedBy || '') + (t.crewName ? ' · ' + t.crewName : '') + ' · ' + t.attendeeCount + ' attendees</p></div><span class="text-xs text-slate-400">' + formatDate(t.date) + '</span></div>';
            }).join('') : '<p class="text-sm text-slate-400">No toolbox talks logged yet.</p>') + '</div>';
          }
          function submitToolboxTalk() {
            hapticFeedback();
            const conductedBy = state.talkConductedBy || state.currentUser.name;
            if (!state.talkTopic || !state.talkTopic.trim() || !conductedBy) { alert('Enter a topic and who conducted it.'); return; }
            const talk = { topic: state.talkTopic.trim(), conductedBy: conductedBy, crewName: state.talkCrewName || null, attendeeCount: state.talkAttendeeCount ? parseInt(state.talkAttendeeCount) : 0, notes: state.talkNotes || null, date: new Date().toISOString() };
            state.toolboxTalks.unshift(talk);
            state.talkTopic = ''; state.talkNotes = ''; state.talkAttendeeCount = ''; state.talkCrewName = '';
            render();
            saveToolboxTalk(talk);
          }
          async function saveToolboxTalk(talk) {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              await fetch('/api/safety/toolbox-talks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId, topic: talk.topic, conductedBy: talk.conductedBy, crewName: talk.crewName, attendeeCount: talk.attendeeCount, notes: talk.notes, loggedBy: state.currentUser.id }) });
            } catch (e) { console.error('Save toolbox talk error:', e); }
          }

          function renderObservationsTab() {
            const categories = [
              { id: 'ppe', label: 'PPE' },
              { id: 'housekeeping', label: 'Housekeeping' },
              { id: 'fall_protection', label: 'Fall Protection' },
              { id: 'equipment', label: 'Equipment' },
              { id: 'other', label: 'Other' }
            ];
            const obs = state.safetyObservations;
            return '<div class="card rounded-xl p-5 space-y-3 mb-4">' +
              '<h3 class="font-display font-semibold text-white text-sm">New Observation</h3>' +
              '<div class="grid grid-cols-2 gap-2">' +
                '<button onclick="setObsType(\\'positive\\')" class="mode-btn ' + (state.obsType === 'positive' ? 'mode-btn-active' : 'mode-btn-inactive') + '">Positive</button>' +
                '<button onclick="setObsType(\\'at_risk\\')" class="mode-btn ' + (state.obsType === 'at_risk' ? 'mode-btn-active' : 'mode-btn-inactive') + '">At-Risk</button>' +
              '</div>' +
              '<div class="grid grid-cols-3 gap-2">' + categories.map(function(c) { return '<button onclick="setObsCategory(\\'' + c.id + '\\')" class="reason-btn ' + (state.obsCategory === c.id ? 'reason-btn-selected' : '') + '"><span class="text-xs text-white">' + c.label + '</span></button>'; }).join('') + '</div>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Location</label><input type="text" value="' + (state.obsLocation || '') + '" oninput="state.obsLocation=this.value" placeholder="e.g. Row 12" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Description</label><textarea rows="2" oninput="state.obsDescription=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none">' + (state.obsDescription || '') + '</textarea></div>' +
              renderPhotoCapture('safety-obs') +
              '<button onclick="submitObservation()" class="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-xl font-bold">Log Observation</button>' +
            '</div>' +
            '<div class="space-y-2">' + (obs.length > 0 ? obs.map(function(o) {
              return '<div class="card rounded-xl p-4"><div class="flex items-start justify-between gap-3"><div><p class="text-sm font-medium text-white whitespace-pre-wrap">' + escapeHtml(o.description) + '</p><p class="text-xs text-slate-400 capitalize">' + o.category.replace(/_/g, ' ') + (o.location ? ' · ' + o.location : '') + ' · ' + o.reportedBy + ' · ' + formatDate(o.createdAt) + '</p></div><span class="badge-pill ' + (o.type === 'positive' ? 'badge-pass' : 'badge-fail') + ' text-[10px] px-2 py-1 rounded-full flex-shrink-0">' + (o.type === 'positive' ? 'Positive' : 'At-Risk') + '</span></div></div>';
            }).join('') : '<p class="text-sm text-slate-400">No observations logged yet.</p>') + '</div>';
          }
          function setObsType(type) { hapticFeedback(); state.obsType = type; render(); }
          function setObsCategory(cat) { hapticFeedback(); state.obsCategory = cat; render(); }
          function submitObservation() {
            hapticFeedback();
            if (!state.obsCategory || !state.obsDescription || !state.obsDescription.trim()) { alert('Pick a category and describe what you saw.'); return; }
            const localPhotos = state.obsPhotos.map(function(p) { return { url: p.url, timestamp: p.timestamp, gps: p.gps }; });
            const obs = { id: 'local_' + Date.now(), type: state.obsType, category: state.obsCategory, location: state.obsLocation || null, description: state.obsDescription.trim(), photos: localPhotos, reportedBy: state.currentUser.name, createdAt: new Date().toISOString() };
            state.safetyObservations.unshift(obs);
            const photosToUpload = state.obsPhotos;
            state.obsCategory = null; state.obsLocation = ''; state.obsDescription = ''; state.obsPhotos = [];
            render();
            saveObservation(obs, photosToUpload);
          }
          async function saveObservation(obs, photosToUpload) {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const uploadedPhotos = await uploadPendingPhotos(photosToUpload, 'safety', null);
              const res = await fetch('/api/safety/observations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId, type: obs.type, category: obs.category, location: obs.location, description: obs.description, photos: uploadedPhotos, reportedBy: state.currentUser.id }) });
              const created = await res.json();
              if (created && created.id) { const idx = state.safetyObservations.findIndex(function(o) { return o.id === obs.id; }); if (idx >= 0) { state.safetyObservations[idx].id = created.id; render(); } }
            } catch (e) { console.error('Save observation error:', e); }
          }

          function renderIncidentsTab() {
            const severities = [
              { id: 'near_miss', label: 'Near-Miss', hex: '#3b82f6' },
              { id: 'minor', label: 'Minor', hex: '#eab308' },
              { id: 'recordable', label: 'Recordable', hex: '#ef4444' }
            ];
            const sevMap = {}; severities.forEach(function(s) { sevMap[s.id] = s; });
            const incidents = state.safetyIncidents;
            return '<div class="card rounded-xl p-5 space-y-3 mb-4">' +
              '<h3 class="font-display font-semibold text-white text-sm">Report an Incident</h3>' +
              '<div class="grid grid-cols-3 gap-2">' + severities.map(function(s) { return '<button onclick="setIncidentSeverity(\\'' + s.id + '\\')" class="reason-btn ' + (state.incidentSeverity === s.id ? 'reason-btn-selected' : '') + '"><span class="text-xs text-white">' + s.label + '</span></button>'; }).join('') + '</div>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">What happened</label><textarea rows="2" oninput="state.incidentDescription=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none">' + (state.incidentDescription || '') + '</textarea></div>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Corrective Action (optional)</label><textarea rows="2" oninput="state.incidentCorrectiveAction=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none">' + (state.incidentCorrectiveAction || '') + '</textarea></div>' +
              renderPhotoCapture('safety-incident') +
              '<button onclick="submitIncident()" class="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-xl font-bold">Report Incident</button>' +
            '</div>' +
            '<div class="space-y-2">' + (incidents.length > 0 ? incidents.map(function(i) {
              const sev = sevMap[i.severity] || { label: i.severity, hex: '#64748b' };
              return '<div class="card rounded-xl p-4"><div class="flex items-start justify-between gap-3"><div class="flex-1 min-w-0"><p class="text-sm font-medium text-white whitespace-pre-wrap">' + escapeHtml(i.description) + '</p>' + (i.correctiveAction ? '<p class="text-xs text-slate-400 mt-1 whitespace-pre-wrap">Corrective action: ' + escapeHtml(i.correctiveAction) + '</p>' : '') + '<p class="text-xs text-slate-400 mt-1">' + i.reportedBy + ' · ' + formatDate(i.createdAt) + '</p></div><div class="flex flex-col items-end gap-2 flex-shrink-0">' + statusBadge(sev.label, sev.hex) + (i.status === 'closed' ? '<span class="text-xs text-emerald-400">Closed</span>' : '<button onclick="closeIncident(\\'' + i.id + '\\')" class="text-xs text-amber-400 hover:text-amber-300">Close out</button>') + '</div></div></div>';
            }).join('') : '<p class="text-sm text-slate-400">No incidents reported. Nice work.</p>') + '</div>';
          }
          function setIncidentSeverity(s) { hapticFeedback(); state.incidentSeverity = s; render(); }
          function submitIncident() {
            hapticFeedback();
            if (!state.incidentSeverity || !state.incidentDescription || !state.incidentDescription.trim()) { alert('Pick a severity and describe what happened.'); return; }
            const localPhotos = state.incidentPhotos.map(function(p) { return { url: p.url, timestamp: p.timestamp, gps: p.gps }; });
            const incident = { id: 'local_' + Date.now(), severity: state.incidentSeverity, description: state.incidentDescription.trim(), correctiveAction: state.incidentCorrectiveAction || null, status: 'open', photos: localPhotos, resolvedAt: null, reportedBy: state.currentUser.name, createdAt: new Date().toISOString() };
            state.safetyIncidents.unshift(incident);
            const photosToUpload = state.incidentPhotos;
            state.incidentSeverity = null; state.incidentDescription = ''; state.incidentCorrectiveAction = ''; state.incidentPhotos = [];
            render();
            saveIncident(incident, photosToUpload);
          }
          async function saveIncident(incident, photosToUpload) {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const uploadedPhotos = await uploadPendingPhotos(photosToUpload, 'safety', null);
              const res = await fetch('/api/safety/incidents', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId, severity: incident.severity, description: incident.description, correctiveAction: incident.correctiveAction, photos: uploadedPhotos, reportedBy: state.currentUser.id }) });
              const created = await res.json();
              if (created && created.id) { const idx = state.safetyIncidents.findIndex(function(i) { return i.id === incident.id; }); if (idx >= 0) { state.safetyIncidents[idx].id = created.id; render(); } }
            } catch (e) { console.error('Save incident error:', e); }
          }
          function closeIncident(id) {
            hapticFeedback();
            const idx = state.safetyIncidents.findIndex(function(i) { return i.id === id; });
            if (idx < 0) return;
            state.safetyIncidents[idx].status = 'closed';
            state.safetyIncidents[idx].resolvedAt = new Date().toISOString();
            render();
            const projectId = state.currentProject?.id || 'proj_001';
            fetch('/api/safety/incidents', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id, projectId: projectId, status: 'closed' }) }).catch(function(e) { console.error('Close incident error:', e); });
          }

          // SCHEDULE - planned vs. actual milestones. Pile Driving's percent
          // is derived live from the project's real installed/total pile
          // counts (same source of truth as everywhere else) rather than
          // typed in by hand; every other phase tracks percentComplete
          // directly.
          function renderSchedule() {
            const milestones = state.milestones.slice().sort(function(a, b) { return (a.sortOrder || 0) - (b.sortOrder || 0); });
            // complete used to share on_track's green, which made a
            // finished phase and a healthy-in-progress one look
            // identical at a glance in both the Gantt bars and the
            // status column - exactly how Glen read right past three
            // still-open milestones on Bhatti. Blue matches the
            // existing "Completed" project-status color elsewhere in
            // the app (renderProjectsSettings/sidebar), so "done" reads
            // the same way everywhere.
            const statusHex = { on_track: '#22c55e', at_risk: '#eab308', delayed: '#ef4444', complete: '#3b82f6', not_started: '#64748b' };
            const statusLabel = { on_track: 'On Track', at_risk: 'At Risk', delayed: 'Delayed', complete: 'Complete', not_started: 'Not Started' };

            function effectivePercent(m) {
              if (m.phase && m.phase.trim().toLowerCase() === 'pile driving' && state.currentProject && state.currentProject.totalPiles) {
                return Math.round(100 * (state.currentProject.installedPiles || 0) / state.currentProject.totalPiles);
              }
              return m.percentComplete || 0;
            }

            const dates = [];
            milestones.forEach(function(m) { if (m.plannedStart) dates.push(new Date(m.plannedStart).getTime()); if (m.plannedEnd) dates.push(new Date(m.plannedEnd).getTime()); });
            const rangeStart = dates.length ? Math.min.apply(null, dates) : Date.now();
            const rangeEnd = dates.length ? Math.max.apply(null, dates) : Date.now() + 86400000 * 90;
            const rangeSpan = Math.max(1, rangeEnd - rangeStart);
            function pct(dateStr) { if (!dateStr) return null; return Math.max(0, Math.min(100, ((new Date(dateStr).getTime() - rangeStart) / rangeSpan) * 100)); }

            // Month ticks for the ruler above the bars, and the faint
            // gridlines repeated inside each bar track - both come from
            // the same planned-start/planned-end dates already on each
            // phase (rangeStart/rangeEnd above), so there's no new data to
            // enter. Capped at 36 iterations as a sanity guard, not
            // because a real schedule should ever span 3 years.
            const monthTicks = (function() {
              const ticks = [];
              const first = new Date(rangeStart);
              let cur = new Date(first.getFullYear(), first.getMonth(), 1);
              let lastYear = null;
              let guard = 0;
              while (cur.getTime() <= rangeEnd && guard < 36) {
                const p = pct(cur.toISOString());
                if (p !== null) {
                  const label = cur.toLocaleDateString('en-US', { month: 'short' }) + (cur.getFullYear() !== lastYear ? " '" + String(cur.getFullYear()).slice(-2) : '');
                  ticks.push({ pct: p, label: label });
                  lastYear = cur.getFullYear();
                }
                cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
                guard++;
              }
              return ticks;
            })();
            const tickLines = monthTicks.map(function(t) { return '<div class="absolute top-0 bottom-0 border-l border-slate-700/40" style="left:' + t.pct + '%;"></div>'; }).join('');
            const ruler = milestones.length > 0 ? '<div class="grid grid-cols-[150px_1fr] gap-3 mb-2">' +
              '<div></div>' +
              '<div class="relative h-4">' + monthTicks.map(function(t) {
                return '<div class="absolute top-0 bottom-0 border-l border-slate-700/50" style="left:' + t.pct + '%;"></div>' +
                  '<span class="absolute top-0 text-[9px] text-slate-400 whitespace-nowrap" style="left:' + t.pct + '%;transform:' + (t.pct > 92 ? 'translateX(-100%)' : 'translateX(2px)') + ';">' + t.label + '</span>';
              }).join('') +
              '</div>' +
            '</div>' : '';

            const gantt = milestones.length > 0 ? '<div class="card rounded-xl p-5 mb-4">' + ruler + '<div class="space-y-3">' + milestones.map(function(m) {
              const plannedLeft = pct(m.plannedStart), plannedRight = pct(m.plannedEnd);
              const hasPlanned = plannedLeft !== null && plannedRight !== null;
              const percent = effectivePercent(m);
              const barColor = statusHex[m.status] || '#64748b';
              // Phase names were single-line truncate inside a narrow
              // 110px column, so similarly-worded phases ("Pile Driving -
              // Zone A" / "Pile Driving - Zone B") both cut off to "Pile
              // Driving -..." and were impossible to tell apart. Widened
              // the column and switched to a 2-line clamp (most phase
              // names fit in full now), plus a title attribute so the
              // full name shows on hover/long-press even if it's still
              // too long for two lines.
              return '<div class="grid grid-cols-[150px_1fr] items-center gap-3">' +
                '<div class="min-w-0"><p class="text-xs font-semibold text-white leading-snug" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;" title="' + m.phase + '">' + m.phase + '</p><p class="text-[10px] text-slate-400">' + percent + '%</p></div>' +
                '<div class="relative h-4 bg-slate-900 rounded-md overflow-hidden">' +
                  tickLines +
                  (hasPlanned ? '<div class="absolute top-0 bottom-0 rounded-md" style="left:' + plannedLeft + '%;width:' + Math.max(2, plannedRight - plannedLeft) + '%;background:rgba(148,163,184,0.18);border:1px dashed rgba(148,163,184,0.4);"></div>' : '') +
                  (hasPlanned ? '<div class="absolute top-0 bottom-0 rounded-md" style="left:' + plannedLeft + '%;width:' + Math.max(2, (plannedRight - plannedLeft) * (percent / 100)) + '%;background:' + barColor + ';"></div>' : '') +
                '</div>' +
              '</div>';
            }).join('') + '</div></div>' : '';

            // Editing a phase expands that exact row into the form, in
            // place - no jump anywhere, not even within the table. There's
            // no specific row for a brand-new phase to anchor to, so Add
            // Phase keeps opening just above the table (addForm below).
            const table = '<div class="card rounded-xl overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-left text-[10px] text-slate-400 uppercase"><th class="p-3">Phase</th><th class="p-3">Planned</th><th class="p-3">Actual</th><th class="p-3">Status</th><th class="p-3"></th></tr></thead><tbody>' +
              (milestones.length > 0 ? milestones.map(function(m) {
                if (state.milestoneFormOpen && state.editingMilestoneId === m.id) {
                  return '<tr class="border-t-2 border-amber-400/50"><td colspan="5" class="p-0">' + renderMilestoneForm() + '</td></tr>';
                }
                const canDelete = hasRole('admin');
                return '<tr class="border-t border-slate-700/50"><td class="p-3 text-white font-medium">' + m.phase + '</td>' +
                  '<td class="p-3 text-slate-400 text-xs">' + (m.plannedStart ? formatDate(m.plannedStart) : '—') + ' &ndash; ' + (m.plannedEnd ? formatDate(m.plannedEnd) : '—') + '</td>' +
                  '<td class="p-3 text-slate-400 text-xs">' + (m.actualStart ? formatDate(m.actualStart) : '—') + ' &ndash; ' + (m.actualEnd ? formatDate(m.actualEnd) : '—') + '</td>' +
                  '<td class="p-3">' + statusBadge(statusLabel[m.status] || m.status, statusHex[m.status] || '#64748b') + '</td>' +
                  '<td class="p-3 text-right"><button onclick="openMilestoneForm(\\'' + m.id + '\\')" class="text-xs text-amber-400 hover:text-amber-300 mr-3">Edit</button>' + (canDelete ? '<button onclick="deleteMilestone(\\'' + m.id + '\\')" class="text-xs text-red-400 hover:text-red-300">Delete</button>' : '') + '</td></tr>';
              }).join('') : '<tr><td class="p-4 text-slate-400 text-sm" colspan="5">No milestones yet — add your first phase below.</td></tr>') +
            '</tbody></table></div>';

            const addForm = (state.milestoneFormOpen && !state.editingMilestoneId) ? renderMilestoneForm() : '';

            return '<div class="space-y-4 animate-fade-in">' +
              '<div class="flex items-center justify-between"><h1 class="font-display text-xl font-bold text-white">Schedule</h1><button onclick="openMilestoneForm(null)" class="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-medium text-sm flex items-center gap-2">' + icon('plus', 'w-4 h-4') + ' Add Phase</button></div>' +
              gantt + addForm + table +
            '</div>';
          }
          function openMilestoneForm(id) {
            if (id) {
              const m = state.milestones.find(function(x) { return x.id === id; });
              if (m) {
                state.editingMilestoneId = id;
                state.milestonePhase = m.phase || '';
                state.milestonePlannedStart = m.plannedStart ? String(m.plannedStart).split('T')[0] : '';
                state.milestonePlannedEnd = m.plannedEnd ? String(m.plannedEnd).split('T')[0] : '';
                state.milestoneActualStart = m.actualStart ? String(m.actualStart).split('T')[0] : '';
                state.milestoneActualEnd = m.actualEnd ? String(m.actualEnd).split('T')[0] : '';
                state.milestoneStatus = m.status || 'not_started';
                state.milestonePercent = m.percentComplete != null ? String(m.percentComplete) : '';
              }
            } else {
              state.editingMilestoneId = null;
              state.milestonePhase = ''; state.milestonePlannedStart = ''; state.milestonePlannedEnd = ''; state.milestoneActualStart = ''; state.milestoneActualEnd = ''; state.milestoneStatus = 'not_started'; state.milestonePercent = '';
            }
            state.milestoneFormOpen = true;
            render();
          }
          function closeMilestoneForm() { state.milestoneFormOpen = false; state.editingMilestoneId = null; render(); }
          function renderMilestoneForm() {
            const statuses = ['not_started', 'on_track', 'at_risk', 'delayed', 'complete'];
            return '<div class="card rounded-xl p-5 space-y-3">' +
              '<h3 class="font-display font-semibold text-white text-sm">' + (state.editingMilestoneId ? 'Edit Phase' : 'New Phase') + '</h3>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Phase Name</label><input type="text" value="' + state.milestonePhase + '" oninput="state.milestonePhase=this.value" placeholder="e.g. Racking Install" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
              '<div class="grid grid-cols-2 gap-3">' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Planned Start</label>' + calendarField('milestonePlannedStart') + '</div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Planned End</label>' + calendarField('milestonePlannedEnd') + '</div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Actual Start</label>' + calendarField('milestoneActualStart') + '</div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Actual End</label>' + calendarField('milestoneActualEnd') + '</div>' +
              '</div>' +
              '<div class="grid grid-cols-2 gap-3">' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Status</label><select oninput="state.milestoneStatus=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm">' + statuses.map(function(s) { return '<option value="' + s + '"' + (state.milestoneStatus === s ? ' selected' : '') + '>' + s.replace(/_/g, ' ') + '</option>'; }).join('') + '</select></div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">% Complete</label><input type="number" min="0" max="100" value="' + state.milestonePercent + '" oninput="state.milestonePercent=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
              '</div>' +
              '<div class="flex gap-3"><button onclick="closeMilestoneForm()" class="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-xl font-medium">Cancel</button><button onclick="saveMilestoneForm()" class="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-xl font-bold">Save</button></div>' +
            '</div>';
          }
          function saveMilestoneForm() {
            hapticFeedback();
            if (!state.milestonePhase || !state.milestonePhase.trim()) { alert('Enter a phase name.'); return; }
            const payload = {
              id: state.editingMilestoneId || undefined,
              projectId: state.currentProject?.id || 'proj_001',
              phase: state.milestonePhase.trim(),
              sortOrder: state.milestones.length,
              plannedStart: state.milestonePlannedStart || null,
              plannedEnd: state.milestonePlannedEnd || null,
              actualStart: state.milestoneActualStart || null,
              actualEnd: state.milestoneActualEnd || null,
              status: state.milestoneStatus,
              percentComplete: state.milestonePercent ? parseInt(state.milestonePercent) : 0,
              loggedBy: state.currentUser.id
            };
            const wasEditingId = state.editingMilestoneId;
            state.milestoneFormOpen = false;
            state.editingMilestoneId = null;
            let localId = null;
            if (wasEditingId) {
              const idx = state.milestones.findIndex(function(m) { return m.id === wasEditingId; });
              if (idx >= 0) state.milestones[idx] = Object.assign({}, state.milestones[idx], payload, { id: wasEditingId });
            } else {
              localId = 'local_' + Date.now();
              state.milestones.push(Object.assign({}, payload, { id: localId }));
            }
            render();
            saveMilestoneToServer(payload, wasEditingId, localId);
          }
          async function saveMilestoneToServer(payload, wasEditingId, localId) {
            try {
              const res = await fetch('/api/milestones', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
              const created = await res.json();
              if (!wasEditingId && created && created.id && localId) {
                const idx = state.milestones.findIndex(function(m) { return m.id === localId; });
                if (idx >= 0) { state.milestones[idx].id = created.id; render(); }
              }
            } catch (e) { console.error('Save milestone error:', e); }
          }
          function deleteMilestone(id) {
            if (!confirm('Delete this phase?')) return;
            state.milestones = state.milestones.filter(function(m) { return m.id !== id; });
            render();
            fetch('/api/milestones?id=' + id, { method: 'DELETE' }).catch(function(e) { console.error('Delete milestone error:', e); });
          }

          // DOCUMENTS & COI
          function triggerDocFileInput(kind) { document.getElementById('docFileInput-' + kind).click(); }
          // Document Library's file input accepts multiple files at once
          // (COI and Submittal attachments don't - each of those belongs to
          // one record with its own required fields a batch can't fill in
          // for you, so they stay single-file). Picking more than one file
          // there switches renderDocumentLibrary() into bulk mode: read
          // every file into a fixed-size array by index rather than
          // push()-ing as each FileReader finishes, since reads of
          // different-sized files don't finish in selection order.
          function handleDocFileSelect(event, kind) {
            const files = Array.from(event.target.files || []);
            if (files.length === 0) return;
            if (kind === 'document' && files.length > 1) {
              state.docPendingFile = null;
              const pending = new Array(files.length);
              let remaining = files.length;
              files.forEach(function(file, idx) {
                const reader = new FileReader();
                reader.onload = function(e) {
                  pending[idx] = { name: file.name, type: file.type, size: file.size, dataUrl: e.target.result };
                  remaining--;
                  if (remaining === 0) { state.docPendingFiles = pending; render(); }
                };
                reader.readAsDataURL(file);
              });
            } else {
              const file = files[0];
              const reader = new FileReader();
              reader.onload = function(e) {
                const fileInfo = { name: file.name, type: file.type, size: file.size, dataUrl: e.target.result };
                if (kind === 'document') { state.docPendingFile = fileInfo; state.docPendingFiles = []; }
                else if (kind === 'coi') state.coiPendingFile = fileInfo;
                else if (kind === 'submittal') state.subPendingFile = fileInfo;
                render();
              };
              reader.readAsDataURL(file);
            }
            event.target.value = '';
          }
          function renderDocuments() {
            const tabs = [{ id: 'library', label: 'Document Library' }, { id: 'coi', label: 'Insurance (COI)' }];
            const tabBar = '<div class="flex gap-2 mb-4 flex-wrap">' + tabs.map(function(t) { return '<button onclick="setDocumentsTab(\\'' + t.id + '\\')" class="mode-btn ' + (state.documentsTab === t.id ? 'mode-btn-active' : 'mode-btn-inactive') + '">' + t.label + '</button>'; }).join('') + '</div>';
            const body = state.documentsTab === 'library' ? renderDocumentLibrary() : renderCoiTracker();
            return '<div class="space-y-4 animate-fade-in">' +
              '<div class="flex items-center justify-between"><h1 class="font-display text-xl font-bold text-white">Documents &amp; Insurance</h1></div>' +
              tabBar + body +
            '</div>';
          }
          function setDocumentsTab(tab) { state.documentsTab = tab; render(); }
          function renderDocumentLibrary() {
            const categories = [
              { id: 'site_plans', label: 'Site Plans' }, { id: 'ifc_drawings', label: 'IFC Drawings' },
              { id: 'as_builts', label: 'As-Builts' }, { id: 'permits', label: 'Permits' },
              { id: 'specs', label: 'Specs' }, { id: 'other', label: 'Other' }
            ];
            const catLabel = {}; categories.forEach(function(c) { catLabel[c.id] = c.label; });
            const canDelete = hasRole('admin');
            // The file input always allows multiple selection for this tab.
            // Picking 2+ files switches the form below into bulk mode; picking
            // exactly 1 falls through to the classic single-file form (see
            // handleDocFileSelect), since that one file can still get a real
            // title and category.
            const fileInput = '<input type="file" id="docFileInput-document" class="hidden" multiple onchange="handleDocFileSelect(event, \\'document\\')">';
            const bulkMode = state.docPendingFiles && state.docPendingFiles.length > 1;
            let form;
            if (bulkMode) {
              const progress = state.docBulkProgress;
              const fileRows = state.docPendingFiles.map(function(f, idx) {
                return '<div class="flex items-center justify-between gap-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2">' +
                  '<div class="flex items-center gap-2 min-w-0">' + icon('file-text', 'w-4 h-4 text-slate-400 flex-shrink-0') + '<span class="text-sm text-white truncate">' + f.name + '</span></div>' +
                  (state.docSubmitting ? '' : '<button onclick="removeBulkDocFile(' + idx + ')" class="text-slate-400 hover:text-red-400 p-1 flex-shrink-0">' + icon('x', 'w-4 h-4') + '</button>') +
                '</div>';
              }).join('');
              form = '<div class="card rounded-xl p-5 space-y-3 mb-4">' +
                '<h3 class="font-display font-semibold text-white text-sm">Bulk Upload - ' + state.docPendingFiles.length + ' Files</h3>' +
                '<p class="text-xs text-slate-400">Each file\\'s title will be its file name, and category will be left blank for you to set later.</p>' +
                '<div class="space-y-2">' + fileRows + '</div>' +
                (progress ? '<p class="text-xs text-amber-400">Uploading ' + progress.current + ' of ' + progress.total + '...</p>' : '') +
                fileInput +
                '<div class="flex gap-2">' +
                  '<button onclick="clearBulkDocFiles()" ' + (state.docSubmitting ? 'disabled' : '') + ' class="flex-1 py-3 bg-slate-700 hover:bg-slate-600 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl font-bold">Cancel</button>' +
                  '<button onclick="submitBulkDocuments()" ' + (state.docSubmitting ? 'disabled' : '') + ' class="flex-1 py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed text-black rounded-xl font-bold flex items-center justify-center gap-2">' + (state.docSubmitting ? '<span class="spinner"></span><span>Uploading...</span>' : '<span>Upload ' + state.docPendingFiles.length + ' Files</span>') + '</button>' +
                '</div>' +
              '</div>';
            } else {
              form = '<div class="card rounded-xl p-5 space-y-3 mb-4">' +
                '<h3 class="font-display font-semibold text-white text-sm">Upload a Document</h3>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Title</label><input type="text" value="' + (state.docTitle || '') + '" oninput="state.docTitle=this.value" placeholder="e.g. IFC Drawing Set Rev 4" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Category</label><select oninput="state.docCategory=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm">' + categories.map(function(c) { return '<option value="' + c.id + '"' + (state.docCategory === c.id ? ' selected' : '') + '>' + c.label + '</option>'; }).join('') + '</select></div>' +
                fileInput +
                '<button onclick="triggerDocFileInput(\\'document\\')" class="capture-btn w-full py-3 rounded-xl flex items-center justify-center gap-2 text-slate-400 hover:text-white">' + icon('upload', 'w-5 h-5') + '<span class="font-medium text-sm">' + (state.docPendingFile ? state.docPendingFile.name : 'Choose File(s)') + '</span></button>' +
                '<p class="text-xs text-slate-500">Selecting more than one file switches to a bulk upload - each one is saved using its file name as the title, with no category.</p>' +
                '<button onclick="submitDocument()" ' + (state.docSubmitting ? 'disabled' : '') + ' class="w-full py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed text-black rounded-xl font-bold flex items-center justify-center gap-2">' + (state.docSubmitting ? '<span class="spinner"></span><span>Uploading...</span>' : '<span>Upload</span>') + '</button>' +
              '</div>';
            }
            const list = state.documents.length > 0 ? '<div class="space-y-2">' + state.documents.map(function(d) {
              return '<div class="card rounded-xl p-4 flex items-center justify-between gap-3"><a href="' + d.fileUrl + '" target="_blank" rel="noopener" class="flex items-center gap-3 flex-1 min-w-0">' + icon('file-text', 'w-5 h-5 text-slate-400 flex-shrink-0') + '<div class="min-w-0"><p class="text-sm font-medium text-white truncate">' + d.title + '</p><p class="text-xs text-slate-400">' + (catLabel[d.category] || d.category || 'Uncategorized') + ' · ' + d.uploadedBy + ' · ' + formatDate(d.createdAt) + '</p></div></a>' + (canDelete ? '<button onclick="deleteDocument(\\'' + d.id + '\\')" class="text-slate-400 hover:text-red-400 p-1 flex-shrink-0">' + icon('trash-2', 'w-4 h-4') + '</button>' : '') + '</div>';
            }).join('') + '</div>' : '<p class="text-sm text-slate-400">No documents uploaded yet.</p>';
            return form + list;
          }
          // Used to clear the Title/File fields and render() BEFORE the
          // upload even started, which was the only visible reaction to
          // tapping "Upload" - the new document then didn't appear in the
          // list until the two awaited round trips below (file upload,
          // then the /api/documents create) finished, with nothing in
          // between to show it was still working. Also meant a failed
          // upload silently lost the title the person had just typed.
          // Now mirrors the Production/Daily Log/Gallery pattern: disable
          // the button and show a spinner for the whole in-flight window,
          // and only clear the form (and only then) once the upload has
          // actually succeeded.
          function submitDocument() {
            if (state.docSubmitting) return;
            hapticFeedback();
            if (!state.docTitle || !state.docTitle.trim()) { alert('Enter a title.'); return; }
            if (!state.docPendingFile) { alert('Choose a file to upload.'); return; }
            state.docSubmitting = true;
            render();
            saveDocument(state.docTitle.trim(), state.docCategory, state.docPendingFile);
          }
          // Shared by the classic single-file form (saveDocument) and bulk
          // upload (submitBulkDocuments): stages the file to the bucket, then
          // records it against the project. Throws on either step's failure
          // so each caller decides how to report it (one alert vs. a per-file
          // tally across a batch).
          async function uploadAndCreateDocument(title, category, file) {
            const projectId = state.currentProject?.id || 'proj_001';
            const upRes = await fetch('/api/upload-document', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dataUrl: file.dataUrl, context: 'document' }) });
            const upData = await upRes.json();
            if (!upData.url) throw new Error('Document upload failed');
            const res = await fetch('/api/documents', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId, title, category: category || undefined, fileKey: upData.key, fileUrl: upData.url, fileType: upData.contentType, fileSize: upData.size, uploadedBy: state.currentUser.id, filePendingUpload: !!upData.pendingUpload, fileUploadContext: 'document' }) });
            const created = await res.json();
            if (!created || !created.id) throw new Error('Document create failed');
            return created;
          }
          async function saveDocument(title, category, file) {
            try {
              const created = await uploadAndCreateDocument(title, category, file);
              state.documents.unshift({ id: created.id, title: created.title, category: created.category, fileUrl: created.fileUrl, fileType: created.fileType, fileSize: created.fileSize, uploadedBy: state.currentUser.name, createdAt: created.createdAt });
              state.docTitle = ''; state.docPendingFile = null;
              showToast('Document uploaded.', 'success');
            } catch (e) {
              console.error('Save document error:', e);
              showToast('Failed to upload document - check your connection and try again.', 'error');
            } finally {
              state.docSubmitting = false;
              render();
            }
          }
          // Bulk path for the Document Library: titles default to each
          // file's own name and category is left blank (null), per Glen's
          // request - there's no reliable way to guess a category from a
          // file name. Uploads go one at a time (not in parallel, matching
          // how uploadPendingPhotos works elsewhere) with live progress, and
          // one file failing doesn't stop the rest of the batch.
          async function submitBulkDocuments() {
            if (state.docSubmitting) return;
            const files = state.docPendingFiles.slice();
            if (files.length === 0) return;
            hapticFeedback();
            state.docSubmitting = true;
            state.docBulkProgress = { current: 0, total: files.length };
            render();
            let succeeded = 0; const failed = [];
            for (let i = 0; i < files.length; i++) {
              const file = files[i];
              state.docBulkProgress = { current: i + 1, total: files.length };
              render();
              try {
                const created = await uploadAndCreateDocument(file.name, '', file);
                state.documents.unshift({ id: created.id, title: created.title, category: created.category, fileUrl: created.fileUrl, fileType: created.fileType, fileSize: created.fileSize, uploadedBy: state.currentUser.name, createdAt: created.createdAt });
                succeeded++;
              } catch (e) {
                console.error('Bulk document upload error:', e);
                failed.push(file.name);
              }
            }
            state.docSubmitting = false;
            state.docBulkProgress = null;
            state.docPendingFiles = [];
            if (failed.length === 0) {
              showToast('Uploaded ' + succeeded + ' document' + (succeeded === 1 ? '' : 's') + '.', 'success');
            } else if (succeeded === 0) {
              showToast('Failed to upload ' + failed.length + ' document' + (failed.length === 1 ? '' : 's') + ' - check your connection and try again.', 'error');
            } else {
              showToast('Uploaded ' + succeeded + ' of ' + files.length + ' documents - ' + failed.length + ' failed.', 'error');
            }
            render();
          }
          function removeBulkDocFile(idx) {
            state.docPendingFiles = state.docPendingFiles.filter(function(f, i) { return i !== idx; });
            render();
          }
          function clearBulkDocFiles() {
            state.docPendingFiles = [];
            render();
          }
          function deleteDocument(id) {
            if (!confirm('Delete this document?')) return;
            state.documents = state.documents.filter(function(d) { return d.id !== id; });
            render();
            fetch('/api/documents?id=' + id, { method: 'DELETE' }).catch(function(e) { console.error('Delete document error:', e); });
          }
          function renderCoiTracker() {
            const coverageTypes = [
              { id: 'general_liability', label: 'General Liability' }, { id: 'workers_comp', label: 'Workers Comp' },
              { id: 'auto_liability', label: 'Auto Liability' }, { id: 'umbrella', label: 'Umbrella' }, { id: 'other', label: 'Other' }
            ];
            const covLabel = {}; coverageTypes.forEach(function(c) { covLabel[c.id] = c.label; });
            const canDelete = hasRole('admin');
            function coiStatus(expiresAt) {
              const days = Math.floor((parseLocalDate(expiresAt).getTime() - Date.now()) / 86400000);
              if (days < 0) return { label: 'Expired', hex: '#ef4444' };
              if (days <= 30) return { label: 'Expiring Soon', hex: '#eab308' };
              return { label: 'Valid', hex: '#22c55e' };
            }
            const form = '<div class="card rounded-xl p-5 space-y-3 mb-4">' +
              '<h3 class="font-display font-semibold text-white text-sm">Add a Certificate</h3>' +
              '<div class="grid grid-cols-2 gap-3">' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Subcontractor</label><select oninput="state.coiSubcontractorId=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"><option value="">Select…</option>' + state.subcontractors.map(function(s) { return '<option value="' + s.id + '"' + (state.coiSubcontractorId === s.id ? ' selected' : '') + '>' + s.name + '</option>'; }).join('') + '</select></div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Coverage</label><select oninput="state.coiCoverageType=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm">' + coverageTypes.map(function(c) { return '<option value="' + c.id + '"' + (state.coiCoverageType === c.id ? ' selected' : '') + '>' + c.label + '</option>'; }).join('') + '</select></div>' +
              '</div>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Expires</label>' + calendarField('coiExpiresAt') + '</div>' +
              '<input type="file" id="docFileInput-coi" class="hidden" onchange="handleDocFileSelect(event, \\'coi\\')">' +
              '<button onclick="triggerDocFileInput(\\'coi\\')" class="capture-btn w-full py-3 rounded-xl flex items-center justify-center gap-2 text-slate-400 hover:text-white">' + icon('upload', 'w-5 h-5') + '<span class="font-medium text-sm">' + (state.coiPendingFile ? state.coiPendingFile.name : 'Attach Certificate (optional)') + '</span></button>' +
              '<button onclick="submitCoi()" ' + (state.coiSubmitting ? 'disabled' : '') + ' class="w-full py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed text-black rounded-xl font-bold flex items-center justify-center gap-2">' + (state.coiSubmitting ? '<span class="spinner"></span><span>Saving...</span>' : '<span>Add Certificate</span>') + '</button>' +
            '</div>';
            const expiredOrSoon = state.cois.filter(function(c) { return coiStatus(c.expiresAt).label !== 'Valid'; });
            const warnBanner = expiredOrSoon.length > 0 ? '<div class="mb-4 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-medium" style="background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); color: #f87171;">' + icon('alert-triangle', 'w-4 h-4 flex-shrink-0') + '<span>' + expiredOrSoon.length + ' certificate' + (expiredOrSoon.length === 1 ? ' is' : 's are') + ' expired or expiring within 30 days.</span></div>' : '';
            const table = '<div class="card rounded-xl overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-left text-[10px] text-slate-400 uppercase"><th class="p-3">Subcontractor</th><th class="p-3">Coverage</th><th class="p-3">Expires</th><th class="p-3">Status</th><th class="p-3"></th></tr></thead><tbody>' +
              (state.cois.length > 0 ? state.cois.map(function(c) {
                const st = coiStatus(c.expiresAt);
                return '<tr class="border-t border-slate-700/50"><td class="p-3 text-white font-medium">' + c.subcontractor + '</td><td class="p-3 text-slate-400 text-xs">' + (covLabel[c.coverageType] || c.coverageType) + '</td><td class="p-3 text-slate-400 text-xs">' + formatDate(c.expiresAt) + '</td><td class="p-3">' + statusBadge(st.label, st.hex) + '</td><td class="p-3 text-right">' + (canDelete ? '<button onclick="deleteCoi(\\'' + c.id + '\\')" class="text-xs text-red-400 hover:text-red-300">Delete</button>' : '') + '</td></tr>';
              }).join('') : '<tr><td class="p-4 text-slate-400 text-sm" colspan="5">No certificates on file yet.</td></tr>') +
            '</tbody></table></div>';
            return form + warnBanner + table;
          }
          function submitCoi() {
            if (state.coiSubmitting) return;
            hapticFeedback();
            if (!state.coiSubcontractorId || !state.coiExpiresAt) { alert('Select a subcontractor and expiration date.'); return; }
            state.coiSubmitting = true;
            render();
            saveCoi(state.coiSubcontractorId, state.coiCoverageType, state.coiExpiresAt, state.coiPendingFile);
          }
          async function saveCoi(subcontractorId, coverageType, expiresAt, file) {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              let fileKey = null, fileUrl = null, filePendingUpload = false;
              if (file) {
                const upRes = await fetch('/api/upload-document', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dataUrl: file.dataUrl, context: 'coi' }) });
                const upData = await upRes.json();
                fileKey = upData.key || null; fileUrl = upData.url || null; filePendingUpload = !!upData.pendingUpload;
              }
              const res = await fetch('/api/coi', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId, subcontractorId, coverageType, expiresAt, fileKey, fileUrl, loggedBy: state.currentUser.id, filePendingUpload, fileUploadContext: 'coi' }) });
              const created = await res.json();
              if (created && created.id) {
                const sub = state.subcontractors.find(function(s) { return s.id === subcontractorId; });
                state.cois.unshift({ id: created.id, subcontractorId, subcontractor: sub ? sub.name : 'Unknown', coverageType, expiresAt: created.expiresAt, fileUrl, createdAt: created.createdAt });
                state.coiSubcontractorId = ''; state.coiExpiresAt = ''; state.coiPendingFile = null;
                showToast('Certificate added.', 'success');
              } else {
                throw new Error('COI create failed');
              }
            } catch (e) {
              console.error('Save COI error:', e);
              showToast('Failed to save certificate - check your connection and try again.', 'error');
            } finally {
              state.coiSubmitting = false;
              render();
            }
          }
          function deleteCoi(id) {
            if (!confirm('Delete this certificate?')) return;
            state.cois = state.cois.filter(function(c) { return c.id !== id; });
            render();
            fetch('/api/coi?id=' + id, { method: 'DELETE' }).catch(function(e) { console.error('Delete COI error:', e); });
          }

          // RFIS & SUBMITTALS
          function renderRfiSubmittals() {
            const tabs = [{ id: 'rfis', label: 'RFIs' }, { id: 'submittals', label: 'Submittals' }];
            const tabBar = '<div class="flex gap-2 mb-4 flex-wrap">' + tabs.map(function(t) { return '<button onclick="setRfiSubmittalsTab(\\'' + t.id + '\\')" class="mode-btn ' + (state.rfiSubmittalsTab === t.id ? 'mode-btn-active' : 'mode-btn-inactive') + '">' + t.label + '</button>'; }).join('') + '</div>';
            const body = state.rfiSubmittalsTab === 'rfis' ? renderRfisTab() : renderSubmittalsTab();
            return '<div class="space-y-4 animate-fade-in">' +
              '<div class="flex items-center justify-between"><h1 class="font-display text-xl font-bold text-white">RFIs &amp; Submittals</h1></div>' +
              tabBar + body +
            '</div>';
          }
          function setRfiSubmittalsTab(tab) { state.rfiSubmittalsTab = tab; render(); }

          const RFI_CATEGORIES = [
            { id: 'civil', label: 'Civil' }, { id: 'structural', label: 'Structural' },
            { id: 'electrical', label: 'Electrical' }, { id: 'racking', label: 'Racking' }, { id: 'other', label: 'Other' }
          ];
          // Tracks the in-flight save promise for each locally-created RFI,
          // keyed by its temporary "local_..." id. If the user answers,
          // closes, reopens, or deletes an RFI before its create request has
          // resolved (spotty jobsite connectivity makes this common),
          // resolveRfiId waits for that save and swaps in the real server id
          // instead of firing the mutation against an id that never existed
          // server-side.
          const pendingRfiSaves = {};
          async function resolveRfiId(id) {
            if (typeof id !== 'string' || id.indexOf('local_') !== 0) return id;
            const pending = pendingRfiSaves[id];
            if (!pending) return id;
            const realId = await pending;
            return realId || id;
          }
          function renderRfisTab() {
            const catLabel = {}; RFI_CATEGORIES.forEach(function(c) { catLabel[c.id] = c.label; });
            const canDelete = hasRole('admin');
            const canAnswer = hasRole('manager');
            const openCount = state.rfis.filter(function(r) { return r.status !== 'closed'; }).length;
            const blockingCount = state.rfis.filter(function(r) { return r.blocking && r.status !== 'closed'; }).length;
            const statRow = '<div class="grid grid-cols-2 gap-3 mb-4">' +
              '<div class="card rounded-xl p-4"><p class="text-2xl font-bold text-white">' + openCount + '</p><p class="text-xs text-slate-400">Open RFIs</p></div>' +
              '<div class="card rounded-xl p-4"><p class="text-2xl font-bold ' + (blockingCount > 0 ? 'text-red-400' : 'text-white') + '">' + blockingCount + '</p><p class="text-xs text-slate-400">Blocking Work</p></div>' +
            '</div>';

            const form = '<div class="card rounded-xl p-5 space-y-3 mb-4">' +
              '<h3 class="font-display font-semibold text-white text-sm">Submit an RFI</h3>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Subject</label><input type="text" value="' + (state.rfiSubject || '') + '" oninput="state.rfiSubject=this.value" placeholder="e.g. Pile embedment conflict at row 12" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
              '<div class="grid grid-cols-2 gap-3">' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Category</label><select oninput="state.rfiCategory=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm">' + RFI_CATEGORIES.map(function(c) { return '<option value="' + c.id + '"' + (state.rfiCategory === c.id ? ' selected' : '') + '>' + c.label + '</option>'; }).join('') + '</select></div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Submitted To</label><input type="text" value="' + (state.rfiSubmittedTo || '') + '" oninput="state.rfiSubmittedTo=this.value" placeholder="e.g. EPC Engineer" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
              '</div>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Question</label><textarea oninput="state.rfiQuestion=this.value" rows="3" placeholder="What needs to be answered?" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm">' + (state.rfiQuestion || '') + '</textarea></div>' +
              '<label class="flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" ' + (state.rfiBlocking ? 'checked' : '') + ' onchange="state.rfiBlocking=this.checked" class="w-4 h-4"> This is blocking work</label>' +
              renderPhotoCapture('rfi') +
              '<button onclick="submitRfi()" class="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-xl font-bold">Submit RFI</button>' +
            '</div>';

            const rfiFilters = [{ id: 'open', label: 'Open' }, { id: 'answered', label: 'Answered' }, { id: 'closed', label: 'Closed' }, { id: 'all', label: 'All' }];
            const filterBar = '<div class="flex gap-1 p-1 bg-slate-800/50 rounded-xl overflow-x-auto max-w-md">' + rfiFilters.map(function(f) { return '<button onclick="setRfiFilter(\\'' + f.id + '\\')" class="flex-1 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ' + (state.rfiFilter === f.id ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white') + '">' + f.label + '</button>'; }).join('') + '</div>';
            const filteredRfis = state.rfiFilter === 'all' ? state.rfis : state.rfis.filter(function(r) { return r.status === state.rfiFilter; });

            const cards = filteredRfis.length > 0 ? '<div class="space-y-3">' + filteredRfis.map(function(r) {
              const statusHex = r.status === 'open' ? '#eab308' : r.status === 'answered' ? '#3b82f6' : '#22c55e';
              const statusLabel = r.status === 'open' ? 'Open' : r.status === 'answered' ? 'Answered' : 'Closed';
              const previousAnswer = r.answer ? '<div class="mt-3 pt-3 border-t border-slate-700/50"><p class="text-xs text-slate-400 mb-1">' + (r.status === 'open' ? 'Previous answer:' : 'Answer:') + '</p><p class="text-sm text-slate-300">' + r.answer + '</p></div>' : '';
              const answerInput = r.status === 'open' && canAnswer ?
                '<div class="' + (r.answer ? 'mt-2' : 'mt-3 pt-3 border-t border-slate-700/50') + ' space-y-2"><textarea id="rfiAnswerInput-' + r.id + '" oninput="state.rfiAnswerDraft[\\'' + r.id + '\\']=this.value" rows="2" placeholder="Type an answer…" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm">' + (state.rfiAnswerDraft[r.id] || '') + '</textarea><button onclick="submitRfiAnswer(\\'' + r.id + '\\')" class="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium">Answer</button></div>' : '';
              const answerBox = previousAnswer + answerInput;
              return '<div class="card rounded-xl p-4">' +
                '<div class="flex items-start justify-between gap-3">' +
                  '<div class="min-w-0"><p class="text-sm font-medium text-white">' + r.number + ': ' + r.subject + '</p><p class="text-xs text-slate-400">' + (catLabel[r.category] || r.category) + (r.submittedTo ? ' · to ' + r.submittedTo : '') + ' · ' + r.submittedBy + ' · ' + formatDate(r.createdAt) + '</p></div>' +
                  '<div class="flex items-center gap-2 flex-shrink-0">' + (r.blocking ? statusBadge('Blocking', '#ef4444') : '') + statusBadge(statusLabel, statusHex) + '</div>' +
                '</div>' +
                '<p class="text-sm text-slate-300 mt-2">' + r.question + '</p>' +
                (r.photos && r.photos.length > 0 ? '<div class="photo-grid mt-2">' + r.photos.map(function(p) { return '<div class="photo-thumb"><img src="' + p.url + '" alt="RFI photo"></div>'; }).join('') + '</div>' : '') +
                answerBox +
                '<div class="flex items-center gap-3 mt-3">' +
                  (r.status === 'answered' && canAnswer ? '<button onclick="closeRfi(\\'' + r.id + '\\')" class="text-xs text-green-400 hover:text-green-300 font-medium">Mark Closed</button>' : '') +
                  (r.status === 'closed' && canAnswer ? '<button onclick="reopenRfi(\\'' + r.id + '\\')" class="text-xs text-amber-400 hover:text-amber-300 font-medium">Reopen</button>' : '') +
                  (canDelete ? '<button onclick="deleteRfi(\\'' + r.id + '\\')" class="text-xs text-red-400 hover:text-red-300">Delete</button>' : '') +
                '</div>' +
              '</div>';
            }).join('') + '</div>' : '<p class="text-sm text-slate-400">No ' + (state.rfiFilter === 'all' ? '' : state.rfiFilter + ' ') + 'RFIs.</p>';

            return statRow + form + filterBar + cards;
          }
          function setRfiFilter(f) { state.rfiFilter = f; render(); }
          function submitRfi() {
            hapticFeedback();
            if (!state.rfiSubject || !state.rfiSubject.trim() || !state.rfiQuestion || !state.rfiQuestion.trim()) { alert('Enter a subject and question.'); return; }
            const localPhotos = state.rfiPhotos.map(function(p) { return { url: p.url, timestamp: p.timestamp, gps: p.gps }; });
            const rfi = { id: 'local_' + Date.now(), number: '—', subject: state.rfiSubject.trim(), category: state.rfiCategory, submittedTo: state.rfiSubmittedTo || null, question: state.rfiQuestion.trim(), blocking: !!state.rfiBlocking, status: 'open', answer: null, photos: localPhotos, submittedBy: state.currentUser.name, createdAt: new Date().toISOString() };
            state.rfis.unshift(rfi);
            const photosToUpload = state.rfiPhotos;
            state.rfiSubject = ''; state.rfiSubmittedTo = ''; state.rfiQuestion = ''; state.rfiBlocking = false; state.rfiPhotos = [];
            render();
            pendingRfiSaves[rfi.id] = saveRfi(rfi, photosToUpload);
          }
          async function saveRfi(rfi, photosToUpload) {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const uploadedPhotos = await uploadPendingPhotos(photosToUpload, 'rfi', null);
              const res = await fetch('/api/rfis', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId, subject: rfi.subject, category: rfi.category, submittedTo: rfi.submittedTo, question: rfi.question, blocking: rfi.blocking, photos: uploadedPhotos, submittedBy: state.currentUser.id }) });
              const created = await res.json();
              if (created && created.id) {
                const idx = state.rfis.findIndex(function(r) { return r.id === rfi.id; });
                if (idx >= 0) { state.rfis[idx].id = created.id; state.rfis[idx].number = created.number; state.rfis[idx].photos = uploadedPhotos; render(); }
                return created.id;
              }
              return null;
            } catch (e) { console.error('Save RFI error:', e); return null; }
            finally { delete pendingRfiSaves[rfi.id]; }
          }
          async function submitRfiAnswer(id) {
            const answer = (state.rfiAnswerDraft[id] || '').trim();
            if (!answer) { alert('Enter an answer.'); return; }
            hapticFeedback();
            const realId = await resolveRfiId(id);
            delete state.rfiAnswerDraft[id];
            const idx = state.rfis.findIndex(function(r) { return r.id === realId; });
            if (idx >= 0) { state.rfis[idx].status = 'answered'; state.rfis[idx].answer = answer; }
            render();
            fetch('/api/rfis', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: realId, status: 'answered', answer: answer, projectId: state.currentProject?.id || 'proj_001' }) }).catch(function(e) { console.error('Answer RFI error:', e); });
          }
          async function closeRfi(id) {
            hapticFeedback();
            const realId = await resolveRfiId(id);
            const idx = state.rfis.findIndex(function(r) { return r.id === realId; });
            if (idx >= 0) state.rfis[idx].status = 'closed';
            render();
            fetch('/api/rfis', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: realId, status: 'closed', projectId: state.currentProject?.id || 'proj_001' }) }).catch(function(e) { console.error('Close RFI error:', e); });
          }
          async function reopenRfi(id) {
            hapticFeedback();
            const realId = await resolveRfiId(id);
            const idx = state.rfis.findIndex(function(r) { return r.id === realId; });
            if (idx >= 0) state.rfis[idx].status = 'open';
            render();
            fetch('/api/rfis', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: realId, status: 'open', projectId: state.currentProject?.id || 'proj_001' }) }).catch(function(e) { console.error('Reopen RFI error:', e); });
          }
          async function deleteRfi(id) {
            if (!confirm('Delete this RFI?')) return;
            const realId = await resolveRfiId(id);
            state.rfis = state.rfis.filter(function(r) { return r.id !== realId; });
            render();
            fetch('/api/rfis?id=' + realId, { method: 'DELETE' }).catch(function(e) { console.error('Delete RFI error:', e); });
          }

          const SUBMITTAL_TYPES = [
            { id: 'product_data', label: 'Product Data' }, { id: 'shop_drawing', label: 'Shop Drawing' },
            { id: 'sample', label: 'Sample' }, { id: 'certificate', label: 'Certificate' }
          ];
          const SUBMITTAL_STATUSES = [
            { id: 'pending', label: 'Pending', hex: '#64748b' }, { id: 'submitted', label: 'Submitted', hex: '#3b82f6' },
            { id: 'under_review', label: 'Under Review', hex: '#eab308' }, { id: 'approved', label: 'Approved', hex: '#22c55e' },
            { id: 'approved_as_noted', label: 'Approved as Noted', hex: '#22c55e' }, { id: 'revise_resubmit', label: 'Revise & Resubmit', hex: '#f97316' },
            { id: 'rejected', label: 'Rejected', hex: '#ef4444' }
          ];
          // Same id-race protection as pendingRfiSaves/resolveRfiId, for Submittals.
          const pendingSubmittalSaves = {};
          async function resolveSubmittalId(id) {
            if (typeof id !== 'string' || id.indexOf('local_') !== 0) return id;
            const pending = pendingSubmittalSaves[id];
            if (!pending) return id;
            const realId = await pending;
            return realId || id;
          }
          function renderSubmittalsTab() {
            const typeLabel = {}; SUBMITTAL_TYPES.forEach(function(t) { typeLabel[t.id] = t.label; });
            const statusMeta = {}; SUBMITTAL_STATUSES.forEach(function(s) { statusMeta[s.id] = s; });
            const canDelete = hasRole('admin');
            const canReview = hasRole('manager');
            const notDoneStatuses = ['approved', 'approved_as_noted', 'rejected'];
            const openCount = state.submittals.filter(function(s) { return notDoneStatuses.indexOf(s.status) === -1; }).length;
            const overdueCount = state.submittals.filter(function(s) { return s.dueDate && parseLocalDate(s.dueDate).getTime() < Date.now() && notDoneStatuses.indexOf(s.status) === -1; }).length;
            const statRow = '<div class="grid grid-cols-2 gap-3 mb-4">' +
              '<div class="card rounded-xl p-4"><p class="text-2xl font-bold text-white">' + openCount + '</p><p class="text-xs text-slate-400">In Review</p></div>' +
              '<div class="card rounded-xl p-4"><p class="text-2xl font-bold ' + (overdueCount > 0 ? 'text-red-400' : 'text-white') + '">' + overdueCount + '</p><p class="text-xs text-slate-400">Overdue</p></div>' +
            '</div>';
            const warnBanner = overdueCount > 0 ? '<div class="mb-4 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-medium" style="background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); color: #f87171;">' + icon('alert-triangle', 'w-4 h-4 flex-shrink-0') + '<span>' + overdueCount + ' submittal' + (overdueCount === 1 ? ' is' : 's are') + ' past its due date.</span></div>' : '';

            const form = '<div class="card rounded-xl p-5 space-y-3 mb-4">' +
              '<h3 class="font-display font-semibold text-white text-sm">New Submittal</h3>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Spec Section</label><input type="text" value="' + (state.subSpecSection || '') + '" oninput="state.subSpecSection=this.value" placeholder="e.g. 33 11 00" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
              '<div class="grid grid-cols-2 gap-3">' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Type</label><select oninput="state.subType=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm">' + SUBMITTAL_TYPES.map(function(t) { return '<option value="' + t.id + '"' + (state.subType === t.id ? ' selected' : '') + '>' + t.label + '</option>'; }).join('') + '</select></div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Related Material</label><select oninput="state.subMaterialId=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"><option value="">None</option>' + state.materials.map(function(m) { return '<option value="' + m.id + '"' + (state.subMaterialId === m.id ? ' selected' : '') + '>' + m.name + '</option>'; }).join('') + '</select></div>' +
              '</div>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Due Date</label>' + calendarField('subDueDate') + '</div>' +
              '<input type="file" id="docFileInput-submittal" class="hidden" onchange="handleDocFileSelect(event, \\'submittal\\')">' +
              '<button onclick="triggerDocFileInput(\\'submittal\\')" class="capture-btn w-full py-3 rounded-xl flex items-center justify-center gap-2 text-slate-400 hover:text-white">' + icon('upload', 'w-5 h-5') + '<span class="font-medium text-sm">' + (state.subPendingFile ? state.subPendingFile.name : 'Attach File (optional)') + '</span></button>' +
              '<button onclick="submitSubmittal()" class="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-xl font-bold">Add Submittal</button>' +
            '</div>';

            const subFilters = [{ id: 'all', label: 'All' }].concat(SUBMITTAL_STATUSES.map(function(s) { return { id: s.id, label: s.label }; }));
            const filterBar = '<div class="flex gap-1 p-1 bg-slate-800/50 rounded-xl overflow-x-auto mb-4">' + subFilters.map(function(f) { return '<button onclick="setSubFilter(\\'' + f.id + '\\')" class="px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ' + (state.subFilter === f.id ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white') + '">' + f.label + '</button>'; }).join('') + '</div>';
            const filteredSubmittals = state.subFilter === 'all' ? state.submittals : state.submittals.filter(function(s) { return s.status === state.subFilter; });

            const table = '<div class="card rounded-xl overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-left text-[10px] text-slate-400 uppercase"><th class="p-3">Number</th><th class="p-3">Spec Section</th><th class="p-3">Type</th><th class="p-3">Rev</th><th class="p-3">Due</th><th class="p-3">Status</th><th class="p-3"></th></tr></thead><tbody>' +
              (filteredSubmittals.length > 0 ? filteredSubmittals.map(function(s) {
                const meta = statusMeta[s.status] || { label: s.status, hex: '#64748b' };
                const canAdvance = notDoneStatuses.indexOf(s.status) === -1;
                const overdue = s.dueDate && parseLocalDate(s.dueDate).getTime() < Date.now() && canAdvance;
                const reopenLink = canReview && !canAdvance ? ' <button onclick="reopenSubmittal(\\'' + s.id + '\\')" class="text-xs text-amber-400 hover:text-amber-300 ml-2">Reopen</button>' : '';
                const statusSelect = (canReview && canAdvance ? '<select onchange="advanceSubmittal(\\'' + s.id + '\\', this.value)" class="bg-slate-900 border border-slate-600 rounded-lg px-2 py-1 text-white text-xs">' + SUBMITTAL_STATUSES.map(function(st) { return '<option value="' + st.id + '"' + (s.status === st.id ? ' selected' : '') + '>' + st.label + '</option>'; }).join('') + '</select>' : statusBadge(meta.label, meta.hex)) + reopenLink;
                return '<tr class="border-t border-slate-700/50"><td class="p-3 text-white font-medium">' + s.number + '</td><td class="p-3 text-slate-400 text-xs">' + s.specSection + (s.materialName ? ' · ' + s.materialName : '') + '</td><td class="p-3 text-slate-400 text-xs">' + (typeLabel[s.type] || s.type) + '</td><td class="p-3 text-slate-400 text-xs">' + s.revision + '</td><td class="p-3 text-xs ' + (overdue ? 'text-red-400 font-medium' : 'text-slate-400') + '">' + (s.dueDate ? formatDate(s.dueDate) : '—') + '</td><td class="p-3">' + statusSelect + '</td><td class="p-3 text-right">' + (s.fileUrl ? '<a href="' + s.fileUrl + '" target="_blank" rel="noopener" class="text-xs text-blue-400 hover:text-blue-300 mr-2">View</a>' : '') + (canDelete ? '<button onclick="deleteSubmittal(\\'' + s.id + '\\')" class="text-xs text-red-400 hover:text-red-300">Delete</button>' : '') + '</td></tr>';
              }).join('') : '<tr><td class="p-4 text-slate-400 text-sm" colspan="7">No ' + (state.subFilter === 'all' ? 'submittals tracked' : 'matching submittals') + ' yet.</td></tr>') +
            '</tbody></table></div>';

            return statRow + warnBanner + form + filterBar + table;
          }
          function setSubFilter(f) { state.subFilter = f; render(); }
          function submitSubmittal() {
            hapticFeedback();
            if (!state.subSpecSection || !state.subSpecSection.trim()) { alert('Enter a spec section.'); return; }
            const specSection = state.subSpecSection.trim(), type = state.subType, materialId = state.subMaterialId || null, dueDate = state.subDueDate || null, file = state.subPendingFile;
            const material = materialId ? state.materials.find(function(m) { return m.id === materialId; }) : null;
            const localId = 'local_' + Date.now();
            state.submittals.unshift({ id: localId, number: '—', specSection: specSection, type: type, revision: 0, status: 'pending', dueDate: dueDate, fileUrl: null, materialId: materialId, materialName: material ? material.name : null, submittedBy: state.currentUser.name, createdAt: new Date().toISOString() });
            state.subSpecSection = ''; state.subType = 'product_data'; state.subMaterialId = ''; state.subDueDate = ''; state.subPendingFile = null;
            render();
            pendingSubmittalSaves[localId] = saveSubmittal(localId, specSection, type, materialId, dueDate, file);
          }
          async function saveSubmittal(localId, specSection, type, materialId, dueDate, file) {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              let fileKey = null, fileUrl = null, filePendingUpload = false;
              if (file) {
                const upRes = await fetch('/api/upload-document', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dataUrl: file.dataUrl, context: 'submittal' }) });
                const upData = await upRes.json();
                fileKey = upData.key || null; fileUrl = upData.url || null; filePendingUpload = !!upData.pendingUpload;
              }
              const res = await fetch('/api/submittals', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId, specSection, type, materialId, dueDate, fileKey, fileUrl, submittedBy: state.currentUser.id, filePendingUpload, fileUploadContext: 'submittal' }) });
              const created = await res.json();
              if (created && created.id) {
                const idx = state.submittals.findIndex(function(s) { return s.id === localId; });
                if (idx >= 0) { state.submittals[idx].id = created.id; state.submittals[idx].number = created.number; state.submittals[idx].fileUrl = fileUrl; render(); }
                return created.id;
              }
              return null;
            } catch (e) { console.error('Save submittal error:', e); return null; }
            finally { delete pendingSubmittalSaves[localId]; }
          }
          async function advanceSubmittal(id, status) {
            hapticFeedback();
            const realId = await resolveSubmittalId(id);
            const idx = state.submittals.findIndex(function(s) { return s.id === realId; });
            if (idx >= 0) {
              if (status === 'revise_resubmit') state.submittals[idx].revision = (state.submittals[idx].revision || 0) + 1;
              state.submittals[idx].status = status;
            }
            render();
            fetch('/api/submittals', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: realId, status: status, projectId: state.currentProject?.id || 'proj_001' }) }).catch(function(e) { console.error('Advance submittal error:', e); });
          }
          async function reopenSubmittal(id) {
            hapticFeedback();
            const realId = await resolveSubmittalId(id);
            const idx = state.submittals.findIndex(function(s) { return s.id === realId; });
            if (idx >= 0) state.submittals[idx].status = 'under_review';
            render();
            fetch('/api/submittals', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: realId, status: 'under_review', projectId: state.currentProject?.id || 'proj_001' }) }).catch(function(e) { console.error('Reopen submittal error:', e); });
          }
          async function deleteSubmittal(id) {
            if (!confirm('Delete this submittal?')) return;
            const realId = await resolveSubmittalId(id);
            state.submittals = state.submittals.filter(function(s) { return s.id !== realId; });
            render();
            fetch('/api/submittals?id=' + realId, { method: 'DELETE' }).catch(function(e) { console.error('Delete submittal error:', e); });
          }

          // MATERIALS - bill of materials vs. delivered, with a delivery log.
          function renderMaterials() {
            const canDelete = hasRole('admin');
            function materialStatus(m) {
              // Complete and On Track were both '#22c55e' here too - same
              // collision just fixed on the Schedule tab (see statusHex
              // in renderSchedule). Blue for Complete, matching that fix
              // and the existing "Completed" project-status color.
              if (m.orderedQty > 0 && m.deliveredQty >= m.orderedQty) return statusBadge('Complete', '#3b82f6');
              if (m.expectedDate && parseLocalDate(m.expectedDate).getTime() < Date.now() && m.deliveredQty < m.orderedQty) return statusBadge('Behind', '#ef4444');
              if (m.deliveredQty > 0) return statusBadge('On Track', '#22c55e');
              return statusBadge('Not Started', '#64748b');
            }
            const behind = state.materials.filter(function(m) { return m.expectedDate && parseLocalDate(m.expectedDate).getTime() < Date.now() && m.deliveredQty < m.orderedQty; });
            const warnBanner = behind.length > 0 ? '<div class="mb-4 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-medium" style="background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); color: #f87171;">' + icon('alert-triangle', 'w-4 h-4 flex-shrink-0') + '<span>' + behind.map(function(m) { return m.name + ' (' + m.deliveredQty + '/' + m.orderedQty + ' ' + m.unit + ')'; }).join(', ') + ' behind schedule.</span></div>' : '';

            const materialForm = state.materialFormOpen ? '<div class="card rounded-xl p-5 space-y-3 mb-4">' +
              '<h3 class="font-display font-semibold text-white text-sm">New Material</h3>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Name</label><input type="text" value="' + (state.materialName || '') + '" oninput="state.materialName=this.value" placeholder="e.g. Racking Clips" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
              '<div class="grid grid-cols-2 gap-3">' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Ordered Qty</label><input type="number" min="0" value="' + (state.materialOrderedQty || '') + '" oninput="state.materialOrderedQty=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Unit</label><input type="text" value="' + (state.materialUnit || 'units') + '" oninput="state.materialUnit=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Expected Date</label>' + calendarField('materialExpectedDate') + '</div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Supplier</label><input type="text" value="' + (state.materialSupplier || '') + '" oninput="state.materialSupplier=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
              '</div>' +
              '<div class="flex gap-3"><button onclick="state.materialFormOpen=false; render();" class="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-xl font-medium">Cancel</button><button onclick="submitMaterial()" class="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-xl font-bold">Add</button></div>' +
            '</div>' : '';

            const bomTable = '<div class="card rounded-xl overflow-x-auto mb-4"><table class="w-full text-sm"><thead><tr class="text-left text-[10px] text-slate-400 uppercase"><th class="p-3">Material</th><th class="p-3">Ordered</th><th class="p-3">Delivered</th><th class="p-3">Remaining</th><th class="p-3">Expected</th><th class="p-3">Status</th><th class="p-3"></th></tr></thead><tbody>' +
              (state.materials.length > 0 ? state.materials.map(function(m) {
                return '<tr class="border-t border-slate-700/50"><td class="p-3 text-white font-medium">' + m.name + '</td><td class="p-3 text-slate-400">' + m.orderedQty + '</td><td class="p-3 text-slate-400">' + m.deliveredQty + '</td><td class="p-3 text-slate-400">' + Math.max(0, m.orderedQty - m.deliveredQty) + '</td><td class="p-3 text-slate-400 text-xs">' + (m.expectedDate ? formatDate(m.expectedDate) : '—') + '</td><td class="p-3">' + materialStatus(m) + '</td><td class="p-3 text-right">' + (canDelete ? '<button onclick="deleteMaterial(\\'' + m.id + '\\')" class="text-xs text-red-400 hover:text-red-300">Delete</button>' : '') + '</td></tr>';
              }).join('') : '<tr><td class="p-4 text-slate-400 text-sm" colspan="7">No materials tracked yet.</td></tr>') +
            '</tbody></table></div>';

            const deliveryForm = state.deliveryFormOpen ? '<div class="card rounded-xl p-5 space-y-3 mb-4">' +
              '<h3 class="font-display font-semibold text-white text-sm">Log a Delivery</h3>' +
              '<div><label class="text-xs text-slate-400 mb-1 block">Material</label><select oninput="state.deliveryMaterialId=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"><option value="">Select…</option>' + state.materials.map(function(m) { return '<option value="' + m.id + '"' + (state.deliveryMaterialId === m.id ? ' selected' : '') + '>' + m.name + '</option>'; }).join('') + '</select></div>' +
              '<div class="grid grid-cols-2 gap-3">' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Quantity</label><input type="number" min="1" value="' + (state.deliveryQty || '') + '" oninput="state.deliveryQty=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Supplier</label><input type="text" value="' + (state.deliverySupplier || '') + '" oninput="state.deliverySupplier=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Received By</label><input type="text" value="' + (state.deliveryReceivedBy || '') + '" oninput="state.deliveryReceivedBy=this.value" placeholder="' + (state.currentUser.name || '') + '" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Notes</label><input type="text" value="' + (state.deliveryNotes || '') + '" oninput="state.deliveryNotes=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
              '</div>' +
              '<div class="flex gap-3"><button onclick="state.deliveryFormOpen=false; render();" class="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-xl font-medium">Cancel</button><button onclick="submitDelivery()" class="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-xl font-bold">Log Delivery</button></div>' +
            '</div>' : '';

            const deliveryLog = '<div class="space-y-2">' + (state.deliveries.length > 0 ? state.deliveries.slice(0, 15).map(function(d) {
              return '<div class="card rounded-xl p-4 flex items-center justify-between"><div><p class="text-sm font-medium text-white">' + d.material + ' — ' + d.quantity + ' ' + d.unit + '</p><p class="text-xs text-slate-400">' + (d.supplier ? d.supplier + ' · ' : '') + (d.receivedBy ? 'received by ' + d.receivedBy : '') + '</p></div><span class="text-xs text-slate-400">' + formatDate(d.date) + '</span></div>';
            }).join('') : '<p class="text-sm text-slate-400">No deliveries logged yet.</p>') + '</div>';

            return '<div class="space-y-4 animate-fade-in">' +
              '<div class="flex items-center justify-between flex-wrap gap-2"><h1 class="font-display text-xl font-bold text-white">Materials</h1><div class="flex gap-2"><button onclick="state.materialFormOpen=!state.materialFormOpen; render();" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg font-medium text-sm">+ Material</button><button onclick="state.deliveryFormOpen=!state.deliveryFormOpen; render();" class="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-medium text-sm">+ Delivery</button></div></div>' +
              warnBanner + materialForm +
              '<h2 class="font-display font-semibold text-white text-sm">Bill of Materials</h2>' + bomTable +
              deliveryForm +
              '<h2 class="font-display font-semibold text-white text-sm">Delivery Log</h2>' + deliveryLog +
            '</div>';
          }
          function submitMaterial() {
            hapticFeedback();
            if (!state.materialName || !state.materialName.trim()) { alert('Enter a material name.'); return; }
            const payload = { projectId: state.currentProject?.id || 'proj_001', name: state.materialName.trim(), orderedQty: state.materialOrderedQty ? parseInt(state.materialOrderedQty) : 0, unit: state.materialUnit || 'units', expectedDate: state.materialExpectedDate || null, supplier: state.materialSupplier || null, loggedBy: state.currentUser.id };
            const localId = 'local_' + Date.now();
            state.materials.push(Object.assign({ id: localId, deliveredQty: 0 }, payload));
            state.materialName = ''; state.materialOrderedQty = ''; state.materialUnit = 'units'; state.materialExpectedDate = ''; state.materialSupplier = ''; state.materialFormOpen = false;
            render();
            saveMaterial(payload, localId);
          }
          async function saveMaterial(payload, localId) {
            try {
              const res = await fetch('/api/materials', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
              const created = await res.json();
              if (created && created.id) { const idx = state.materials.findIndex(function(m) { return m.id === localId; }); if (idx >= 0) { state.materials[idx].id = created.id; render(); } }
            } catch (e) { console.error('Save material error:', e); }
          }
          function deleteMaterial(id) {
            if (!confirm('Delete this material and its delivery log?')) return;
            state.materials = state.materials.filter(function(m) { return m.id !== id; });
            state.deliveries = state.deliveries.filter(function(d) { return d.materialId !== id; });
            render();
            fetch('/api/materials?id=' + id, { method: 'DELETE' }).catch(function(e) { console.error('Delete material error:', e); });
          }
          function submitDelivery() {
            hapticFeedback();
            if (!state.deliveryMaterialId || !state.deliveryQty || parseInt(state.deliveryQty) <= 0) { alert('Select a material and enter a quantity.'); return; }
            const material = state.materials.find(function(m) { return m.id === state.deliveryMaterialId; });
            if (!material) { alert('Select a material.'); return; }
            const qty = parseInt(state.deliveryQty);
            const payload = { projectId: state.currentProject?.id || 'proj_001', materialId: state.deliveryMaterialId, quantity: qty, supplier: state.deliverySupplier || null, receivedBy: state.deliveryReceivedBy || null, notes: state.deliveryNotes || null, loggedBy: state.currentUser.id };
            state.deliveries.unshift({ id: 'local_' + Date.now(), materialId: material.id, material: material.name, unit: material.unit, quantity: qty, supplier: payload.supplier, receivedBy: payload.receivedBy, date: new Date().toISOString(), notes: payload.notes });
            const idx = state.materials.findIndex(function(m) { return m.id === material.id; });
            if (idx >= 0) state.materials[idx].deliveredQty += qty;
            state.deliveryMaterialId = ''; state.deliveryQty = ''; state.deliverySupplier = ''; state.deliveryReceivedBy = ''; state.deliveryNotes = ''; state.deliveryFormOpen = false;
            render();
            saveDelivery(payload);
          }
          async function saveDelivery(payload) {
            try {
              await fetch('/api/deliveries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            } catch (e) { console.error('Save delivery error:', e); }
          }

          async function loadInspections() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/inspections?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) {
                // Merge with local state
                data.forEach(dbInsp => {
                  const exists = state.inspections.find(i => i.pileId === dbInsp.pileId);
                  if (!exists) {
                    state.inspections.push({
                      pileId: dbInsp.pileId,
                      status: dbInsp.status,
                      timestamp: new Date(dbInsp.inspectedAt).getTime(),
                      user: dbInsp.user?.name || 'Unknown',
                      depth: dbInsp.depth,
                      plumbNS: dbInsp.plumbNS,
                      plumbEW: dbInsp.plumbEW,
                      failReason: dbInsp.failReason,
                      photos: dbInsp.photos || []
                    });
                  }
                });
                render();
              }
            } catch (e) { console.error('Load inspections error:', e); }
          }
          
          async function loadRefusals() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/refusals?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) {
                data.forEach(dbRef => {
                  // Previously this only pushed a refusal the FIRST time it
                  // was seen (if (!exists) push), so a status/resolution
                  // change made elsewhere (another device, the Refusal List,
                  // a direct DB edit) never synced into an already-loaded
                  // local entry without a full page reload. Also previously
                  // dropped status/resolutionNotes/resolvedBy/resolvedAt
                  // entirely even though the API already returns them, so
                  // every loaded refusal looked permanently "open" to the
                  // rest of the app. Now always refresh the local entry
                  // with the latest server fields, replacing in place like
                  // submitRefusal() does for a fresh local log.
                  const shaped = {
                    pileId: dbRef.pileId,
                    reason: dbRef.reason,
                    timestamp: new Date(dbRef.reportedAt).getTime(),
                    user: dbRef.user?.name || 'Unknown',
                    targetDepth: dbRef.targetDepth,
                    achievedDepth: dbRef.achievedDepth,
                    notes: dbRef.notes || '',
                    photos: dbRef.photos || [],
                    status: dbRef.status || 'open',
                    // Missing from this shaping step until now - every
                    // resolved-with-a-method refusal's color on the Pile
                    // Map and its filtering in the Refusal Report both key
                    // off remediationMethod, but this field was never
                    // copied from the server response into the client's
                    // local refusal entry. The server has always returned
                    // it correctly (confirmed via the raw API response);
                    // every resolved cell just rendered the gray fallback
                    // because the client-side object this ran through
                    // never carried the method it needed.
                    remediationMethod: dbRef.remediationMethod || null,
                    resolutionNotes: dbRef.resolutionNotes || '',
                    resolvedBy: dbRef.resolvedBy?.name || null,
                    resolvedAt: dbRef.resolvedAt ? new Date(dbRef.resolvedAt).getTime() : null
                  };
                  const existingIdx = state.refusals.findIndex(r => r.pileId === dbRef.pileId);
                  if (existingIdx >= 0) state.refusals[existingIdx] = shaped; else state.refusals.push(shaped);
                });
                state.openRefusals = data.filter(r => r.status === 'open').length;
                render();
              }
            } catch (e) { console.error('Load refusals error:', e); }
          }

          // Loads this project's real daily production log. Previously
          // there was no such route and nothing ever called it - every
          // dashboard/analytics number derived from state.production was
          // reading an array that stayed empty in production (the fake
          // Math.random() figures only ever appeared in the local demo-data
          // fallback, never against a real database).
          async function loadProduction() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/production?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) {
                state.production = data;
                render();
              }
            } catch (e) { console.error('Load production error:', e); }
          }

          // Uploads each captured photo (still a local data: URL at this point)
          // to /api/upload, which stores it in the private bucket and hands
          // back a same-origin URL. Returns the array to persist alongside
          // the inspection/refusal record. A photo that fails to upload is
          // dropped rather than blocking the whole save.
          async function uploadPendingPhotos(photos, context, pileId) {
            const uploaded = [];
            for (const p of (photos || [])) {
              try {
                const res = await fetch('/api/upload', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ dataUrl: p.url, context, pileId })
                });
                const data = await res.json();
                if (data.url) uploaded.push({ key: data.key, url: data.url, timestamp: p.timestamp, gps: p.gps, pendingUpload: data.pendingUpload, uploadContext: data.uploadContext, uploadPileId: data.uploadPileId });
              } catch (e) { console.error('Photo upload error:', e); }
            }
            return uploaded;
          }

          async function saveInspection(inspection, photos) {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const uploadedPhotos = await uploadPendingPhotos(photos, 'inspection', inspection.pileId);
              const gps = uploadedPhotos.find(p => p.gps)?.gps || null;
              // depth/plumbNS/plumbEW/failReason: the API route and schema
              // already supported these - the form just never collected
              // them, so they were silently omitted here and saved as null
              // on every inspection regardless of detailed-mode entries.
              const res = await fetch('/api/inspections', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  projectId,
                  pileId: inspection.pileId,
                  status: inspection.status,
                  inspectedBy: state.currentUser.id,
                  depth: inspection.depth,
                  plumbNS: inspection.plumbNS,
                  plumbEW: inspection.plumbEW,
                  pileType: inspection.pileType,
                  heightIn: inspection.heightIn,
                  twistDeg: inspection.twistDeg,
                  spacingIn: inspection.spacingIn,
                  alignmentIn: inspection.alignmentIn,
                  failReason: inspection.failReason,
                  photos: uploadedPhotos,
                  gps
                })
              });
              // The server now rejects a pileId that isn't actually part of
              // a custom layout (see /api/inspections) - this used to fail
              // silently, so the local pass/fail count had already moved on
              // optimistically while nothing was actually saved. Surface it
              // so the discrepancy doesn't go unnoticed.
              if (!res.ok) {
                const err = await res.json().catch(function() { return {}; });
                showToast(err.error || 'Failed to save this inspection.', 'error');
              } else if (uploadedPhotos.length > 0) {
                // inspection is the same object sitting in state.inspections
                // (recordInspection pushed this exact reference before
                // calling saveInspection), so mutating it here updates the
                // Gallery/Daily Report in place as soon as the upload
                // finishes - no reload or project switch needed to see a
                // photo that was just taken.
                inspection.photos = uploadedPhotos;
                render();
              }
            } catch (e) { console.error('Save inspection error:', e); showToast('Failed to save this inspection - check your connection.', 'error'); }
          }

          async function saveRefusal(refusal, photos) {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const uploadedPhotos = await uploadPendingPhotos(photos, 'refusal', refusal.pileId);
              const gps = uploadedPhotos.find(p => p.gps)?.gps || null;
              const res = await fetch('/api/refusals', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  projectId,
                  pileId: refusal.pileId,
                  reason: refusal.reason,
                  targetDepth: refusal.targetDepth,
                  achievedDepth: refusal.achievedDepth,
                  notes: refusal.notes,
                  reportedBy: state.currentUser.id,
                  photos: uploadedPhotos,
                  gps
                })
              });
              if (!res.ok) {
                const err = await res.json().catch(function() { return {}; });
                showToast(err.error || 'Failed to save this refusal.', 'error');
              } else if (uploadedPhotos.length > 0) {
                // Same fix as saveInspection - refusal is the exact object
                // already sitting in state.refusals, so this updates the
                // Gallery/Daily Report as soon as the upload finishes.
                refusal.photos = uploadedPhotos;
                render();
              }
            } catch (e) { console.error('Save refusal error:', e); showToast('Failed to save this refusal - check your connection.', 'error'); }
          }

          // Target embedment depth for a given pile, pulled from the
          // project's active racking profile instead of a flat guess.
          // Mirrors resolveTargetDepthIn() server-side (src/lib/targetDepth.ts) -
          // keep the two in sync if this logic ever changes. If the pile has
          // a type assigned (Settings -> Pile Layout) and that type has a
          // real embedment minimum on file, use it. Pile-type assignment is
          // inconsistent across projects, so as a second-best guess, a
          // racking profile with exactly one pile type is assumed to apply
          // to every pile on the project. Only when neither resolves
          // anything does this fall back to the old flat 72in default.
          function resolveRefusalTargetDepth(pileId) {
            const DEFAULT_TARGET_DEPTH_IN = 72;
            const activeProfile = state.rackingProfiles.find(function(r) { return r.id === state.currentProject?.rackingProfileId; });
            const specs = (activeProfile && Array.isArray(activeProfile.pileTypeSpecs)) ? activeProfile.pileTypeSpecs : [];
            const pile = (state.piles || []).find(function(p) { return p.pileId === pileId; });
            if (pile && pile.pileType) {
              const match = specs.find(function(t) { return t.id === pile.pileType; });
              const minIn = match && match.tolerances ? match.tolerances.embedmentMinIn : null;
              if (typeof minIn === 'number' && minIn > 0) return minIn;
            }
            if (specs.length === 1) {
              const minIn = specs[0].tolerances ? specs[0].tolerances.embedmentMinIn : null;
              if (typeof minIn === 'number' && minIn > 0) return minIn;
            }
            return DEFAULT_TARGET_DEPTH_IN;
          }

          // REFUSAL - WITH PHOTO CAPTURE
          // Loads whichever refusal already exists for this pile into the
          // Achieved/Reason/Notes fields - same reasoning and same
          // guarded-by-pile-change call site pattern as
          // loadInspectionIntoForm() above. Target Depth is deliberately
          // NOT included here; renderRefusal() already recomputes that
          // separately on every render from the project's default, not
          // from whatever was recorded before.
          function loadRefusalIntoForm(pileId) {
            const existing = state.refusals.find(function(r) { return r.pileId === pileId; });
            state.achievedDepth = existing && existing.achievedDepth != null ? existing.achievedDepth : null;
            state.refusalReason = existing ? (existing.reason || null) : null;
            state.refusalNotes = existing ? (existing.notes || '') : '';
            state.refusalPhotos = [];
          }
          function renderRefusal() {
            state.refusalPile = snapOffGap(state.refusalRow, state.refusalPile, 1);
            const pid = resolvePileAt(state.refusalRow, state.refusalPile).pileId;
            if (state.refusalLoadedPileId !== pid) {
              loadRefusalIntoForm(pid);
              state.refusalLoadedPileId = pid;
            }
            const existingRefusal = state.refusals.find(function(r) { return r.pileId === pid; });
            const alreadyLoggedBanner = !existingRefusal ? '' : (
              '<div class="rounded-xl p-4 border border-orange-500/30 bg-orange-500/10">' +
                '<div class="flex items-center justify-between"><span class="text-sm font-semibold text-orange-400 capitalize">Already logged · ' + existingRefusal.reason + '</span><span class="text-xs text-slate-400">' + new Date(existingRefusal.timestamp).toLocaleString() + '</span></div>' +
                '<p class="text-xs text-slate-400 mt-1">By ' + (existingRefusal.user || 'Unknown') + ' · Target ' + existingRefusal.targetDepth + '" · Achieved ' + (existingRefusal.achievedDepth != null ? existingRefusal.achievedDepth + '"' : 'N/A') + ' · ' + refusalStatusBadge(existingRefusal.status) + '</p>' +
                (existingRefusal.notes ? '<p class="text-xs text-slate-400 mt-1 whitespace-pre-wrap">"' + escapeHtml(existingRefusal.notes) + '"</p>' : '') +
                '<p class="text-xs text-slate-500 mt-1.5">The fields below are loaded from this - logging again overwrites the original entry (status/resolution stay as-is).</p>' +
              '</div>'
            );
            // Re-derived on every render of this view (pile/row nav, a
            // just-submitted refusal advancing to the next pile, a project
            // switch, or restoring straight into this tab on app boot) so
            // the Target field's default always matches whichever pile is
            // showing, instead of carrying over the last pile's number.
            // render() isn't called on every keystroke in this field (see
            // updateRefusalShortfall below), so this can't clobber a value
            // mid-edit.
            state.targetDepth = resolveRefusalTargetDepth(pid);
            const sh = state.achievedDepth ? state.targetDepth - state.achievedDepth : null;
            // Thresholds were calibrated for millimeters (500/200mm); now
            // that depth is in inches, the equivalent cutoffs are ~20/8in.
            const sc = sh !== null ? (sh > 20 ? 'shortfall-critical' : sh > 8 ? 'shortfall-warning' : 'shortfall-minor') : 'shortfall-neutral';
            const shortfallText = sh !== null ? (sh + '"') : 'Enter both depths';
            // Notes field always shows now - the old Quick/Detailed toggle
            // was removed since Notes was the only thing that ever differed
            // between the two modes.
            const notesPanel = '<div class="card rounded-xl p-4 mb-3"><h3 class="font-display font-semibold text-white text-sm mb-3">Notes</h3>' +
              '<textarea id="refusalNotesInput" rows="3" placeholder="What was encountered, crew observations, anything relevant to follow-up..." oninput="state.refusalNotes=this.value" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm resize-none">' + (state.refusalNotes || '') + '</textarea></div>';
            return '<div class="space-y-4 animate-fade-in max-w-lg mx-auto"><div class="flex items-center justify-between"><h1 class="font-display text-xl font-bold text-white">Pile Refusals</h1><button onclick="navigateTo(\\'refusalList\\')" class="badge-open px-3 py-1.5 rounded-full text-sm hover:brightness-110 transition" title="View and resolve logged refusals">' + state.openRefusals + ' Open</button></div><div class="pile-display p-6"><div class="flex items-center justify-center gap-4 mb-4"><button onclick="decRefusalPile()" class="nav-arrow nav-arrow-large bg-slate-700 text-white">' + icon('chevron-left', 'w-8 h-8') + '</button><div class="flex-1 text-center"><span class="font-display text-5xl font-bold text-white">' + pid + '</span></div><button onclick="incRefusalPile()" class="nav-arrow nav-arrow-large bg-slate-700 text-white">' + icon('chevron-right', 'w-8 h-8') + '</button></div><div class="flex items-center justify-center gap-3"><button onclick="decRefusalRow()" class="nav-arrow nav-arrow-small bg-slate-700/50 text-slate-300">' + icon('chevron-left', 'w-5 h-5') + '</button><span class="text-sm text-slate-400 px-3">Row #' + state.refusalRow + '</span><button onclick="incRefusalRow()" class="nav-arrow nav-arrow-small bg-slate-700/50 text-slate-300">' + icon('chevron-right', 'w-5 h-5') + '</button></div></div>' + alreadyLoggedBanner + '<div class="grid grid-cols-2 gap-3"><div><label class="text-xs text-slate-400 mb-1 block">Target (in)</label><input type="number" id="refusalTarget" value="' + state.targetDepth + '" oninput="updateRefusalShortfall()" class="w-full bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-white font-bold"></div><div><label class="text-xs text-slate-400 mb-1 block">Achieved (in)</label><input type="number" id="refusalDepth" value="' + (state.achievedDepth||'') + '" oninput="updateRefusalShortfall()" class="w-full bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-white font-bold"></div></div><div id="refusalShortfallBox" class="' + sc + ' rounded-xl p-4 text-center"><span class="text-sm text-slate-400">Shortfall: <span id="refusalShortfallValue">' + shortfallText + '</span></span></div><div><label class="text-xs text-slate-400 mb-2 block">Reason</label><div class="grid grid-cols-4 gap-2">' + ['bedrock', 'cobble', 'obstruction', 'other'].map(r => '<button onclick="setRefusalReason(\\'' + r + '\\')" class="reason-btn ' + (state.refusalReason===r?'reason-btn-selected':'') + '"><span class="text-xs text-white capitalize">' + r + '</span></button>').join('') + '</div></div>' + notesPanel + '<div class="border-t border-slate-700 pt-4 mt-4">' + renderPhotoCapture('refusal') + '</div><button onclick="submitRefusal()" class="w-full py-4 bg-red-600 text-white rounded-xl font-bold mt-4">LOG REFUSAL</button></div>';
          }
          // Updates the Shortfall box live as the Target/Achieved inputs
          // are typed into, without going through render() - a full
          // render() replaces the whole tab's innerHTML, which would kick
          // focus out of whichever field is being typed in. Reads straight
          // from the DOM so it works mid-keystroke, before the value would
          // otherwise commit to state on blur.
          function updateRefusalShortfall() {
            const targetEl = document.getElementById('refusalTarget');
            const achievedEl = document.getElementById('refusalDepth');
            if (!targetEl || !achievedEl) return;
            const t = parseInt(targetEl.value, 10) || 0;
            const aRaw = achievedEl.value;
            const a = aRaw === '' ? null : parseInt(aRaw, 10);
            state.targetDepth = t;
            state.achievedDepth = (a === null || isNaN(a)) ? null : a;
            const sh = state.achievedDepth !== null ? state.targetDepth - state.achievedDepth : null;
            const sc = sh !== null ? (sh > 20 ? 'shortfall-critical' : sh > 8 ? 'shortfall-warning' : 'shortfall-minor') : 'shortfall-neutral';
            const box = document.getElementById('refusalShortfallBox');
            const val = document.getElementById('refusalShortfallValue');
            if (box) box.className = sc + ' rounded-xl p-4 text-center';
            if (val) val.textContent = sh !== null ? (sh + '"') : 'Enter both depths';
          }
          // See the matching comment on incPile()/incRow() above - same
          // gap-skipping, same hard cap at the real imported layout.
          function incRefusalPile() { hapticFeedback(); if (state.refusalPile < getRowPileCount(state.refusalRow)) state.refusalPile++; state.refusalPile = snapOffGap(state.refusalRow, state.refusalPile, 1); render(); }
          function decRefusalPile() { hapticFeedback(); if (state.refusalPile > 1) state.refusalPile--; state.refusalPile = snapOffGap(state.refusalRow, state.refusalPile, -1); render(); }
          function clampRefusalPileToRow() { const max = getRowPileCount(state.refusalRow); if (max > 0 && state.refusalPile > max) state.refusalPile = max; }
          function incRefusalRow() { hapticFeedback(); if (state.refusalRow < state.heatmap.totalRows) state.refusalRow++; clampRefusalPileToRow(); state.refusalPile = snapOffGap(state.refusalRow, state.refusalPile, 1); render(); }
          function decRefusalRow() { hapticFeedback(); if (state.refusalRow > 1) state.refusalRow--; clampRefusalPileToRow(); state.refusalPile = snapOffGap(state.refusalRow, state.refusalPile, -1); render(); }
          function setRefusalReason(reason) { state.refusalReason = reason; render(); }
          function submitRefusal() {
            hapticFeedback();
            const currentPileRec = resolvePileAt(state.refusalRow, state.refusalPile);
            if (currentPileRec.skip) { alert('This position is a gap/obstacle, not a real pile - nothing to log here.'); return; }
            const photos = state.refusalPhotos;
            const pileId = currentPileRec.pileId;
            // /api/refusals' update path only touches the original
            // field-logged data (reason/depths/notes/photos) and
            // deliberately leaves status/resolutionNotes/resolvedBy/
            // resolvedAt alone - re-logging a resolved refusal's depths
            // doesn't reopen it server-side. The local optimistic copy
            // below used to hardcode 'open'/blank regardless, so a
            // resolved refusal would flash back to "Open" in the UI (Pile
            // Map, Refusal List, the banner above) until the next reload
            // quietly corrected it. Carrying the existing record's values
            // forward here keeps the local copy consistent with what the
            // server actually does.
            const existingRefusal = state.refusals.find(function(r) { return r.pileId === pileId; });
            const refusal = {
              pileId,
              reason: state.refusalReason,
              timestamp: Date.now(),
              user: state.currentUser.name,
              targetDepth: state.targetDepth,
              achievedDepth: state.achievedDepth,
              notes: state.refusalNotes || null,
              // See the matching comment in recordInspection() - same bug,
              // same fix: without this, a refusal logged this session never
              // showed its photos in the Gallery or Daily Report until a
              // full reload pulled the real record back from the server.
              photos: [],
              status: existingRefusal ? existingRefusal.status : 'open',
              resolutionNotes: existingRefusal ? existingRefusal.resolutionNotes : '',
              resolvedBy: existingRefusal ? existingRefusal.resolvedBy : null,
              resolvedAt: existingRefusal ? existingRefusal.resolvedAt : null
            };
            // Replace, don't append, for the same reason as recordInspection:
            // re-logging a refusal for a pile that already has one shouldn't
            // leave two local entries with the older one winning lookups.
            const existingIdx = state.refusals.findIndex(r => r.pileId === pileId);
            const isNew = existingIdx < 0;
            if (existingIdx >= 0) state.refusals[existingIdx] = refusal; else state.refusals.push(refusal);
            if (isNew) {
              state.openRefusals++;
              if (state.currentProject) state.currentProject.refusalCount = (state.currentProject.refusalCount || 0) + 1;
            }
            if (state.refusalPile < getRowPileCount(state.refusalRow)) state.refusalPile++;
            state.achievedDepth = null;
            state.refusalReason = null;
            state.refusalNotes = '';
            state.refusalPhotos = [];
            render();
            // Save to database
            saveRefusal(refusal, photos);
          }

          // REFUSAL LIST - reviewing/closing out logged refusals. Reached
          // via the "X Open" pill on the field logging screen above
          // (navigateTo('refusalList')), not a separate nav item - Glen
          // was explicit that the one-at-a-time logging screen has to stay
          // the primary entry point for field crews, so this list is a
          // drill-in from it rather than a replacement for it.
          function refusalStatusBadge(status) {
            const map = {
              open: ['bg-red-500/20 text-red-300', 'Open'],
              resolved: ['bg-green-500/20 text-green-300', 'Resolved'],
              redesign_required: ['bg-purple-500/20 text-purple-300', 'Redesign Required']
            };
            const m = map[status] || map.open;
            return '<span class="text-xs px-2 py-0.5 rounded-full font-medium ' + m[0] + '">' + m[1] + '</span>';
          }
          function setRefusalListFilter(filter) {
            hapticFeedback();
            state.refusalListFilter = filter;
            state.refusalListExpanded = null;
            render();
          }
          // Opens the inline resolve panel pre-set to 'status' (what the
          // clicked action button means to do), or closes it if that same
          // action on that same card is clicked again. Pre-fills the notes
          // textarea from any resolution note already on file, so editing
          // an existing resolution doesn't start blank.
          function openRefusalResolvePanel(pileId, status) {
            hapticFeedback();
            if (state.refusalListExpanded === pileId && state.refusalResolveStatus === status) {
              state.refusalListExpanded = null;
              return render();
            }
            const r = state.refusals.find(function(x) { return x.pileId === pileId; });
            state.refusalListExpanded = pileId;
            state.refusalResolveStatus = status;
            state.refusalResolveNotes = (r && r.resolutionNotes) || '';
            state.refusalResolveMethod = (r && r.remediationMethod) || '';
            render();
          }
          function cancelRefusalResolve() {
            hapticFeedback();
            state.refusalListExpanded = null;
            render();
          }
          async function saveRefusalResolution(pileId) {
            hapticFeedback();
            const status = state.refusalResolveStatus;
            const notes = (state.refusalResolveNotes || '').trim();
            const method = (state.refusalResolveMethod || '').trim();
            if (status !== 'open' && !notes) {
              showToast('Add a resolution note before saving.', 'error');
              return;
            }
            // A remediation method is required to mark a refusal resolved
            // (same rule the API enforces) - without it, a resolved pile
            // on the Pile Map falls back to the muted "method not on
            // file" color instead of the method's own, and there's no
            // structured record of how it was actually closed out for the
            // as-built report.
            if (status === 'resolved' && !method) {
              showToast('Select a remediation method before saving.', 'error');
              return;
            }
            const projectId = state.currentProject?.id || 'proj_001';
            const idx = state.refusals.findIndex(function(r) { return r.pileId === pileId; });
            const prev = idx >= 0 ? Object.assign({}, state.refusals[idx]) : null;
            // Optimistic local update, same pattern as submitRefusal/
            // recordInspection - rolled back below if the PATCH fails.
            if (idx >= 0) {
              state.refusals[idx] = Object.assign({}, state.refusals[idx], {
                status: status,
                remediationMethod: status === 'resolved' ? method : null,
                resolutionNotes: status === 'open' ? '' : notes,
                resolvedBy: status === 'open' ? null : state.currentUser.name,
                resolvedAt: status === 'open' ? null : Date.now()
              });
            }
            state.openRefusals = state.refusals.filter(function(r) { return r.status === 'open'; }).length;
            state.refusalListExpanded = null;
            render();
            try {
              const res = await fetch('/api/refusals', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectId: projectId, pileId: pileId, status: status, resolutionNotes: notes, remediationMethod: status === 'resolved' ? method : null, resolvedBy: state.currentUser.id })
              });
              if (!res.ok) {
                const err = await res.json().catch(function() { return {}; });
                showToast(err.error || 'Failed to update this refusal.', 'error');
                if (prev && idx >= 0) { state.refusals[idx] = prev; state.openRefusals = state.refusals.filter(function(r) { return r.status === 'open'; }).length; render(); }
              } else {
                showToast('Refusal updated.', 'success');
              }
            } catch (e) {
              console.error('Update refusal error:', e);
              showToast('Failed to update this refusal - check your connection.', 'error');
              if (prev && idx >= 0) { state.refusals[idx] = prev; state.openRefusals = state.refusals.filter(function(r) { return r.status === 'open'; }).length; render(); }
            }
          }
          function renderRefusalList() {
            const all = state.refusals.slice().sort(function(a, b) { return (b.timestamp || 0) - (a.timestamp || 0); });
            const counts = {
              open: all.filter(function(r) { return r.status === 'open'; }).length,
              resolved: all.filter(function(r) { return r.status === 'resolved'; }).length,
              redesign_required: all.filter(function(r) { return r.status === 'redesign_required'; }).length,
              all: all.length
            };
            const filter = state.refusalListFilter || 'open';
            const filtered = filter === 'all' ? all : all.filter(function(r) { return r.status === filter; });
            const pills = [
              { id: 'open', label: 'Open' },
              { id: 'resolved', label: 'Resolved' },
              { id: 'redesign_required', label: 'Redesign Required' },
              { id: 'all', label: 'All' }
            ];
            const pillsHtml = pills.map(function(p) {
              return '<button onclick="setRefusalListFilter(\\'' + p.id + '\\')" class="px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ' +
                (filter === p.id ? 'bg-amber-500 text-black' : 'bg-slate-700 text-slate-300') + '">' + p.label + ' (' + counts[p.id] + ')</button>';
            }).join('');
            const cardsHtml = filtered.length === 0
              ? '<div class="card rounded-xl p-8 text-center text-slate-400 text-sm">No refusals in this view.</div>'
              : filtered.map(function(r) {
                  const shortfall = (r.achievedDepth != null && r.targetDepth != null) ? (r.targetDepth - r.achievedDepth) : null;
                  const actions = [
                    { status: 'resolved', label: 'Resolve' },
                    { status: 'redesign_required', label: 'Redesign Required' },
                    { status: 'open', label: 'Reopen' }
                  ].filter(function(a) { return a.status !== r.status; });
                  const actionsHtml = actions.map(function(a) {
                    const isActive = state.refusalListExpanded === r.pileId && state.refusalResolveStatus === a.status;
                    return '<button onclick="openRefusalResolvePanel(\\'' + r.pileId + '\\', \\'' + a.status + '\\')" class="px-2.5 py-1.5 rounded-lg text-xs font-medium ' +
                      (isActive ? 'bg-amber-500 text-black' : 'bg-slate-700 hover:bg-slate-600 text-slate-200') + '">' + a.label + '</button>';
                  }).join('');
                  const resolutionBlock = (r.status !== 'open' && (r.resolutionNotes || r.remediationMethod))
                    ? '<div class="mt-2 bg-slate-900/60 border border-slate-700 rounded-lg p-2.5">' +
                      (r.status === 'resolved' ? '<p class="text-[10px] text-slate-400 uppercase mb-1">Resolution <span class="normal-case text-slate-300">&middot; ' + (r.remediationMethod ? escapeHtml(r.remediationMethod) : 'method not on file') + '</span></p>' : '<p class="text-[10px] text-slate-400 uppercase mb-1">Resolution</p>') +
                      (r.resolutionNotes ? '<p class="text-sm text-slate-200 whitespace-pre-wrap">' + escapeHtml(r.resolutionNotes) + '</p>' : '') +
                      (r.resolvedBy ? '<p class="text-xs text-slate-500 mt-1">by ' + r.resolvedBy + (r.resolvedAt ? ' · ' + timeAgo(r.resolvedAt) : '') + '</p>' : '') + '</div>'
                    : '';
                  const resolveMethods = (function() { try { return JSON.parse(state.currentProject?.remediationMethods || '[]'); } catch (e) { return []; } })();
                  const methodSelectHtml = resolveMethods.length === 0
                    ? '<p class="text-xs text-amber-400 mb-2">No remediation methods configured for this project yet - add one in <a onclick="state.settingsTab=\\'pileLayout\\'; navigateTo(\\'settings\\');" class="underline cursor-pointer">Settings -&gt; Pile Layout</a> before resolving.</p>'
                    : '<select onchange="state.refusalResolveMethod=this.value" class="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm mb-2">' +
                        '<option value="">Select remediation method&hellip;</option>' +
                        resolveMethods.map(function(m) { return '<option value="' + escapeHtml(m) + '"' + (state.refusalResolveMethod === m ? ' selected' : '') + '>' + escapeHtml(m) + '</option>'; }).join('') +
                      '</select>';
                  const panel = state.refusalListExpanded === r.pileId
                    ? '<div class="mt-3 bg-slate-900/60 border border-amber-500/40 rounded-lg p-3">' +
                        '<p class="text-xs text-slate-300 mb-2">' + (state.refusalResolveStatus === 'open' ? 'Reopen this refusal?' : 'Mark as ' + (state.refusalResolveStatus === 'resolved' ? 'Resolved' : 'Redesign Required') + ':') + '</p>' +
                        (state.refusalResolveStatus === 'resolved' ? methodSelectHtml : '') +
                        (state.refusalResolveStatus !== 'open'
                          ? '<textarea oninput="state.refusalResolveNotes=this.value" rows="2" placeholder="What was done to close this out..." class="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none mb-2">' + (state.refusalResolveNotes || '') + '</textarea>'
                          : '') +
                        '<div class="flex gap-2"><button onclick="saveRefusalResolution(\\'' + r.pileId + '\\')" class="flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg text-sm font-bold">Save</button><button onclick="cancelRefusalResolve()" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-sm">Cancel</button></div>' +
                      '</div>'
                    : '';
                  return '<div class="card rounded-xl p-4">' +
                    '<div class="flex items-start justify-between gap-2 mb-1.5"><div class="flex items-center gap-2"><span class="font-display font-bold text-white">' + r.pileId + '</span>' + refusalStatusBadge(r.status) + '</div>' +
                    '<span class="text-xs text-slate-500 whitespace-nowrap">' + timeAgo(r.timestamp) + '</span></div>' +
                    '<p class="text-sm text-slate-300 capitalize mb-1">' + r.reason + '</p>' +
                    '<p class="text-xs text-slate-400 mb-1.5">Target ' + r.targetDepth + '" · Achieved ' + (r.achievedDepth != null ? r.achievedDepth + '"' : 'N/A') + (shortfall != null ? ' · Shortfall ' + shortfall + '"' : '') + '</p>' +
                    (r.notes ? '<p class="text-sm text-slate-400 mb-1.5 whitespace-pre-wrap">' + escapeHtml(r.notes) + '</p>' : '') +
                    '<p class="text-xs text-slate-500">Logged by ' + r.user + '</p>' +
                    resolutionBlock +
                    '<div class="flex flex-wrap gap-2 mt-3">' + actionsHtml + '</div>' +
                    panel +
                  '</div>';
                }).join('');
            return '<div class="space-y-4 animate-fade-in max-w-2xl mx-auto">' +
              '<div class="flex items-center justify-between"><div class="flex items-center gap-2"><button onclick="navigateTo(\\'refusal\\')" class="p-1.5 text-slate-400 hover:text-white">' + icon('chevron-left', 'w-5 h-5') + '</button><h1 class="font-display text-xl font-bold text-white">Refusal List</h1></div><span class="text-sm text-slate-400">' + counts.all + ' total</span></div>' +
              '<div class="flex gap-2 overflow-x-auto pb-1">' + pillsHtml + '</div>' +
              '<div class="space-y-3">' + cardsHtml + '</div>' +
            '</div>';
          }

          // WEATHER & DELAY LOGGING - one entry per project per calendar
          // day, same shape as Production but for non-productive days, so
          // there's a real record to back up schedule conversations.
          function renderDelays() {
            const reasons = [
              { id: 'weather', label: 'Weather' },
              { id: 'permitting_hold', label: 'Permitting' },
              { id: 'equipment_down', label: 'Equipment' },
              { id: 'material_shortage', label: 'Materials' },
              { id: 'other', label: 'Other' }
            ];
            const recent = state.delays.slice(0, 10);
            return '<div class="space-y-4 animate-fade-in max-w-lg mx-auto">' +
              '<div class="flex items-center justify-between"><h1 class="font-display text-xl font-bold text-white">Delays</h1><span class="text-sm text-slate-400">' + state.delays.length + ' logged</span></div>' +
              '<div class="card rounded-xl p-5 space-y-4">' +
                '<div><label class="text-xs text-slate-400 uppercase mb-1.5 block">Date</label>' + calendarField('delayDate') + '</div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Reason</label><div class="grid grid-cols-3 gap-2">' + reasons.map(r => '<button onclick="setDelayReason(\\'' + r.id + '\\')" class="reason-btn ' + (state.delayReason === r.id ? 'reason-btn-selected' : '') + '"><span class="text-xs text-white">' + r.label + '</span></button>').join('') + '</div></div>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Hours Lost (optional)</label><input type="number" step="0.5" min="0" max="24" id="delayHoursInput" value="' + (state.delayHours || '') + '" oninput="state.delayHours=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white font-bold"></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-1.5 block">Notes</label><textarea id="delayDescInput" rows="2" placeholder="Any detail worth keeping for the record..." oninput="state.delayDescription=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white resize-none text-sm">' + (state.delayDescription || '') + '</textarea></div>' +
                '<button onclick="submitDelay()" class="w-full py-4 bg-amber-500 hover:bg-amber-400 text-black rounded-xl font-bold text-lg">Log Delay</button>' +
              '</div>' +
              // Was a plain flex row with no min-w-0/break-words on the
              // text side and no flex-shrink-0 on the hours badge - a
              // delay with a longer note (or one long unbroken word in
              // it) could render wider than its own text column and spill
              // past the card's right edge instead of wrapping. items-
              // start (not items-center) so a two-line note doesn't look
              // vertically off against the single-line hours badge.
              '<div class="card rounded-xl p-5"><h3 class="font-display font-semibold text-white text-sm mb-3">Recent Delays</h3>' + (recent.length > 0 ? '<div class="space-y-2">' + recent.map(d => '<div class="flex items-start justify-between gap-3 py-2 border-b border-slate-700/50 last:border-0"><div class="min-w-0"><p class="text-sm text-white capitalize">' + d.reason.replace(/_/g, ' ') + '</p><p class="text-xs text-slate-400 break-words whitespace-pre-wrap">' + formatDate(d.date) + (d.description ? ' · ' + escapeHtml(d.description) : '') + '</p></div>' + (d.hoursLost ? '<span class="text-xs text-slate-400 flex-shrink-0">' + d.hoursLost + 'h</span>' : '') + '</div>').join('') + '</div>' : '<p class="text-sm text-slate-400">No delays logged yet.</p>') + '</div>' +
            '</div>';
          }
          function setDelayReason(reason) { hapticFeedback(); state.delayReason = reason; render(); }
          function submitDelay() {
            hapticFeedback();
            if (!state.delayReason) { alert('Select a reason for the delay.'); return; }
            const delay = {
              date: state.delayDate,
              reason: state.delayReason,
              description: state.delayDescription || null,
              hoursLost: state.delayHours ? parseFloat(state.delayHours) : null,
              user: state.currentUser.name
            };
            const existingIdx = state.delays.findIndex(d => d.date === delay.date);
            if (existingIdx >= 0) state.delays[existingIdx] = delay; else state.delays.unshift(delay);
            state.delays.sort(function(a, b) { return b.date.localeCompare(a.date); });
            state.delayReason = null;
            state.delayHours = '';
            state.delayDescription = '';
            render();
            saveDelay(delay);
          }
          async function saveDelay(delay) {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              await fetch('/api/delays', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  projectId,
                  date: delay.date,
                  reason: delay.reason,
                  description: delay.description,
                  hoursLost: delay.hoursLost,
                  loggedBy: state.currentUser.id
                })
              });
            } catch (e) { console.error('Save delay error:', e); }
          }
          async function loadDelays() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/delays?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) {
                state.delays = data;
                render();
              }
            } catch (e) { console.error('Load delays error:', e); }
          }

          // DAILY LOG - a supervisor's narrative record of a day on site:
          // crew on site, weather, visitors, and free-text notes. These are
          // things that never had a home in any of the structured tabs
          // above (Production, Delays, Safety) and either went unrecorded
          // or got stuffed into a field that wasn't meant for them. Below
          // the entry form is a read-only recap of whatever's already been
          // logged for that date in Production/Delays/Refusals, so this
          // doesn't become a ninth place to re-type the same numbers - it's
          // only for what's genuinely new. See DailyLog in schema.prisma and
          // /api/daily-logs. Feeds generateDailyReport()'s notes section.
          function addCrewRow() {
            hapticFeedback();
            state.dailyLogCrew.push({ trade: '', count: '' });
            render();
          }
          function removeCrewRow(idx) {
            hapticFeedback();
            state.dailyLogCrew.splice(idx, 1);
            render();
          }
          function updateCrewRow(idx, field, value) {
            state.dailyLogCrew[idx][field] = value;
          }
          function dailyLogForDate(date) {
            return state.dailyLogs.find(function(l) { return l.date === date; }) || null;
          }
          function loadDailyLogIntoForm(date) {
            const existing = dailyLogForDate(date);
            state.dailyLogCrew = existing && Array.isArray(existing.crew) ? existing.crew.slice() : [];
            state.dailyLogWeather = existing ? (existing.weather || '') : '';
            state.dailyLogVisitors = existing ? (existing.visitors || '') : '';
            state.dailyLogNarrative = existing ? (existing.narrative || '') : '';
            state.dailyLogPhotos = existing && Array.isArray(existing.photos) ? existing.photos.slice() : [];
            // Daily Log and Production are now one screen (see
            // renderDailyLog()/submitDailyLog()) - picking a date loads
            // whichever ProductionEntry already exists for it too, so the
            // piles/tables/modules/crew/subcontractor fields show that
            // day's real counts instead of carrying over whatever a
            // previously-viewed date left in the form.
            const existingProd = state.production.find(function(p) { return p.date === date; });
            state.productionEntry = {
              date: date,
              crew: existingProd ? (existingProd.crewId || null) : null,
              subcontractor: existingProd ? (existingProd.subcontractorId || null) : null,
              piles: existingProd ? String(existingProd.piles || '') : '',
              tables: existingProd ? String(existingProd.tables || '') : '',
              modules: existingProd ? String(existingProd.modules || '') : '',
              notes: existingProd ? (existingProd.notes || '') : '',
              photos: existingProd && Array.isArray(existingProd.photos) ? existingProd.photos.slice() : []
            };
          }
          function setDailyLogDate(date) {
            state.dailyLogDate = date;
            loadDailyLogIntoForm(date);
            render();
          }
          function renderDailyLog() {
            const date = state.dailyLogDate;
            const entry = state.productionEntry;
            const dayDelays = state.delays.filter(function(d) { return d.date === date; });
            const dayRefusals = state.refusals.filter(function(r) { return localDateStr(r.timestamp) === date; });
            const hasRecap = dayDelays.length > 0 || dayRefusals.length > 0;
            const recent = state.dailyLogs.slice(0, 10);
            const submitting = state.dailyLogSubmitting;
            // Production used to be its own tab; its counts/crew/
            // subcontractor/notes/photos now live right in this form (see
            // loadDailyLogIntoForm()/submitDailyLog()), so the recap below
            // only needs to cover the things that still happen on their own
            // screens - Delays and Refusals.
            const recap = '<div class="card rounded-xl p-5"><h3 class="font-display font-semibold text-white text-sm mb-3">Logged Elsewhere for This Date</h3>' +
              (hasRecap ? '<div class="space-y-2 text-sm">' +
                dayDelays.map(function(d) { return '<div class="flex items-center justify-between py-1.5 border-b border-slate-700/50"><span class="text-slate-300">Delay</span><span class="text-slate-400 capitalize">' + d.reason.replace(/_/g, ' ') + (d.hoursLost ? ' · ' + d.hoursLost + 'h' : '') + '</span></div>'; }).join('') +
                (dayRefusals.length > 0 ? '<div class="flex items-center justify-between py-1.5"><span class="text-slate-300">Refusals</span><span class="text-slate-400">' + dayRefusals.length + ' pile' + (dayRefusals.length === 1 ? '' : 's') + '</span></div>' : '') +
              '</div>' : '<p class="text-sm text-slate-400">Nothing logged yet for this date in Delays or Refusals.</p>') +
            '</div>';
            return '<div class="space-y-4 animate-fade-in max-w-lg mx-auto">' +
              '<div class="flex items-center justify-between"><h1 class="font-display text-xl font-bold text-white">Daily Log</h1><span class="text-sm text-slate-400">' + state.dailyLogs.length + ' logged</span></div>' +
              '<div class="card rounded-xl p-5">' +
                '<div><label class="text-xs text-slate-400 uppercase mb-1.5 block">Date</label>' + calendarField('dailyLogDate') + '<p class="text-xs text-slate-400 mt-1">Picking a date that already has a log loads it for editing.</p></div>' +
              '</div>' +
              '<div class="card rounded-xl p-5 space-y-4">' +
                '<h3 class="font-display font-semibold text-white text-sm">Production</h3>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-1.5 block">Crew</label><select onchange="state.productionEntry.crew=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white"><option value="">Select...</option>' + state.crews.map(c => '<option value="' + c.id + '"' + (entry.crew === c.id ? ' selected' : '') + '>' + c.name + '</option>').join('') + '</select></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-1.5 block">Subcontractor</label><select onchange="state.productionEntry.subcontractor=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white"><option value="">Select...</option>' + state.subcontractors.map(s => '<option value="' + s.id + '"' + (entry.subcontractor === s.id ? ' selected' : '') + '>' + s.name + '</option>').join('') + '</select></div>' +
                '<p class="text-xs text-slate-400 -mt-2">Crew and Subcontractor here are what Subcontractor Analytics attributes this day\\'s production to - separate from the Crew on Site roster below.</p>' +
                '<div class="grid grid-cols-3 gap-3"><div><label class="text-xs text-slate-400 mb-1 block">Piles</label><input type="number" min="0" value="' + entry.piles + '" oninput="state.productionEntry.piles=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-3 text-white font-mono text-center" placeholder="0"></div><div><label class="text-xs text-slate-400 mb-1 block">Tables</label><input type="number" min="0" value="' + entry.tables + '" oninput="state.productionEntry.tables=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-3 text-white font-mono text-center" placeholder="0"></div><div><label class="text-xs text-slate-400 mb-1 block">Modules</label><input type="number" min="0" value="' + entry.modules + '" oninput="state.productionEntry.modules=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-3 text-white font-mono text-center" placeholder="0"></div></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-1.5 block">Production Notes</label><textarea oninput="state.productionEntry.notes=this.value" rows="2" placeholder="Any issues or notes..." class="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white resize-none text-sm">' + (entry.notes || '') + '</textarea></div>' +
                '<div>' + renderPhotoCapture('production') + '</div>' +
              '</div>' +
              '<div class="card rounded-xl p-5 space-y-4">' +
                '<h3 class="font-display font-semibold text-white text-sm">Site Log</h3>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Crew on Site</label><div class="space-y-2">' +
                  state.dailyLogCrew.map(function(c, idx) { return '<div class="flex gap-2"><input type="text" value="' + (c.trade || '') + '" oninput="updateCrewRow(' + idx + ', \\'trade\\', this.value)" placeholder="Trade (e.g. Pile Driving)" class="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"><input type="number" min="0" value="' + (c.count || '') + '" oninput="updateCrewRow(' + idx + ', \\'count\\', this.value)" placeholder="#" class="w-16 bg-slate-900 border border-slate-600 rounded-lg px-2 py-2 text-white text-sm text-center"><button onclick="removeCrewRow(' + idx + ')" class="px-2 text-slate-400 hover:text-red-400">' + icon('x', 'w-4 h-4') + '</button></div>'; }).join('') +
                '</div><button onclick="addCrewRow()" class="mt-2 text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1">' + icon('plus', 'w-3.5 h-3.5') + ' Add Trade</button></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-1.5 block">Weather</label><input type="text" value="' + (state.dailyLogWeather || '') + '" oninput="state.dailyLogWeather=this.value" placeholder="e.g. Clear, 78F, light wind" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white text-sm"></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-1.5 block">Visitors</label><input type="text" value="' + (state.dailyLogVisitors || '') + '" oninput="state.dailyLogVisitors=this.value" placeholder="e.g. Client walkthrough, AHJ inspector" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white text-sm"></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-1.5 block">Notes</label><textarea rows="4" placeholder="Narrative summary of the day..." oninput="state.dailyLogNarrative=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white resize-none text-sm">' + (state.dailyLogNarrative || '') + '</textarea></div>' +
                '<div>' + renderPhotoCapture('dailylog') + '</div>' +
              '</div>' +
              '<button onclick="submitDailyLog()" ' + (submitting ? 'disabled' : '') + ' class="w-full py-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed text-black rounded-xl font-bold text-lg flex items-center justify-center gap-2">' + (submitting ? '<span class="spinner"></span><span>Saving...</span>' : '<span>Save Daily Log</span>') + '</button>' +
              recap +
              '<div class="card rounded-xl p-5"><h3 class="font-display font-semibold text-white text-sm mb-3">Recent Daily Logs</h3>' + (recent.length > 0 ? '<div class="space-y-2">' + recent.map(function(l) { return '<div onclick="setDailyLogDate(\\'' + l.date + '\\')" class="flex items-center justify-between py-2 border-b border-slate-700/50 last:border-0 cursor-pointer hover:bg-slate-800/40 rounded px-1 -mx-1"><div><p class="text-sm text-white">' + formatDate(l.date) + '</p><p class="text-xs text-slate-400">' + (l.weather || 'No weather noted') + (l.narrative ? ' · ' + l.narrative.slice(0, 40) + (l.narrative.length > 40 ? '...' : '') : '') + '</p></div>' + (Array.isArray(l.crew) && l.crew.length > 0 ? '<span class="text-xs text-slate-400">' + l.crew.reduce(function(sum, c) { return sum + (parseInt(c.count) || 0); }, 0) + ' crew</span>' : '') + '</div>'; }).join('') + '</div>' : '<p class="text-sm text-slate-400">No daily logs yet.</p>') + '</div>' +
            '</div>';
          }
          async function submitDailyLog() {
            if (state.dailyLogSubmitting) return;
            hapticFeedback();
            const date = state.dailyLogDate;
            const crew = state.dailyLogCrew.filter(function(c) { return c.trade && c.trade.trim(); }).map(function(c) { return { trade: c.trade.trim(), count: parseInt(c.count) || 0 }; });
            const projectId = state.currentProject?.id || 'proj_001';

            // Production half of the merged form - see renderDailyLog().
            // Only worth its own /api/production call when there's
            // actually something to persist: either this date already has
            // an entry (so this keeps it in sync, including correcting a
            // count back down if that's what changed), or a field was
            // filled in. A pure weather/narrative day with nothing here
            // shouldn't create an empty ProductionEntry row just because
            // Production and Daily Log now share one screen.
            const prodEntry = state.productionEntry;
            const existingProd = state.production.find(function(p) { return p.date === date; });
            const pilesInstalled = parseInt(prodEntry.piles) || 0;
            const tablesInstalled = parseInt(prodEntry.tables) || 0;
            const modulesInstalled = parseInt(prodEntry.modules) || 0;
            const prodCrewId = prodEntry.crew || null;
            const prodSubcontractorId = prodEntry.subcontractor || null;
            const prodNotes = (prodEntry.notes || '').trim();
            const prodPhotos = prodEntry.photos || [];
            const shouldSaveProduction = !!existingProd || pilesInstalled > 0 || tablesInstalled > 0 || modulesInstalled > 0 || !!prodNotes || !!prodCrewId || !!prodSubcontractorId || prodPhotos.length > 0;

            state.dailyLogSubmitting = true;
            render();
            try {
              // Same pattern as production/inspection/refusal: photos are
              // still local data: URLs at this point, so they get uploaded
              // to the private bucket first - the {key, url} pairs that come
              // back are what persists and what buildGalleryPhotos() needs
              // to pick these up in the unified Gallery/Daily Report list.
              const uploadedPhotos = await uploadPendingPhotos(state.dailyLogPhotos, 'dailylog', projectId);
              const log = {
                date: date,
                crew: crew,
                weather: state.dailyLogWeather || null,
                visitors: state.dailyLogVisitors || null,
                narrative: state.dailyLogNarrative || null,
                photos: uploadedPhotos,
                user: state.currentUser.name
              };
              await saveDailyLog(log);
              const existingIdx = state.dailyLogs.findIndex(function(l) { return l.date === date; });
              if (existingIdx >= 0) state.dailyLogs[existingIdx] = log; else state.dailyLogs.unshift(log);
              state.dailyLogs.sort(function(a, b) { return b.date.localeCompare(a.date); });
              state.dailyLogPhotos = uploadedPhotos;

              if (shouldSaveProduction) {
                const uploadedProdPhotos = await uploadPendingPhotos(prodPhotos, 'production', projectId);
                const res = await fetch('/api/production', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    projectId,
                    pilesInstalled,
                    tablesInstalled,
                    modulesInstalled,
                    date: date || undefined,
                    crewId: prodCrewId,
                    subcontractorId: prodSubcontractorId,
                    notes: prodNotes || undefined,
                    loggedBy: state.currentUser.id,
                    photos: uploadedProdPhotos
                  })
                });
                const prodData = await res.json();
                if (state.currentProject && typeof prodData.installedPiles === 'number') {
                  state.currentProject.installedPiles = prodData.installedPiles;
                  state.currentProject.tablesInstalled = prodData.tablesInstalled;
                  state.currentProject.modulesInstalled = prodData.modulesInstalled;
                  const proj = state.projects.find(p => p.id === projectId);
                  if (proj) {
                    proj.installedPiles = prodData.installedPiles;
                    proj.tablesInstalled = prodData.tablesInstalled;
                    proj.modulesInstalled = prodData.modulesInstalled;
                  }
                }
                state.productionEntry.photos = uploadedProdPhotos;
                await loadProduction();
              }

              showToast('Daily log saved.', 'success');
            } catch (e) {
              console.error('Submit daily log error:', e);
              showToast('Could not save the daily log. Try again.', 'error');
            } finally {
              state.dailyLogSubmitting = false;
              render();
            }
          }
          async function saveDailyLog(log) {
            const projectId = state.currentProject?.id || 'proj_001';
            await fetch('/api/daily-logs', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                projectId,
                date: log.date,
                crew: log.crew,
                weather: log.weather,
                visitors: log.visitors,
                narrative: log.narrative,
                photos: log.photos,
                loggedBy: state.currentUser.id
              })
            });
          }

          // CLOSEOUT PUNCH LIST - not tied to a pile-by-pile flow like the
          // field-entry screens above; this is a filterable list with an
          // add-item form and per-item status controls, closer in shape to
          // the Settings tables than to the Refusal pattern.
          function renderPunchList() {
            const filters = [
              { id: 'open', label: 'Open' },
              { id: 'in_progress', label: 'In Progress' },
              { id: 'resolved', label: 'Resolved' },
              { id: 'all', label: 'All' }
            ];
            const items = state.punchFilter === 'all' ? state.punchItems : state.punchItems.filter(function(p) { return p.status === state.punchFilter; });
            const openCount = state.punchItems.filter(function(p) { return p.status !== 'resolved'; }).length;
            const canDelete = hasRole('admin');
            const priorityColor = { high: 'text-red-400', medium: 'text-amber-400', low: 'text-slate-400' };
            const addForm = state.punchFormOpen ? (
              '<div class="card rounded-xl p-5 space-y-3 mb-4">' +
                '<h3 class="font-display font-semibold text-white text-sm">New Punch Item</h3>' +
                '<div><label class="text-xs text-slate-400 mb-1 block">Description</label><textarea id="punchDescInput" rows="2" placeholder="What needs to be fixed or finished..." oninput="state.punchDescription=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none">' + (state.punchDescription || '') + '</textarea></div>' +
                '<div class="grid grid-cols-2 gap-3">' +
                  '<div><label class="text-xs text-slate-400 mb-1 block">Location</label><input type="text" id="punchLocationInput" value="' + (state.punchLocation || '') + '" oninput="state.punchLocation=this.value" placeholder="e.g. Row 12 / pile 12-4" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                  '<div><label class="text-xs text-slate-400 mb-1 block">Assigned To</label><input type="text" id="punchAssignedInput" value="' + (state.punchAssignedTo || '') + '" oninput="state.punchAssignedTo=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                '</div>' +
                '<div class="grid grid-cols-2 gap-3">' +
                  '<div><label class="text-xs text-slate-400 mb-1 block">Priority</label><div class="grid grid-cols-3 gap-2">' + ['low', 'medium', 'high'].map(function(p) { return '<button onclick="setPunchPriority(\\'' + p + '\\')" class="reason-btn text-xs py-2 capitalize ' + (state.punchPriority === p ? 'reason-btn-selected text-white' : 'text-slate-300') + '">' + p + '</button>'; }).join('') + '</div></div>' +
                  '<div><label class="text-xs text-slate-400 mb-1 block">Due Date</label>' + calendarField('punchDueDate') + '</div>' +
                '</div>' +
                renderPhotoCapture('punchlist') +
                '<div class="flex gap-2"><button onclick="submitPunchItem()" ' + (state.punchSubmitting ? 'disabled' : '') + ' class="flex-1 py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed text-black rounded-xl font-bold text-sm flex items-center justify-center gap-2">' + (state.punchSubmitting ? '<span class="spinner"></span><span>Saving...</span>' : '<span>Add Item</span>') + '</button><button onclick="closePunchForm()" ' + (state.punchSubmitting ? 'disabled' : '') + ' class="px-4 py-3 bg-slate-700 text-slate-300 rounded-xl font-medium text-sm disabled:opacity-60">Cancel</button></div>' +
              '</div>'
            ) : '';
            return '<div class="space-y-4 animate-fade-in">' +
              '<div class="flex items-center justify-between"><div><h1 class="font-display text-xl font-bold text-white">Punch List</h1><p class="text-sm text-slate-400">' + openCount + ' open item' + (openCount === 1 ? '' : 's') + '</p></div>' + (state.punchFormOpen ? '' : '<button onclick="openPunchForm()" class="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-black rounded-xl font-bold text-sm flex items-center gap-2">' + icon('plus', 'w-4 h-4') + ' New Item</button>') + '</div>' +
              addForm +
              '<div class="flex gap-1 p-1 bg-slate-800/50 rounded-xl overflow-x-auto max-w-md">' + filters.map(function(f) { return '<button onclick="setPunchFilter(\\'' + f.id + '\\')" class="flex-1 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ' + (state.punchFilter === f.id ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white') + '">' + f.label + '</button>'; }).join('') + '</div>' +
              (items.length === 0 ? '<div class="card rounded-xl p-8 text-center text-slate-400 text-sm">No ' + (state.punchFilter === 'all' ? '' : state.punchFilter.replace('_', ' ') + ' ') + 'punch items.</div>' :
              '<div class="space-y-3">' + items.map(function(p) {
                const dueLabel = p.dueDate ? parseLocalDate(p.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : null;
                const overdue = p.dueDate && p.status !== 'resolved' && parseLocalDate(p.dueDate).getTime() < Date.now();
                return '<div class="card rounded-xl p-4">' +
                  '<div class="flex items-start justify-between gap-3">' +
                    '<div class="flex-1 min-w-0"><p class="text-white text-sm whitespace-pre-wrap"><span class="font-mono text-[11px] text-slate-500 mr-1.5">' + (p.number || '—') + '</span>' + escapeHtml(p.description) + '</p>' +
                    '<div class="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 text-xs text-slate-400">' +
                      (p.location ? '<span>' + p.location + '</span>' : '') +
                      (p.assignedTo ? '<span>' + p.assignedTo + '</span>' : '') +
                      '<span class="' + (priorityColor[p.priority] || 'text-slate-400') + ' capitalize">' + p.priority + '</span>' +
                      (dueLabel ? '<span class="' + (overdue ? 'text-red-400' : '') + '">Due ' + dueLabel + '</span>' : '') +
                    '</div></div>' +
                    (canDelete ? '<button onclick="deletePunchItem(\\'' + p.id + '\\')" class="p-1.5 text-slate-400 hover:text-red-400">' + icon('trash-2', 'w-4 h-4') + '</button>' : '') +
                  '</div>' +
                  (p.photos && p.photos.length > 0 ? '<div class="mt-3"><p class="text-[10px] text-slate-500 uppercase mb-1">Reported</p><div class="photo-grid">' + p.photos.slice(0, 4).map(function(ph) { return '<div class="photo-thumb"><img src="' + ph.url + '" alt="Photo"></div>'; }).join('') + '</div></div>' : '') +
                  (p.resolutionPhotos && p.resolutionPhotos.length > 0 ? '<div class="mt-3"><p class="text-[10px] text-green-400 uppercase mb-1">Proof of fix</p><div class="photo-grid">' + p.resolutionPhotos.slice(0, 4).map(function(ph) { return '<div class="photo-thumb"><img src="' + ph.url + '" alt="Resolution photo"></div>'; }).join('') + '</div></div>' : '') +
                  (state.punchResolvingId === p.id ?
                    '<div class="mt-3 bg-slate-900/60 border border-green-500/40 rounded-lg p-3 space-y-3">' +
                      '<p class="text-xs text-slate-300">Add a photo showing the fix before resolving this item.</p>' +
                      renderPhotoCapture('punchresolve') +
                      '<div class="flex gap-2">' +
                        '<button onclick="confirmResolvePunch(\\'' + p.id + '\\')" ' + (state.punchResolveSubmitting || !state.punchResolvePhotos.length ? 'disabled' : '') + ' class="flex-1 py-2.5 bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-bold text-xs flex items-center justify-center gap-2">' + (state.punchResolveSubmitting ? '<span class="spinner"></span><span>Resolving...</span>' : '<span>Confirm Resolve</span>') + '</button>' +
                        '<button onclick="closeResolvePunch()" ' + (state.punchResolveSubmitting ? 'disabled' : '') + ' class="px-4 py-2.5 bg-slate-700 text-slate-300 rounded-lg font-medium text-xs disabled:opacity-50">Cancel</button>' +
                      '</div>' +
                    '</div>'
                  :
                  '<div class="flex gap-2 mt-3">' +
                    (p.status !== 'open' ? '<button onclick="setPunchStatus(\\'' + p.id + '\\', \\'open\\')" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-500/20 text-blue-400 flex items-center gap-1.5">' + icon('rotate-ccw', 'w-3.5 h-3.5') + 'Reopen</button>' : '') +
                    (p.status !== 'in_progress' ? '<button onclick="setPunchStatus(\\'' + p.id + '\\', \\'in_progress\\')" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/20 text-amber-400">In Progress</button>' : '') +
                    (p.status !== 'resolved' ? '<button onclick="openResolvePunch(\\'' + p.id + '\\')" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-green-600 text-white">Resolve</button>' : '<span class="px-3 py-1.5 rounded-lg text-xs font-medium bg-green-600/20 text-green-400">Resolved</span>') +
                  '</div>') +
                '</div>';
              }).join('') + '</div>') +
            '</div>';
          }
          function openPunchForm() { state.punchFormOpen = true; render(); }
          function closePunchForm() {
            state.punchFormOpen = false;
            state.punchDescription = '';
            state.punchLocation = '';
            state.punchPriority = 'medium';
            state.punchAssignedTo = '';
            state.punchDueDate = '';
            state.punchNotes = '';
            state.punchPhotos = [];
            render();
          }
          function setPunchPriority(p) { state.punchPriority = p; render(); }
          function setPunchFilter(f) { state.punchFilter = f; render(); }
          // Used to do none of its work inside a visible "busy" state at
          // all - the form just sat there exactly as typed, Add Item still
          // tappable, until BOTH the sequential photo uploads AND the
          // /api/punchlist round trip finished, at which point the whole
          // form vanished via closePunchForm(). Nothing on screen
          // acknowledged the tap in between, which is exactly why this got
          // tapped more than once. Also closed (and so cleared) the form
          // even when the save had failed, silently discarding whatever
          // had been typed. Now matches the Production/Daily Log/Gallery
          // pattern: disable the button and show a spinner for the whole
          // in-flight window, and only close/clear the form once the item
          // has actually been saved.
          async function submitPunchItem() {
            if (state.punchSubmitting) return;
            hapticFeedback();
            if (!state.punchDescription || !state.punchDescription.trim()) { alert('Enter a description for this punch item.'); return; }
            state.punchSubmitting = true;
            render();
            try {
              const uploadedPhotos = await uploadPendingPhotos(state.punchPhotos, 'punchlist', 'punch');
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/punchlist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  projectId,
                  description: state.punchDescription.trim(),
                  location: state.punchLocation || null,
                  priority: state.punchPriority,
                  assignedTo: state.punchAssignedTo || null,
                  dueDate: state.punchDueDate || null,
                  photos: uploadedPhotos,
                  createdBy: state.currentUser.id
                })
              });
              const created = await res.json();
              if (!created || !created.id) throw new Error('Punch item create failed');
              state.punchItems.unshift({
                id: created.id,
                number: created.number,
                description: created.description,
                location: created.location,
                status: created.status,
                priority: created.priority,
                assignedTo: created.assignedTo,
                dueDate: created.dueDate,
                notes: created.notes,
                photos: uploadedPhotos,
                resolutionPhotos: [],
                resolvedAt: created.resolvedAt,
                createdBy: state.currentUser.name,
                createdAt: created.createdAt
              });
              state.punchSubmitting = false;
              closePunchForm();
              showToast('Punch item added.', 'success');
            } catch (e) {
              console.error('Save punch item error:', e);
              state.punchSubmitting = false;
              render();
              showToast('Failed to save punch item - check your connection and try again.', 'error');
            }
          }
          // Only for the open <-> in_progress transitions now - resolving
          // requires a fix photo (see openResolvePunch/confirmResolvePunch
          // below) and never goes through this function, so there's no path
          // that marks something resolved without one.
          async function setPunchStatus(id, status) {
            hapticFeedback();
            const item = state.punchItems.find(function(p) { return p.id === id; });
            if (!item) return;
            item.status = status;
            if (status === 'resolved') item.resolvedAt = new Date().toISOString();
            render();
            try {
              await fetch('/api/punchlist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, projectId: state.currentProject?.id || 'proj_001', status })
              });
            } catch (e) { console.error('Update punch status error:', e); }
          }
          // Resolving a punch item requires proof it was actually fixed -
          // Glen's own words were "I'm only able to resolve the item and not
          // provide photo documentation of the fix for proof." Tapping
          // Resolve now opens an inline panel (same pattern as the Refusal
          // List's inline resolve panel) instead of flipping status
          // immediately; Confirm Resolve stays disabled until at least one
          // photo is attached, and the server enforces the same rule so
          // there's no path around it.
          function openResolvePunch(id) {
            hapticFeedback();
            state.punchResolvingId = id;
            state.punchResolvePhotos = [];
            render();
          }
          function closeResolvePunch() {
            state.punchResolvingId = null;
            state.punchResolvePhotos = [];
            render();
          }
          async function confirmResolvePunch(id) {
            if (state.punchResolveSubmitting) return;
            if (!state.punchResolvePhotos || state.punchResolvePhotos.length === 0) {
              showToast('Add a photo of the fix before resolving.', 'error');
              return;
            }
            hapticFeedback();
            state.punchResolveSubmitting = true;
            render();
            try {
              const uploaded = await uploadPendingPhotos(state.punchResolvePhotos, 'punchresolve', 'punch');
              const res = await fetch('/api/punchlist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, projectId: state.currentProject?.id || 'proj_001', status: 'resolved', resolutionPhotos: uploaded })
              });
              if (!res.ok) {
                const err = await res.json().catch(function() { return {}; });
                throw new Error(err.error || 'Failed to resolve punch item');
              }
              const updated = await res.json();
              const item = state.punchItems.find(function(p) { return p.id === id; });
              if (item) {
                item.status = 'resolved';
                item.resolvedAt = updated.resolvedAt;
                item.resolutionPhotos = uploaded;
              }
              state.punchResolveSubmitting = false;
              state.punchResolvingId = null;
              state.punchResolvePhotos = [];
              // Resolving used to drop the item straight out of view if you
              // were on the Open filter (the default), which is exactly why
              // Glen couldn't find a way back to it - Reopen has always
              // existed, it just lived on a filter tab nothing pointed him
              // to. Switching to the Resolved tab keeps the item (and its
              // Reopen button) right where the resolve action just happened.
              state.punchFilter = 'resolved';
              render();
              showToast('Punch item resolved.', 'success');
            } catch (e) {
              console.error('Resolve punch item error:', e);
              state.punchResolveSubmitting = false;
              render();
              showToast(e.message === 'A photo is required to resolve a punch item.' ? e.message : 'Failed to resolve - check your connection and try again.', 'error');
            }
          }
          async function deletePunchItem(id) {
            if (!confirm('Delete this punch item? This cannot be undone.')) return;
            hapticFeedback();
            state.punchItems = state.punchItems.filter(function(p) { return p.id !== id; });
            render();
            try {
              const res = await fetch('/api/punchlist?id=' + id, { method: 'DELETE' });
              if (!res.ok) {
                const err = await res.json().catch(function() { return {}; });
                alert(err.error || 'Failed to delete punch item.');
                loadPunchItems();
              }
            } catch (e) { console.error('Delete punch item error:', e); }
          }
          async function loadPunchItems() {
            try {
              const projectId = state.currentProject?.id || 'proj_001';
              const res = await fetch('/api/punchlist?projectId=' + projectId);
              const data = await res.json();
              if (Array.isArray(data)) {
                state.punchItems = data;
                render();
              }
            } catch (e) { console.error('Load punch items error:', e); }
          }

          // CALENDAR FIELD - a custom date picker used anywhere the app asks
          // for a date, replacing every native input[type=date]. The native
          // popover is a true OS/browser widget that can't be restyled with
          // CSS and looks/behaves nothing like the rest of the app - this
          // started as a one-off for Production Entry, then got pulled out
          // into this single shared component so Delays, Schedule, COI,
          // Subcontractors, Materials, Punch List, and the report date
          // pickers all open the exact same calendar instead of each having
          // its own native popover (or its own copy-pasted custom one).
          //
          // A field is addressed by its state path as a plain string (e.g.
          // "delayDate", "productionEntry.date", "reportDates.daily") so one
          // generic set of functions can read/write any of them without a
          // bespoke pair of functions per field. CALENDAR_CONFIG says, per
          // field, whether dates after today are disabled (maxToday - true
          // for things that already happened, like a log entry or a report
          // range; false/omitted for things that haven't yet, like a planned
          // milestone or a COI expiration) and whether it renders at the
          // compact size used in modals/sidebars vs. the larger touch
          // target used on the full-page Production/Delays forms.
          const CALENDAR_CONFIG = {
            'productionEntry.date': { maxToday: true },
            'delayDate': { maxToday: true },
            'reportDates.daily': { maxToday: true, compact: true },
            'reportDates.weekly': { maxToday: true, compact: true },
            // monthOnly swaps the day-grid dropdown for a 12-month grid and
            // steps calendarCursor by year instead of by month - see
            // toggleCalendar/navCalendar/renderCalendarDropdown below. The
            // stored value is 'YYYY-MM', same format reportDates.monthly
            // always used (generateMonthlyReport derives month start/end
            // from it the same way regardless of how it was picked).
            'reportDates.monthly': { maxToday: true, compact: true, monthOnly: true },
            'reportDates.qcStart': { maxToday: true, compact: true },
            'reportDates.qcEnd': { maxToday: true, compact: true },
            'reportDates.refusalStart': { maxToday: true, compact: true },
            'reportDates.refusalEnd': { maxToday: true, compact: true },
            'milestonePlannedStart': { compact: true },
            'milestonePlannedEnd': { compact: true },
            'milestoneActualStart': { maxToday: true, compact: true },
            'milestoneActualEnd': { maxToday: true, compact: true },
            'coiExpiresAt': { compact: true },
            'subDueDate': { compact: true },
            'materialExpectedDate': { compact: true },
            'punchDueDate': { compact: true },
            'galleryUploadDate': { maxToday: true, compact: true },
            'dailyLogDate': { maxToday: true },
          };
          // Which report date fields get a "data recorded that day" dot on
          // their calendar (Raken-style), and what counts as data for each -
          // matching exactly what that field's own report actually pulls,
          // so the dot never promises data the report then shows as empty.
          // Daily/Weekly pull from every log source (see generateDailyReport/
          // generateWeeklyReport); QC and Refusal are scoped to just their
          // own record type (see generateQCReport/generateRefusalReport).
          // Everything else (production entry date, milestones, COI expiry,
          // etc.) isn't a report field and gets no dots at all.
          const REPORT_CALENDAR_SOURCES = {
            'reportDates.daily': 'activity',
            'reportDates.weekly': 'activity',
            'reportDates.qcStart': 'inspections',
            'reportDates.qcEnd': 'inspections',
            'reportDates.refusalStart': 'refusals',
            'reportDates.refusalEnd': 'refusals'
          };
          // Built once per calendar render (not re-scanned per day cell) -
          // on a project with thousands of inspections/refusals, filtering
          // per cell would mean re-walking the whole array ~35-42 times for
          // one month view. Returns null for any non-report field, which
          // renderCalendarDropdown treats as "no dots here".
          function datesWithDataSet(fieldPath) {
            const source = REPORT_CALENDAR_SOURCES[fieldPath];
            if (!source) return null;
            const set = new Set();
            if (source === 'activity' || source === 'inspections') {
              (state.inspections || []).forEach(function(i) { set.add(localDateStr(i.timestamp)); });
            }
            if (source === 'activity' || source === 'refusals') {
              (state.refusals || []).forEach(function(r) { set.add(localDateStr(r.timestamp)); });
            }
            if (source === 'activity') {
              (state.production || []).forEach(function(p) { if (p.date) set.add(p.date); });
              (state.delays || []).forEach(function(d) { if (d.date) set.add(d.date); });
              (state.dailyLogs || []).forEach(function(l) { if (l.date) set.add(l.date); });
            }
            return set;
          }
          function getStateByPath(path) {
            const parts = path.split('.');
            let obj = state;
            for (let i = 0; i < parts.length; i++) { if (obj == null) return obj; obj = obj[parts[i]]; }
            return obj;
          }
          function setStateByPath(path, value) {
            const parts = path.split('.');
            let obj = state;
            for (let i = 0; i < parts.length - 1; i++) { obj = obj[parts[i]]; }
            obj[parts[parts.length - 1]] = value;
          }
          function formatCalendarDateLabel(dateStr, compact) {
            // A month-only value is 'YYYY-MM' (no day) - detect by shape
            // rather than threading opts through every call site.
            if (/^\\d{4}-\\d{2}$/.test(dateStr)) {
              return new Date(dateStr + '-01T00:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            }
            return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', compact ? { month: 'short', day: 'numeric', year: 'numeric' } : { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
          }
          // fieldPath can contain dots ('reportDates.qcStart') which aren't
          // legal in a bare id selector, hence the swap below wherever a
          // field path is used as a DOM id.
          function calendarTriggerId(fieldPath) { return 'calendar-trigger-' + fieldPath.replace(/\\./g, '-'); }
          // toggleCalendar/navCalendar/selectCalendarDate previously all
          // called the full render() - which rebuilds #app's ENTIRE
          // innerHTML - for what's really just a small fixed-position
          // dropdown opening, paging, or closing. Since the app's CSS comes
          // from Tailwind's CDN build (scans the DOM and injects rules
          // after each change - see the revealApp() comment above
          // initializeApp), every one of those full rebuilds produced a
          // visible flash as Tailwind re-scanned the whole app. Clicking
          // through a few months/years to find a date meant a flash per
          // click - reported as the app "blinking" while picking dates.
          // These three now only touch #calendarPortal (a dedicated node
          // outside #app - see renderCalendarPortal) and, once a date is
          // actually picked, the one trigger button whose label changed -
          // never the rest of the page. Same pattern updateNotifUI() above
          // already uses for the notification bell, for the same reason.
          function toggleCalendar(fieldPath) {
            if (state.calendarOpenField === fieldPath) {
              state.calendarOpenField = null;
            } else {
              const opts = CALENDAR_CONFIG[fieldPath] || {};
              const current = getStateByPath(fieldPath);
              // monthOnly: calendarCursor tracks just the year being
              // browsed (a 4-digit string), not a 'YYYY-MM' month cursor -
              // see navCalendar/renderCalendarDropdown below.
              state.calendarCursor = opts.monthOnly
                ? (current || localDateStr(Date.now()).slice(0, 7)).slice(0, 4)
                : (current || localDateStr(Date.now())).slice(0, 7);
              state.calendarOpenField = fieldPath;
            }
            renderCalendarPortal();
          }
          function navCalendar(delta) {
            const opts = CALENDAR_CONFIG[state.calendarOpenField] || {};
            if (opts.monthOnly) {
              state.calendarCursor = String(Number(state.calendarCursor) + delta);
              renderCalendarPortal();
              return;
            }
            const parts = state.calendarCursor.split('-').map(Number);
            let y = parts[0], m = parts[1] + delta;
            if (m < 1) { m = 12; y -= 1; } else if (m > 12) { m = 1; y += 1; }
            state.calendarCursor = y + '-' + pad2(m);
            renderCalendarPortal();
          }
          function selectCalendarDate(dateStr) {
            const fieldPath = state.calendarOpenField;
            setStateByPath(fieldPath, dateStr);
            state.calendarOpenField = null;
            renderCalendarPortal();
            const trigger = fieldPath ? document.getElementById(calendarTriggerId(fieldPath)) : null;
            if (trigger) {
              trigger.outerHTML = calendarTriggerHtml(fieldPath);
              if (window.lucide) lucide.createIcons();
            } else {
              // Trigger button isn't on screen (e.g. the view changed out
              // from under an open picker) - fall back to a full render()
              // rather than leaving the rest of the page stale.
              render();
            }
          }
          // Just the calendar's own content box (header/weekdays/day grid/
          // Jump to Today) with no positioning of its own - renderCalendar
          // Portal() below is what decides where this lands on screen.
          function renderCalendarDropdown(fieldPath) {
            const opts = CALENDAR_CONFIG[fieldPath] || {};
            if (opts.monthOnly) return renderMonthOnlyCalendarDropdown(fieldPath, opts);
            const todayStr = localDateStr(Date.now());
            const cursor = state.calendarCursor || todayStr.slice(0, 7);
            const parts = cursor.split('-').map(Number);
            const cy = parts[0], cm = parts[1];
            const firstDow = new Date(cy, cm - 1, 1).getDay();
            const totalDays = daysInMonth(cy, cm);
            const selected = getStateByPath(fieldPath) || (opts.maxToday ? todayStr : '');
            const monthLabel = new Date(cy, cm - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            // null on every non-report field (see REPORT_CALENDAR_SOURCES) -
            // dataSet is only ever truthy for the 6 report date pickers.
            const dataSet = datesWithDataSet(fieldPath);
            let cells = '';
            for (let i = 0; i < firstDow; i++) cells += '<div></div>';
            for (let day = 1; day <= totalDays; day++) {
              const ds = cy + '-' + pad2(cm) + '-' + pad2(day);
              const isDisabled = !!(opts.maxToday && ds > todayStr);
              const isSelected = ds === selected;
              const isToday = ds === todayStr;
              const hasData = !!(dataSet && dataSet.has(ds));
              const cls = isSelected ? 'bg-amber-500 text-black font-bold' : isDisabled ? 'text-slate-600 cursor-not-allowed' : isToday ? 'border border-amber-500 text-amber-400' : 'text-slate-200 hover:bg-slate-700';
              const dot = hasData ? '<span class="absolute bottom-1 w-1 h-1 rounded-full bg-green-400' + (isSelected ? ' ring-1 ring-black/40' : '') + '"></span>' : '';
              cells += '<button type="button" ' + (isDisabled ? 'disabled' : 'onclick="selectCalendarDate(\\'' + ds + '\\')"') + (hasData ? ' title="Data recorded on this date"' : '') + ' class="relative h-9 w-9 rounded-lg text-sm flex items-center justify-center ' + cls + '">' + day + dot + '</button>';
            }
            const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(function(d) { return '<div class="h-6 flex items-center justify-center text-[10px] text-slate-400 uppercase">' + d + '</div>'; }).join('');
            return '<div class="p-3 bg-slate-900 border border-slate-600 rounded-xl shadow-xl" style="width:272px;" onclick="event.stopPropagation()">' +
                '<div class="flex items-center justify-between mb-2">' +
                  '<button type="button" onclick="navCalendar(-1)" class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-700 text-slate-300">' + icon('chevron-left', 'w-4 h-4') + '</button>' +
                  '<span class="text-sm font-semibold text-white">' + monthLabel + '</span>' +
                  '<button type="button" onclick="navCalendar(1)" class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-700 text-slate-300">' + icon('chevron-right', 'w-4 h-4') + '</button>' +
                '</div>' +
                '<div class="grid grid-cols-7 gap-1 mb-1 justify-items-center">' + weekdays + '</div>' +
                '<div class="grid grid-cols-7 gap-1 justify-items-center">' + cells + '</div>' +
                '<button type="button" onclick="selectCalendarDate(\\'' + todayStr + '\\')" class="w-full mt-2 py-2 text-xs text-amber-400 hover:text-amber-300 font-medium">Jump to Today</button>' +
              '</div>';
          }
          // Month-granularity variant for monthOnly fields (currently just
          // reportDates.monthly) - a 12-month grid for one year at a time,
          // with the year stepped by navCalendar instead of the month.
          // Selected/stored value stays 'YYYY-MM', same shape every other
          // caller of this field already expects.
          const MONTH_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          function renderMonthOnlyCalendarDropdown(fieldPath, opts) {
            const todayStr = localDateStr(Date.now());
            const currentMonthStr = todayStr.slice(0, 7);
            const year = Number(state.calendarCursor) || Number(currentMonthStr.slice(0, 4));
            const selected = getStateByPath(fieldPath) || (opts.maxToday ? currentMonthStr : '');
            let cells = '';
            for (let m = 1; m <= 12; m++) {
              const ms = year + '-' + pad2(m);
              const isDisabled = !!(opts.maxToday && ms > currentMonthStr);
              const isSelected = ms === selected;
              const isCurrent = ms === currentMonthStr;
              const cls = isSelected ? 'bg-amber-500 text-black font-bold' : isDisabled ? 'text-slate-600 cursor-not-allowed' : isCurrent ? 'border border-amber-500 text-amber-400' : 'text-slate-200 hover:bg-slate-700';
              cells += '<button type="button" ' + (isDisabled ? 'disabled' : 'onclick="selectCalendarDate(\\'' + ms + '\\')"') + ' class="h-12 rounded-lg text-sm font-medium flex items-center justify-center ' + cls + '">' + MONTH_ABBR[m - 1] + '</button>';
            }
            return '<div class="p-3 bg-slate-900 border border-slate-600 rounded-xl shadow-xl" style="width:272px;" onclick="event.stopPropagation()">' +
                '<div class="flex items-center justify-between mb-2">' +
                  '<button type="button" onclick="navCalendar(-1)" class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-700 text-slate-300">' + icon('chevron-left', 'w-4 h-4') + '</button>' +
                  '<span class="text-sm font-semibold text-white">' + year + '</span>' +
                  '<button type="button" onclick="navCalendar(1)" class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-700 text-slate-300">' + icon('chevron-right', 'w-4 h-4') + '</button>' +
                '</div>' +
                '<div class="grid grid-cols-3 gap-1.5">' + cells + '</div>' +
                '<button type="button" onclick="selectCalendarDate(\\'' + currentMonthStr + '\\')" class="w-full mt-2 py-2 text-xs text-amber-400 hover:text-amber-300 font-medium">Jump to This Month</button>' +
              '</div>';
          }
          // Positions and fills #calendarPortal - the dedicated element
          // declared as a sibling of #app in page.tsx's JSX, outside the
          // tree render() rewrites, so an open calendar is never nested
          // inside whatever card/column triggered it and is always the
          // last thing painted in the document. Called at the end of every
          // render(), since render() is also what runs on every toggle/
          // nav/select (see toggleCalendar/navCalendar/selectCalendarDate
          // above) - so this re-syncs on every one of those too.
          function renderCalendarPortal() {
            const portal = document.getElementById('calendarPortal');
            if (!portal) return;
            const fieldPath = state.calendarOpenField;
            if (!fieldPath) { portal.innerHTML = ''; return; }
            const trigger = document.getElementById(calendarTriggerId(fieldPath));
            if (!trigger) { portal.innerHTML = ''; return; }
            const rect = trigger.getBoundingClientRect();
            const margin = 8;
            const boxWidth = 272;
            // Default: left-aligned under the field, like the old inline
            // version. Clamp so it never runs off either edge of the
            // viewport - this is what actually fixes the QC/Refusal Start/
            // End fields, whose ~164px column is narrower than the
            // calendar itself; those just get nudged left until they fit
            // instead of overflowing past the edge of the screen.
            let left = rect.left;
            if (left + boxWidth > window.innerWidth - margin) left = window.innerWidth - margin - boxWidth;
            if (left < margin) left = margin;
            // Flip above the field when there isn't room below - the box
            // is a little over 300px tall with the header/weekdays/6 rows/
            // Jump to Today button, so this estimate only needs to be in
            // the right ballpark to pick the better side.
            const estBoxHeight = 340;
            let top = rect.bottom + margin;
            if (top + estBoxHeight > window.innerHeight && rect.top - estBoxHeight - margin > 0) {
              top = rect.top - estBoxHeight - margin;
            }
            portal.innerHTML =
              '<div onclick="toggleCalendar(\\'' + fieldPath + '\\')" class="fixed inset-0 z-[90]"></div>' +
              '<div class="fixed z-[91]" style="top:' + top + 'px;left:' + left + 'px;">' + renderCalendarDropdown(fieldPath) + '</div>';
            if (window.lucide) lucide.createIcons();
          }
          // Drop-in replacement for input[type=date] - call as
          // calendarField('someStatePath') wherever a date field used to be
          // a native input. placeholder (optional) shows when the field is
          // unset; CALENDAR_CONFIG controls size and the max-today rule.
          // The dropdown itself no longer renders inline here - see
          // renderCalendarPortal() above.
          // Split out from calendarField() so selectCalendarDate() can
          // refresh just the trigger button's own markup (new label, same
          // id) after a pick, via outerHTML, instead of going through the
          // full render() - see selectCalendarDate below for why.
          function calendarTriggerHtml(fieldPath, placeholder) {
            const opts = CALENDAR_CONFIG[fieldPath] || {};
            const val = getStateByPath(fieldPath);
            const compact = !!opts.compact;
            const label = val ? formatCalendarDateLabel(val, compact) : (placeholder || 'Select date');
            const btnClass = compact
              ? 'w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm flex items-center justify-between'
              : 'w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white flex items-center justify-between';
            const iconClass = compact ? 'w-3.5 h-3.5 text-slate-400 flex-shrink-0' : 'w-4 h-4 text-slate-400 flex-shrink-0';
            return '<button type="button" id="' + calendarTriggerId(fieldPath) + '" onclick="toggleCalendar(\\'' + fieldPath + '\\')" class="' + btnClass + '"><span' + (val ? '' : ' class="text-slate-400"') + '>' + label + '</span>' + icon('calendar', iconClass) + '</button>';
          }
          function calendarField(fieldPath, placeholder) {
            return '<div class="relative">' + calendarTriggerHtml(fieldPath, placeholder) + '</div>';
          }

          // PRODUCTION - WITH PHOTO CAPTURE
          function renderProduction() {
            const entry = state.productionEntry;
            const submitting = state.productionSubmitting;
            return '<div class="space-y-4 animate-fade-in max-w-lg mx-auto"><div><h1 class="font-display text-xl font-bold text-white">Production Entry</h1></div><div class="bg-slate-800/50 border border-slate-700 rounded-xl p-5 space-y-4">' +
              '<div><label class="text-xs text-slate-400 uppercase mb-1.5 block">Date</label>' + calendarField('productionEntry.date') + '<p class="text-xs text-slate-400 mt-1">Logging counts/photos for an earlier day? Pick that date here.</p></div>' +
              '<div><label class="text-xs text-slate-400 uppercase mb-1.5 block">Crew</label><select onchange="state.productionEntry.crew=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white"><option value="">Select...</option>' + state.crews.map(c => '<option value="' + c.id + '"' + (entry.crew === c.id ? ' selected' : '') + '>' + c.name + '</option>').join('') + '</select></div>' +
              '<div><label class="text-xs text-slate-400 uppercase mb-1.5 block">Subcontractor</label><select onchange="state.productionEntry.subcontractor=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white"><option value="">Select...</option>' + state.subcontractors.map(s => '<option value="' + s.id + '"' + (entry.subcontractor === s.id ? ' selected' : '') + '>' + s.name + '</option>').join('') + '</select></div>' +
              '<div class="grid grid-cols-3 gap-3"><div><label class="text-xs text-slate-400 mb-1 block">Piles</label><input type="number" min="0" value="' + entry.piles + '" oninput="state.productionEntry.piles=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-3 text-white font-mono text-center" placeholder="0"></div><div><label class="text-xs text-slate-400 mb-1 block">Tables</label><input type="number" min="0" value="' + entry.tables + '" oninput="state.productionEntry.tables=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-3 text-white font-mono text-center" placeholder="0"></div><div><label class="text-xs text-slate-400 mb-1 block">Modules</label><input type="number" min="0" value="' + entry.modules + '" oninput="state.productionEntry.modules=this.value" class="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-3 text-white font-mono text-center" placeholder="0"></div></div>' +
              '<div><label class="text-xs text-slate-400 uppercase mb-1.5 block">Notes</label><textarea oninput="state.productionEntry.notes=this.value" rows="2" placeholder="Any issues or notes..." class="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white resize-none text-sm">' + (entry.notes || '') + '</textarea></div>' +
              '<div>' + renderPhotoCapture('production') + '</div>' +
              '<button onclick="submitProduction()" ' + (submitting ? 'disabled' : '') + ' class="w-full py-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed text-black rounded-xl font-bold text-lg flex items-center justify-center gap-2">' + (submitting ? '<span class="spinner"></span><span>Saving...</span>' : '<span>Submit</span>') + '</button>' +
            '</div></div>';
          }
          // Previously this just showed an alert and threw away everything
          // typed into the form - nothing was ever read from the inputs or
          // sent anywhere, and there was no API route to receive it if it
          // had been. Every "production" figure on every dashboard, report,
          // and analytics chart was reading an array that could never
          // contain real data. This now actually reads the form, persists
          // it per-project via /api/production, and keeps the current
          // project's cached installedPiles count in sync with the server.
          async function submitProduction() {
            if (state.productionSubmitting) return;
            hapticFeedback();
            const entry = state.productionEntry;
            // Defaults to today (the date picker opens pre-filled and caps
            // at today), but a field crew logging yesterday's counts the next
            // morning can back-date this to whichever day the work actually
            // happened. Picking a date that already has an entry updates
            // that day's totals rather than adding a second entry for it -
            // same upsert-by-day behavior /api/production already had.
            const dateStr = entry.date || null;
            const pilesInstalled = parseInt(entry.piles) || 0;
            // Was appended into the Notes text as "N tables, N modules" -
            // now stored as real numeric fields so the dashboards can chart
            // them the same way they chart piles.
            const tablesInstalled = parseInt(entry.tables) || 0;
            const modulesInstalled = parseInt(entry.modules) || 0;
            const crewId = entry.crew || null;
            const subcontractorId = entry.subcontractor || null;
            const notes = (entry.notes || '').trim();

            if (pilesInstalled <= 0 && tablesInstalled <= 0 && modulesInstalled <= 0 && !notes) {
              showToast('Enter a pile, table or module count, or a note, before submitting.', 'error');
              return;
            }

            const photos = entry.photos;
            const projectId = state.currentProject?.id || 'proj_001';
            // A real submit (photo upload + API round trip) can take a few
            // seconds with nothing visibly happening in between - previously
            // just a silent pause, then a blocking alert() once it finally
            // finished. Disables the button and shows a spinner for the
            // whole in-flight window so it's obvious something is working,
            // and swaps the blocking alert() for the existing (and until now
            // unused) toast so a mistake doesn't need a tap to dismiss.
            state.productionSubmitting = true;
            render();
            try {
              const uploadedPhotos = await uploadPendingPhotos(photos, 'production', projectId);
              const res = await fetch('/api/production', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  projectId,
                  pilesInstalled,
                  tablesInstalled,
                  modulesInstalled,
                  date: dateStr || undefined,
                  crewId,
                  subcontractorId,
                  notes: notes || undefined,
                  loggedBy: state.currentUser.id,
                  photos: uploadedPhotos
                })
              });
              const data = await res.json();
              if (state.currentProject && typeof data.installedPiles === 'number') {
                state.currentProject.installedPiles = data.installedPiles;
                state.currentProject.tablesInstalled = data.tablesInstalled;
                state.currentProject.modulesInstalled = data.modulesInstalled;
                const proj = state.projects.find(p => p.id === projectId);
                if (proj) {
                  proj.installedPiles = data.installedPiles;
                  proj.tablesInstalled = data.tablesInstalled;
                  proj.modulesInstalled = data.modulesInstalled;
                }
              }
              state.productionEntry = { date: null, crew: null, subcontractor: null, piles: '', tables: '', modules: '', notes: '', photos: [] };
              await loadProduction();
              state.productionSubmitting = false;
              render();
              showToast('Production entry saved.', 'success');
            } catch (e) {
              console.error('Save production error:', e);
              state.productionSubmitting = false;
              render();
              showToast('Failed to save production entry - check your connection and try again.', 'error');
            }
          }

          function renderSettings() {
            const tabs = [
              { id: 'company', label: 'Company', icon: 'building-2' },
              { id: 'projects', label: 'Projects', icon: 'folder' },
              { id: 'crews', label: 'Crews', icon: 'users' },
              { id: 'subcontractors', label: 'Subcontractors', icon: 'hard-hat' },
              { id: 'racking', label: 'Racking', icon: 'sliders-horizontal' },
              { id: 'pileLayout', label: 'Pile Layout', icon: 'layout-grid' },
              { id: 'moduleRows', label: 'Module Rows', icon: 'list-ordered' },
              { id: 'qaqcImport', label: 'QA/QC Import', icon: 'upload' },
              { id: 'users', label: 'Users', icon: 'user' },
            ];
            
            return '<div class="space-y-6 animate-fade-in">' +
              '<div class="flex items-center justify-between"><div><h1 class="font-display text-2xl font-bold text-white">Settings</h1><p class="text-slate-400">Manage your organization</p></div></div>' +
              '<div class="flex gap-1 p-1 bg-slate-800/50 rounded-xl overflow-x-auto">' + tabs.map(t => '<button onclick="setSettingsTab(\\'' + t.id + '\\')" class="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ' + (state.settingsTab === t.id ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white hover:bg-slate-700/50') + '">' + icon(t.icon, 'w-4 h-4') + t.label + '</button>').join('') + '</div>' +
              '<div id="settingsContent">' + renderSettingsContent() + '</div>' +
              (state.editingItem ? renderEditModal() : '') +
            '</div>';
          }
          
          function setSettingsTab(tab) { state.settingsTab = tab; render(); }
          
          function renderSettingsContent() {
            switch(state.settingsTab) {
              case 'company': return renderCompanySettings();
              case 'projects': return renderProjectsSettings();
              case 'crews': return renderCrewsSettings();
              case 'subcontractors': return renderSubcontractorsSettings();
              case 'racking': return renderRackingSettings();
              case 'pileLayout': return renderPileLayoutSettings();
              case 'moduleRows': return renderModuleRowSettings();
              case 'qaqcImport': return renderQaqcImportSettings();
              case 'users': return renderUsersSettings();
              default: return renderCompanySettings();
            }
          }
          
          function renderCompanySettings() {
            const company = state.company || { name: 'Loading...', tier: 'starter' };
            const canEdit = hasRole('admin');
            const dis = canEdit ? '' : ' disabled';
            return '<div class="card rounded-xl p-6">' +
              '<h3 class="font-display font-semibold text-white mb-6">Company Information</h3>' +
              (canEdit ? '' : '<p class="text-xs text-slate-400 mb-4">View only - ask an admin to change company settings.</p>') +
              '<div class="space-y-4">' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Company Name</label>' +
                '<input type="text" id="companyName" value="' + (company.name || '') + '"' + dis + ' class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white disabled:opacity-50" placeholder="Enter company name"></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Subscription Tier</label>' +
                '<select id="companyTier"' + dis + ' class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white disabled:opacity-50">' +
                  '<option value="starter" ' + (company.tier === 'starter' ? 'selected' : '') + '>Starter</option>' +
                  '<option value="professional" ' + (company.tier === 'professional' ? 'selected' : '') + '>Professional</option>' +
                  '<option value="enterprise" ' + (company.tier === 'enterprise' ? 'selected' : '') + '>Enterprise</option>' +
                '</select></div>' +
                (canEdit ? '<button onclick="saveCompanySettings()" class="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-semibold">Save Changes</button>' : '') +
              '</div>' +
            '</div>';
          }
          
          function renderProjectsSettings() {
            const canEdit = hasRole('manager');
            const canDelete = hasRole('admin');
            const canReorder = canEdit && state.projects.length > 1;
            return '<div class="space-y-4">' +
              (canEdit ? '<div class="flex justify-end">' +
                '<button onclick="openEditModal(\\'project\\', null)" class="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-medium text-sm flex items-center gap-2">' + icon('plus', 'w-4 h-4') + ' New Project</button>' +
              '</div>' : '<p class="text-xs text-slate-400">View only - ask a manager or admin to make changes.</p>') +
              (canReorder ? '<p class="text-xs text-slate-400">Drag ' + icon('grip-vertical', 'w-3 h-3 inline -mt-0.5') + ' to reorder - this is the order used everywhere projects are listed (sidebar, dashboard, here).</p>' : '') +
              '<div class="grid gap-4" id="projectOrderList">' +
                (state.projects.length === 0 ? '<p class="text-slate-400 text-center py-8">No projects yet. Create your first project above.</p>' :
                state.projects.map(p => '<div class="card rounded-xl p-5 project-order-row" id="project-card-' + p.id + '" data-project-id="' + p.id + '">' +
                  '<div class="flex items-start gap-3">' +
                    (canReorder ? '<div class="project-drag-handle" onpointerdown="startProjectReorder(event, \\'' + p.id + '\\')" title="Drag to reorder">' + icon('grip-vertical', 'w-5 h-5') + '</div>' : '') +
                    '<div class="flex-1 min-w-0">' +
                      '<div class="flex items-start justify-between mb-3">' +
                        '<div><h4 class="font-semibold text-white">' + p.name + '</h4>' +
                        '<p class="text-sm text-slate-400">' + p.location + '</p></div>' +
                        '<span class="px-2 py-1 text-xs rounded ' + (p.status === 'active' ? 'bg-green-500/20 text-green-400' : p.status === 'completed' ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-500/20 text-slate-400') + '">' + p.status + '</span>' +
                      '</div>' +
                      '<div class="grid grid-cols-2 gap-2 text-xs text-slate-400 mb-3">' +
                        '<div><span class="block text-slate-400">Total Piles</span><span class="text-white font-medium">' + p.totalPiles + '</span></div>' +
                        '<div><span class="block text-slate-400">Daily Target</span><span class="text-white font-medium">' + (p.dailyTarget || 35) + '</span></div>' +
                      '</div>' +
                      (canEdit || canDelete ? '<div class="flex gap-2">' +
                        (canEdit ? '<button onclick="openEditModal(\\'project\\', ' + (p.id ? '\\'' + p.id + '\\'' : 'null') + ')" class="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-sm">Edit</button>' : '') +
                        (canDelete ? '<button onclick="resetProductionData(\\'' + p.id + '\\', \\'' + p.name.replace(/'/g, "\\\\'") + '\\')" title="Reset production/QC test data" class="py-2 px-3 bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 rounded-lg text-sm">' + icon('eraser', 'w-4 h-4') + '</button>' : '') +
                        (canDelete ? '<button onclick="deleteItem(\\'project\\', ' + (p.id ? '\\'' + p.id + '\\'' : 'null') + ')" class="py-2 px-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm">' + icon('trash-2', 'w-4 h-4') + '</button>' : '') +
                      '</div>' : '') +
                    '</div>' +
                  '</div>' +
                '</div>').join('')) +
              '</div>' +
            '</div>';
          }

          // Manual project ordering (Settings -> Projects): drag the grip
          // handle to reorder, the same interaction as iOS Weather's city
          // cards. Pointer Events (not HTML5 drag-and-drop, which mobile
          // Safari/Chrome don't support) so one code path handles mouse and
          // touch. The pointermove/pointerup listeners below go on the
          // document object, never on anything inside #app - render()
          // replaces that entire subtree on nearly any state change (see
          // the addEventListener note elsewhere in this file), so a
          // listener attached to a row would be dragging an orphaned node
          // the moment an unrelated state change re-rendered mid-drag. The
          // document object itself is never replaced, so it's safe for the
          // drag's lifetime.
          let projectDragState = null;

          function startProjectReorder(e, projectId) {
            e.preventDefault();
            const row = document.getElementById('project-card-' + projectId);
            const list = document.getElementById('projectOrderList');
            if (!row || !list) return;
            const gap = parseFloat(getComputedStyle(list).rowGap) || 16;
            projectDragState = {
              projectId: projectId,
              row: row,
              rows: Array.from(list.querySelectorAll('.project-order-row')),
              startY: e.clientY,
              rowHeight: row.offsetHeight + gap,
              order: state.projects.map(function(p) { return p.id; }),
            };
            row.classList.add('dragging');
            document.addEventListener('pointermove', onProjectReorderMove);
            document.addEventListener('pointerup', endProjectReorder);
            document.addEventListener('pointercancel', endProjectReorder);
          }

          function onProjectReorderMove(e) {
            const d = projectDragState;
            if (!d) return;
            d.row.style.transform = 'translateY(' + (e.clientY - d.startY) + 'px)';

            // The dragged row is the only element actually under the
            // pointer - everything else gets repositioned with a CSS
            // transform based on its slot in the in-memory order, never
            // moved in the real DOM, so the drag can't be interrupted by a
            // render().
            const draggedIndex = d.order.indexOf(d.projectId);
            const draggedRect = d.row.getBoundingClientRect();
            const draggedMid = draggedRect.top + draggedRect.height / 2;
            d.rows.forEach(function(sibling) {
              const siblingId = sibling.dataset.projectId;
              if (siblingId === d.projectId) return;
              const siblingIndex = d.order.indexOf(siblingId);
              const rect = sibling.getBoundingClientRect();
              const siblingMid = rect.top + rect.height / 2;
              const movingDown = siblingIndex > draggedIndex;
              const crossed = movingDown ? draggedMid > siblingMid : draggedMid < siblingMid;
              if (crossed) {
                d.order.splice(draggedIndex, 1);
                const newIndex = d.order.indexOf(siblingId);
                d.order.splice(movingDown ? newIndex + 1 : newIndex, 0, d.projectId);
              }
            });
            d.rows.forEach(function(el) {
              const id = el.dataset.projectId;
              if (id === d.projectId) return;
              const originalIndex = d.rows.indexOf(el);
              const newIndex = d.order.indexOf(id);
              el.style.transition = 'transform 0.15s ease';
              el.style.transform = 'translateY(' + ((newIndex - originalIndex) * d.rowHeight) + 'px)';
            });
          }

          async function endProjectReorder() {
            const d = projectDragState;
            if (!d) return;
            document.removeEventListener('pointermove', onProjectReorderMove);
            document.removeEventListener('pointerup', endProjectReorder);
            document.removeEventListener('pointercancel', endProjectReorder);
            projectDragState = null;

            const newOrder = d.order;
            state.projects = newOrder.map(function(id) { return state.projects.find(function(p) { return p.id === id; }); }).filter(Boolean);
            render();

            try {
              const response = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'reorderProjects', companyId: state.companyId, data: { orderedIds: newOrder } }),
              });
              if (!response.ok) console.error('Failed to save project order:', response.status);
            } catch (err) {
              console.error('Failed to save project order:', err);
            }
          }

          function renderCrewsSettings() {
            const canEdit = hasRole('manager');
            const canDelete = hasRole('admin');
            return '<div class="space-y-4">' +
              (canEdit ? '<div class="flex justify-end">' +
                '<button onclick="openEditModal(\\'crew\\', null)" class="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-medium text-sm flex items-center gap-2">' + icon('plus', 'w-4 h-4') + ' New Crew</button>' +
              '</div>' : '<p class="text-xs text-slate-400">View only - ask a manager or admin to make changes.</p>') +
              '<div class="grid gap-4">' +
                (state.crews.length === 0 ? '<p class="text-slate-400 text-center py-8">No crews yet. Create your first crew above.</p>' :
                state.crews.map(c => '<div class="card rounded-xl p-5">' +
                  '<div class="flex items-start justify-between mb-3">' +
                    '<div><h4 class="font-semibold text-white">' + c.name + '</h4>' +
                    '<p class="text-sm text-slate-400">Lead: ' + (c.lead || 'Not assigned') + '</p></div>' +
                    '<span class="px-2 py-1 text-xs rounded ' + (c.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-slate-500/20 text-slate-400') + '">' + c.status + '</span>' +
                  '</div>' +
                  '<p class="text-sm text-slate-400 mb-3">' + (c.workerCount || 8) + ' workers</p>' +
                  (canEdit || canDelete ? '<div class="flex gap-2">' +
                    (canEdit ? '<button onclick="openEditModal(\\'crew\\', ' + (c.id ? '\\'' + c.id + '\\'' : 'null') + ')" class="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-sm">Edit</button>' : '') +
                    (canDelete ? '<button onclick="deleteItem(\\'crew\\', ' + (c.id ? '\\'' + c.id + '\\'' : 'null') + ')" class="py-2 px-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm">' + icon('trash-2', 'w-4 h-4') + '</button>' : '') +
                  '</div>' : '') +
                '</div>').join('')) +
              '</div>' +
            '</div>';
          }
          
          function renderSubcontractorsSettings() {
            const canEdit = hasRole('manager');
            const canDelete = hasRole('admin');
            return '<div class="space-y-4">' +
              (canEdit ? '<div class="flex justify-end">' +
                '<button onclick="openEditModal(\\'subcontractor\\', null)" class="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-medium text-sm flex items-center gap-2">' + icon('plus', 'w-4 h-4') + ' New Subcontractor</button>' +
              '</div>' : '<p class="text-xs text-slate-400">View only - ask a manager or admin to make changes.</p>') +
              '<div class="grid gap-4">' +
                (state.subcontractors.length === 0 ? '<p class="text-slate-400 text-center py-8">No subcontractors yet. Add your first one above.</p>' :
                state.subcontractors.map(s => '<div class="card rounded-xl p-5">' +
                  '<div class="flex items-start justify-between mb-3">' +
                    '<div><h4 class="font-semibold text-white">' + s.name + '</h4>' +
                    '<p class="text-sm text-slate-400">' + (s.contactPerson || 'No contact on file') + '</p></div>' +
                  '</div>' +
                  '<div class="grid grid-cols-2 gap-2 text-xs text-slate-400 mb-3">' +
                    '<div><span class="block text-slate-400">Phone</span><span class="text-white font-medium">' + (s.phone || '—') + '</span></div>' +
                    '<div><span class="block text-slate-400">Email</span><span class="text-white font-medium">' + (s.email || '—') + '</span></div>' +
                  '</div>' +
                  (canEdit || canDelete ? '<div class="flex gap-2">' +
                    (canEdit ? '<button onclick="openEditModal(\\'subcontractor\\', ' + (s.id ? '\\'' + s.id + '\\'' : 'null') + ')" class="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-sm">Edit</button>' : '') +
                    (canDelete ? '<button onclick="deleteItem(\\'subcontractor\\', ' + (s.id ? '\\'' + s.id + '\\'' : 'null') + ')" class="py-2 px-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm">' + icon('trash-2', 'w-4 h-4') + '</button>' : '') +
                  '</div>' : '') +
                '</div>').join('')) +
              '</div>' +
            '</div>';
          }
          
          function renderRackingSettings() {
            const canEdit = hasRole('manager');
            const canDelete = hasRole('admin');
            return '<div class="space-y-4">' +
              (canEdit ? '<div class="flex justify-end">' +
                '<button onclick="openEditModal(\\'rackingProfile\\', null)" class="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-medium text-sm flex items-center gap-2">' + icon('plus', 'w-4 h-4') + ' New Profile</button>' +
              '</div>' : '<p class="text-xs text-slate-400">View only - ask a manager or admin to make changes.</p>') +
              '<div class="grid gap-4">' +
                (state.rackingProfiles.length === 0 ? '<p class="text-slate-400 text-center py-8">No racking profiles yet.</p>' :
                state.rackingProfiles.map(r => '<div class="card rounded-xl p-5">' +
                  '<div class="flex items-start justify-between mb-3">' +
                    '<div><h4 class="font-semibold text-white">' + r.name + '</h4>' +
                    '<p class="text-sm text-slate-400">' + (r.manufacturer || r.name) + '</p></div>' +
                    '<span class="px-2 py-1 text-xs rounded ' + (r.isActive ? 'bg-green-500/20 text-green-400' : 'bg-slate-500/20 text-slate-400') + '">' + (r.isActive ? 'Active' : 'Inactive') + '</span>' +
                  '</div>' +
                  (Array.isArray(r.pileTypeSpecs) && r.pileTypeSpecs.length > 0 ?
                    '<div class="flex flex-wrap gap-1.5 mb-3">' + r.pileTypeSpecs.map(function(t) { return '<span class="px-2 py-1 text-xs rounded bg-slate-700/50 text-slate-300">' + (t.label || t.profile || 'Type') + '</span>'; }).join('') + '</div>' :
                    '<p class="text-xs text-amber-400/80 mb-3">No pile types configured yet - edit to add tolerances.</p>') +
                  (canEdit || canDelete ? '<div class="flex gap-2">' +
                    (canEdit ? '<button onclick="openEditModal(\\'rackingProfile\\', ' + (r.id ? '\\'' + r.id + '\\'' : 'null') + ')" class="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-sm">Edit</button>' : '') +
                    (canDelete ? '<button onclick="deleteItem(\\'rackingProfile\\', ' + (r.id ? '\\'' + r.id + '\\'' : 'null') + ')" class="py-2 px-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm">' + icon('trash-2', 'w-4 h-4') + '</button>' : '') +
                  '</div>' : '') +
                '</div>').join('')) +
              '</div>' +
            '</div>';
          }
          
          function renderUsersSettings() {
            const canManage = hasRole('admin');
            return '<div class="space-y-4">' +
              (canManage ? '<div class="flex justify-end">' +
                '<button onclick="openEditModal(\\'user\\', null)" class="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-medium text-sm flex items-center gap-2">' + icon('plus', 'w-4 h-4') + ' Invite User</button>' +
              '</div>' : '<p class="text-xs text-slate-400">View only - ask an admin to manage users.</p>') +
              '<div class="grid gap-4">' +
                (state.users.length === 0 ? '<p class="text-slate-400 text-center py-8">No users yet.</p>' :
                state.users.map(u => '<div class="card rounded-xl p-5">' +
                  '<div class="flex items-start justify-between mb-3">' +
                    '<div><h4 class="font-semibold text-white">' + u.name + '</h4>' +
                    '<p class="text-sm text-slate-400">' + u.email + '</p></div>' +
                    '<span class="px-2 py-1 text-xs rounded bg-blue-500/20 text-blue-400 capitalize">' + u.role + '</span>' +
                  '</div>' +
                  (canManage ? '<div class="flex gap-2">' +
                    '<button onclick="openEditModal(\\'user\\', ' + (u.id ? '\\'' + u.id + '\\'' : 'null') + ')" class="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-sm">Edit</button>' +
                    '<button onclick="deleteItem(\\'user\\', ' + (u.id ? '\\'' + u.id + '\\'' : 'null') + ')" class="py-2 px-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm">' + icon('trash-2', 'w-4 h-4') + '</button>' +
                  '</div>' : '') +
                '</div>').join('')) +
              '</div>' +
            '</div>';
          }
          
          function renderEditModal() {
            const item = state.editingItem;
            if (!item) return '';
            
            let formContent = '';
            let title = '';
            
            if (item.type === 'project') {
              title = item.id ? 'Edit Project' : 'New Project';
              const p = item.id ? state.projects.find(x => x.id === item.id) || {} : {};
              formContent = 
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Project Name</label>' +
                '<input type="text" id="modalName" value="' + (p.name || '') + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Location</label>' +
                '<input type="text" id="modalLocation" value="' + (p.location || '') + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Client</label>' +
                '<input type="text" id="modalClient" value="' + (p.client || '') + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Project Manager</label>' +
                '<input type="text" id="modalPM" value="' + (p.projectManager || '') + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '<div class="grid grid-cols-2 gap-3">' +
                  '<div><label class="text-xs text-slate-400 mb-2 block">Total Piles</label>' +
                  '<input type="number" id="modalTotalPiles" value="' + (p.totalPiles || 0) + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                  '<div><label class="text-xs text-slate-400 mb-2 block">Daily Target</label>' +
                  '<input type="number" id="modalTarget" value="' + (p.dailyTarget || 35) + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '</div>' +
                // Rows/Piles-per-row used to live here too, and saving this
                // form at all - even just the name or daily target - would
                // silently recompute totalPiles from whatever was in those
                // two boxes. That's how Hogan's dashboard ended up showing
                // 5120/721: a save here with stale Rows/Piles-per-row values
                // overwrote the real 1484-pile count derived from the actual
                // imported layout. Total Piles is now a single, plainly
                // editable number here, same tier as Planned Tables/Modules
                // below - it always means exactly what you type. The grid
                // shape (Rows x Piles/Row, for a project with no real
                // per-pile layout yet) and the real per-pile layout both
                // moved to the Pile Layout tab in Settings instead, reached
                // from the Pile Map's "Edit Layout" button - the one place
                // that should be deciding the project's pile count/shape,
                // not a side effect of editing the project's name.
                '<div class="grid grid-cols-2 gap-3">' +
                  '<div><label class="text-xs text-slate-400 mb-2 block">Planned Tables</label>' +
                  '<input type="number" id="modalTotalTables" value="' + (p.totalTables || 0) + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                  '<div><label class="text-xs text-slate-400 mb-2 block">Planned Modules</label>' +
                  '<input type="number" id="modalTotalModules" value="' + (p.totalModules || 0) + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '</div>' +
                // Deliberately separate from Planned Modules above - that's
                // the design count progress bars/velocity rates are keyed
                // to everywhere else in the app. Procurement is almost
                // always higher (breakage margin + spares to keep on hand),
                // and conflating the two made the Module Map reconciliation
                // compare installed counts against the wrong number. Left
                // blank, reconciliation just falls back to Planned Modules,
                // same as before this field existed.
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Modules Procured <span class="normal-case text-slate-500">(optional - for Module Map reconciliation only)</span></label>' +
                '<input type="number" id="modalModulesProcured" value="' + (p.modulesProcured ?? '') + '" placeholder="Defaults to Planned Modules (' + (p.totalModules || 0) + ') if left blank" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white">' +
                '<p class="text-xs text-slate-400 mt-1">Total modules actually ordered, including breakage margin and spares - usually higher than Planned Modules. Used only for the Procured/Installed/Spares/Broken reconciliation on the Module Map; progress bars and velocity rates always use Planned Modules.</p></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Racking Profile</label>' +
                '<select id="modalRackingProfileId" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white">' +
                  '<option value="">None</option>' +
                  state.rackingProfiles.map(function(r) { return '<option value="' + r.id + '" ' + (p.rackingProfileId === r.id ? 'selected' : '') + '>' + r.name + '</option>'; }).join('') +
                '</select></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Coordinates (for this project\\'s weather forecast)</label>' +
                '<div class="grid grid-cols-2 gap-3">' +
                  '<div><input type="number" step="any" id="modalLatitude" value="' + (p.latitude ?? '') + '" placeholder="Latitude" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                  '<div><input type="number" step="any" id="modalLongitude" value="' + (p.longitude ?? '') + '" placeholder="Longitude" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '</div><p class="text-xs text-slate-400 mt-1">Leave blank to use the default Phoenix, AZ forecast.</p></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Status</label>' +
                '<select id="modalStatus" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white">' +
                  '<option value="active" ' + (p.status === 'active' ? 'selected' : '') + '>Active</option>' +
                  '<option value="completed" ' + (p.status === 'completed' ? 'selected' : '') + '>Completed</option>' +
                  '<option value="on_hold" ' + (p.status === 'on_hold' ? 'selected' : '') + '>On Hold</option>' +
                '</select></div>';
            } else if (item.type === 'crew') {
              title = item.id ? 'Edit Crew' : 'New Crew';
              const c = item.id ? state.crews.find(x => x.id === item.id) || {} : {};
              formContent = 
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Crew Name</label>' +
                '<input type="text" id="modalName" value="' + (c.name || '') + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Crew Lead</label>' +
                '<input type="text" id="modalLead" value="' + (c.lead || '') + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '<div class="grid grid-cols-2 gap-3">' +
                  '<div><label class="text-xs text-slate-400 mb-2 block">Worker Count</label>' +
                  '<input type="number" id="modalWorkers" value="' + (c.workerCount || 8) + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                  '<div><label class="text-xs text-slate-400 mb-2 block">Status</label>' +
                  '<select id="modalStatus" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white">' +
                    '<option value="active" ' + (c.status === 'active' ? 'selected' : '') + '>Active</option>' +
                    '<option value="standby" ' + (c.status === 'standby' ? 'selected' : '') + '>Standby</option>' +
                  '</select></div>' +
                '</div>';
            } else if (item.type === 'rackingProfile') {
              title = item.id ? 'Edit Racking Profile' : 'New Racking Profile';
              const types = state.editingRackingTypes || [];
              // Rendered from the draft (populated in openEditModal, kept
              // live via oninput below), not from state.rackingProfiles -
              // same reason the pile-type rows just below read from
              // state.editingRackingTypes instead of the DOM: this modal
              // re-renders on things like "+ Add Pile Type", and these
              // two fields need to survive that for a brand-new profile
              // that has no saved row to re-populate them from.
              const draft = state.editingProfileDraft || { name: '', manufacturer: '' };
              formContent =
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Profile Name</label>' +
                '<input type="text" id="modalName" value="' + (draft.name || '') + '" oninput="state.editingProfileDraft.name=this.value" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Manufacturer</label>' +
                '<input type="text" id="modalManufacturer" value="' + (draft.manufacturer || '') + '" oninput="state.editingProfileDraft.manufacturer=this.value" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '<div class="flex items-center justify-between pt-2 border-t border-slate-700/50">' +
                  '<label class="text-xs text-slate-400 uppercase block">Pile Types &amp; Tolerances</label>' +
                  '<button type="button" onclick="addRackingType()" class="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-medium text-xs flex items-center gap-1">' + icon('plus', 'w-3.5 h-3.5') + ' Add Pile Type</button>' +
                '</div>' +
                (types.length === 0 ? '<p class="text-sm text-slate-400 text-center py-6">No pile types yet. Add one for each distinct pile spec this vendor gives you (e.g. by steel profile and embedment depth).</p>' :
                types.map(function(t, i) {
                  const tol = t.tolerances || {};
                  return '<div class="card rounded-xl p-4 space-y-3 bg-slate-800/40">' +
                    '<div class="flex items-center justify-between"><span class="text-xs text-slate-400 uppercase">Pile Type ' + (i + 1) + '</span>' +
                    '<button type="button" onclick="removeRackingType(' + i + ')" class="text-red-400 hover:text-red-300 text-xs flex items-center gap-1">' + icon('trash-2', 'w-3.5 h-3.5') + ' Remove</button></div>' +
                    '<div class="grid grid-cols-2 gap-3">' +
                      '<div><label class="text-xs text-slate-400 mb-1 block">Label</label><input type="text" value="' + (t.label || '') + '" oninput="state.editingRackingTypes[' + i + '].label=this.value" placeholder="W6x9 - 17.92ft" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                      '<div><label class="text-xs text-slate-400 mb-1 block">Color (vendor plan)</label><input type="text" value="' + (t.color || '') + '" oninput="state.editingRackingTypes[' + i + '].color=this.value" placeholder="Teal" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                    '</div>' +
                    '<div class="grid grid-cols-3 gap-3">' +
                      '<div><label class="text-xs text-slate-400 mb-1 block">Profile</label><input type="text" value="' + (t.profile || '') + '" oninput="state.editingRackingTypes[' + i + '].profile=this.value" placeholder="W6x9" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                      '<div><label class="text-xs text-slate-400 mb-1 block">Length (ft)</label><input type="number" step="0.01" value="' + (t.lengthFt ?? '') + '" oninput="state.editingRackingTypes[' + i + '].lengthFt=this.value?parseFloat(this.value):null" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                      '<div><label class="text-xs text-slate-400 mb-1 block">Target Embed (ft)</label><input type="number" step="0.01" value="' + (t.embedmentTargetFt ?? '') + '" oninput="state.editingRackingTypes[' + i + '].embedmentTargetFt=this.value?parseFloat(this.value):null" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"></div>' +
                    '</div>' +
                    '<div class="border-t border-slate-700/50 pt-3"><p class="text-xs text-slate-400 uppercase mb-2">QC Tolerances</p><div class="grid grid-cols-2 gap-3">' +
                      rackingTolInput(i, 'embedmentMinIn', 'Embedment Min (in)', tol.embedmentMinIn) +
                      rackingTolInput(i, 'embedmentMaxIn', 'Embedment Max (in)', tol.embedmentMaxIn) +
                      rackingTolInput(i, 'heightMinIn', 'Reveal Height Min (in)', tol.heightMinIn) +
                      rackingTolInput(i, 'heightMaxIn', 'Reveal Height Max (in)', tol.heightMaxIn) +
                      rackingTolInput(i, 'plumbMaxDeg', 'Max Plumb (\\u00b0)', tol.plumbMaxDeg) +
                      rackingTolInput(i, 'twistMaxDeg', 'Max Twist (\\u00b0)', tol.twistMaxDeg) +
                      rackingTolInput(i, 'spacingTolIn', 'Spacing Tolerance (\\u00b1 in)', tol.spacingTolIn) +
                      rackingTolInput(i, 'alignmentTolIn', 'Alignment Tolerance (\\u00b1 in)', tol.alignmentTolIn) +
                    '</div></div>' +
                  '</div>';
                }).join(''));
            } else if (item.type === 'user') {
              title = item.id ? 'Edit User' : 'Invite User';
              const u = item.id ? state.users.find(x => x.id === item.id) || {} : {};
              formContent = 
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Full Name</label>' +
                '<input type="text" id="modalName" value="' + (u.name || '') + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Email</label>' +
                '<input type="email" id="modalEmail" value="' + (u.email || '') + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Role</label>' +
                '<select id="modalRole" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white">' +
                  '<option value="inspector" ' + (u.role === 'inspector' ? 'selected' : '') + '>Inspector</option>' +
                  '<option value="manager" ' + (u.role === 'manager' ? 'selected' : '') + '>Manager</option>' +
                  '<option value="admin" ' + (u.role === 'admin' ? 'selected' : '') + '>Admin</option>' +
                '</select></div>' +
                (!item.id ? '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Password</label>' +
                '<input type="password" id="modalPassword" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white" placeholder="Enter password"></div>' : '');
            } else if (item.type === 'subcontractor') {
              title = item.id ? 'Edit Subcontractor' : 'New Subcontractor';
              const s = item.id ? state.subcontractors.find(x => x.id === item.id) || {} : {};
              formContent = 
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Company Name</label>' +
                '<input type="text" id="modalName" value="' + (s.name || '') + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Contact Person</label>' +
                '<input type="text" id="modalContactPerson" value="' + (s.contactPerson || '') + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Phone</label>' +
                '<input type="tel" id="modalPhone" value="' + (s.phone || '') + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>' +
                '<div><label class="text-xs text-slate-400 uppercase mb-2 block">Email</label>' +
                '<input type="email" id="modalSubEmail" value="' + (s.email || '') + '" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white"></div>';
            }
            
            // The backdrop itself is the scroll container (not the card),
            // with a min-h-full centering wrapper inside it - a taller form
            // (the Project modal especially, which can run to a dozen
            // fields) simply grows past one screen and the whole overlay
            // scrolls to reveal it, instead of relying on a fixed max-height
            // + inner overflow that can end up shorter than it looks once a
            // mobile on-screen keyboard eats into the visible viewport,
            // leaving the bottom fields (and the Save button) unreachable.
            return '<div class="fixed inset-0 z-50 overflow-y-auto modal-backdrop">' +
              '<div class="min-h-full flex items-center justify-center p-4" onclick="if(event.target === this) closeEditModal()">' +
                '<div class="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md my-8">' +
                  '<div class="flex items-center justify-between mb-6">' +
                    '<h3 class="font-display font-semibold text-white text-lg">' + title + '</h3>' +
                    '<button onclick="closeEditModal()" class="p-2 hover:bg-slate-800 rounded-lg text-slate-400">' + icon('x', 'w-5 h-5') + '</button>' +
                  '</div>' +
                  '<div class="space-y-4">' + formContent + '</div>' +
                  '<div class="flex gap-3 mt-6">' +
                    '<button onclick="closeEditModal()" class="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg font-medium">Cancel</button>' +
                    '<button onclick="saveEditModal()" class="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-semibold">Save</button>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>';
          }
          
          function openEditModal(type, id) {
            state.editingItem = { type, id };
            if (type === 'rackingProfile') {
              // Deep-clone into a draft array so edits (including add/
              // remove) don't touch state.rackingProfiles until Save is
              // actually pressed - Cancel should leave the real data alone.
              const r = id ? state.rackingProfiles.find(function(x) { return x.id === id; }) : null;
              state.editingRackingTypes = (r && Array.isArray(r.pileTypeSpecs) && r.pileTypeSpecs.length > 0)
                ? JSON.parse(JSON.stringify(r.pileTypeSpecs))
                : [];
              state.editingProfileDraft = { name: (r && r.name) || '', manufacturer: (r && r.manufacturer) || '' };
            }
            render();
          }
          function closeEditModal() { state.editingItem = null; state.editingRackingTypes = []; state.editingProfileDraft = { name: '', manufacturer: '' }; render(); }
          function addRackingType() {
            state.editingRackingTypes = state.editingRackingTypes || [];
            state.editingRackingTypes.push({
              id: 'pt_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
              label: '', profile: '', lengthFt: null, embedmentTargetFt: null, color: '',
              tolerances: { embedmentMinIn: null, embedmentMaxIn: null, heightMinIn: null, heightMaxIn: null, plumbMaxDeg: null, twistMaxDeg: null, spacingTolIn: null, alignmentTolIn: null }
            });
            render();
          }
          function removeRackingType(idx) {
            if (!confirm('Remove this pile type? Its tolerances will be lost when you save.')) return;
            state.editingRackingTypes.splice(idx, 1);
            render();
          }
          function rackingTolInput(i, key, label, val) {
            return '<div><label class="text-xs text-slate-400 mb-1 block">' + label + '</label><input type="number" step="0.1" value="' + (val ?? '') + '" oninput="state.editingRackingTypes[' + i + '].tolerances.' + key + '=this.value?parseFloat(this.value):null" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"></div>';
          }
          
          async function saveEditModal() {
            const item = state.editingItem;
            if (!item) return;
            
            let data = {};
            
            if (item.type === 'project') {
              data = {
                name: document.getElementById('modalName')?.value || '',
                location: document.getElementById('modalLocation')?.value || '',
                client: document.getElementById('modalClient')?.value || '',
                projectManager: document.getElementById('modalPM')?.value || '',
                totalPiles: parseInt(document.getElementById('modalTotalPiles')?.value) || 0,
                dailyTarget: parseInt(document.getElementById('modalTarget')?.value) || 35,
                totalTables: parseInt(document.getElementById('modalTotalTables')?.value) || 0,
                totalModules: parseInt(document.getElementById('modalTotalModules')?.value) || 0,
                status: document.getElementById('modalStatus')?.value || 'active',
              };
              const latVal = document.getElementById('modalLatitude')?.value;
              const lngVal = document.getElementById('modalLongitude')?.value;
              data.latitude = latVal ? parseFloat(latVal) : null;
              data.longitude = lngVal ? parseFloat(lngVal) : null;
              data.rackingProfileId = document.getElementById('modalRackingProfileId')?.value || null;
              // Blank means "no override" - null, not 0, so the server
              // falls back to Planned Modules (totalModules) rather than
              // reconciling against a procured count of zero.
              const procuredVal = document.getElementById('modalModulesProcured')?.value;
              data.modulesProcured = (procuredVal === '' || procuredVal == null) ? null : parseInt(procuredVal) || 0;
              // totalRows/pilesPerRow are deliberately NOT sent from this
              // form - see the comment above the modal's Total Piles field.
              // They're only ever set via applyStandardGridLayout() in the
              // Pile Layout settings tab, which sends them explicitly.
            } else if (item.type === 'crew') {
              data = {
                name: document.getElementById('modalName')?.value || '',
                lead: document.getElementById('modalLead')?.value || '',
                workerCount: parseInt(document.getElementById('modalWorkers')?.value) || 8,
                status: document.getElementById('modalStatus')?.value || 'active',
              };
            } else if (item.type === 'rackingProfile') {
              // Pile type rows (label, profile, tolerances) are kept live in
              // state.editingRackingTypes via each input's oninput handler -
              // read that directly rather than the DOM, same reason
              // recordInspection() reads state instead of getElementById for
              // fields that can survive a re-render mid-edit.
              if (!state.editingRackingTypes || state.editingRackingTypes.length === 0) {
                alert('Add at least one pile type before saving.');
                return;
              }
              const missingLabel = state.editingRackingTypes.some(function(t) { return !t.label; });
              if (missingLabel) {
                alert('Every pile type needs a label.');
                return;
              }
              // Read from the draft, not the DOM - same reason the pile
              // types above read from state.editingRackingTypes: a
              // getElementById read here raced the "+ Add Pile Type"
              // re-render wiping these two fields back to blank (see the
              // comment on state.editingProfileDraft), so whatever the
              // draft holds is the only value that's actually reliable.
              const profileDraft = state.editingProfileDraft || {};
              if (!profileDraft.name) {
                alert('Give this profile a name before saving.');
                return;
              }
              data = {
                name: profileDraft.name || '',
                manufacturer: profileDraft.manufacturer || '',
                pileTypeSpecs: state.editingRackingTypes,
                isActive: true,
              };
            } else if (item.type === 'user') {
              data = {
                name: document.getElementById('modalName')?.value || '',
                email: document.getElementById('modalEmail')?.value || '',
                role: document.getElementById('modalRole')?.value || 'inspector',
              };
              const pw = document.getElementById('modalPassword')?.value;
              if (pw) data.password = pw;
            } else if (item.type === 'subcontractor') {
              data = {
                name: document.getElementById('modalName')?.value || '',
                contactPerson: document.getElementById('modalContactPerson')?.value || '',
                phone: document.getElementById('modalPhone')?.value || '',
                email: document.getElementById('modalSubEmail')?.value || '',
              };
            }
            
            if (item.id) data.id = item.id;
            
            try {
              const response = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: item.type, data, companyId: state.companyId })
              });
              
              if (response.ok) {
                await loadSettings();
                // Editing your OWN account (name/email/role) here updates
                // the database, but the login session is a signed cookie
                // that keeps whatever it was issued with until this fires
                // - without it, the sidebar and every "logged by" field
                // would keep showing the old name until a full sign-out.
                if (item.type === 'user' && item.id && state.currentUser && item.id === state.currentUser.id) {
                  await refreshSessionUser();
                }
                closeEditModal();
              } else {
                const err = await response.json().catch(function() { return {}; });
                alert(err.error || 'Failed to save. Please try again.');
              }
            } catch (e) {
              console.error('Save error:', e);
              alert('Failed to save. Please try again.');
            }
          }

          // Forces NextAuth to re-issue this session's cookie from the
          // database, instead of the name/role/etc it was issued with at
          // login. This app has no React SessionProvider (it's plain JS,
          // not a client component tree), so this calls the same two
          // endpoints NextAuth's own useSession().update() calls under the
          // hood: a CSRF token, then a POST to /api/auth/session, which
          // fires the jwt callback's trigger==='update' branch in
          // src/lib/auth.ts - that branch re-reads the database itself
          // rather than trusting anything sent here, so this can only ever
          // pull in what's actually stored, never grant anything extra.
          async function refreshSessionUser() {
            try {
              const csrfRes = await fetch('/api/auth/csrf');
              const csrfData = await csrfRes.json();
              const res = await fetch('/api/auth/session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ csrfToken: csrfData.csrfToken, data: {} }),
              });
              const fresh = await res.json();
              if (fresh && fresh.user) {
                state.currentUser = Object.assign({}, state.currentUser, {
                  id: fresh.user.id,
                  name: fresh.user.name,
                  role: fresh.user.role,
                });
                render();
              }
            } catch (e) {
              console.error('Session refresh error:', e);
            }
          }

          async function deleteItem(type, id) {
            if (!confirm('Are you sure you want to delete this item?')) return;
            
            try {
              const response = await fetch('/api/settings', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type, id })
              });
              
              if (response.ok) {
                await loadSettings();
              } else {
                const err = await response.json().catch(function() { return {}; });
                alert(err.error || 'Failed to delete. Please try again.');
              }
            } catch (e) {
              console.error('Delete error:', e);
              alert('Failed to delete. Please try again.');
            }
          }
          
          // Admin-only: wipe test/demo Production Entry data (and,
          // optionally, test Inspection/Refusal data) for one project before
          // real field data starts. Requires typing the project name so a
          // stray click can't take out real history by accident - this
          // deletes rows outright, not something Edit/Undo can fix.
          async function resetProductionData(id, name) {
            const typed = prompt('This wipes ALL production entries (piles/tables/modules installed) for "' + name + '" and cannot be undone.\\n\\nType the project name to confirm:');
            if (typed === null) return;
            if (typed !== name) { alert('Name did not match "' + name + '" - nothing was deleted.'); return; }
            const includeQc = confirm('Also clear QC test data (inspections & refusals) for this project?\\n\\nOK = clear those too. Cancel = leave inspections/refusals untouched.');
            try {
              const res = await fetch('/api/admin/reset-production-data', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectId: id, includeQc: includeQc }),
              });
              if (res.ok) {
                const data = await res.json();
                let msg = 'Reset complete for ' + data.project + ': ' + data.productionEntriesDeleted + ' production ' + (data.productionEntriesDeleted === 1 ? 'entry' : 'entries') + ' deleted.';
                if (includeQc) msg += ' Also cleared ' + data.inspectionsDeleted + ' inspection(s) and ' + data.refusalsDeleted + ' refusal(s).';
                alert(msg);
                await loadSettings();
                render();
              } else {
                const err = await res.json().catch(function() { return {}; });
                alert(err.error || 'Failed to reset production data.');
              }
            } catch (e) { console.error('Reset production data error:', e); alert('Failed to reset production data.'); }
          }

          async function saveCompanySettings() {
            const name = document.getElementById('companyName')?.value;
            const tier = document.getElementById('companyTier')?.value;
            
            try {
              const response = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'company', data: { name, tier }, companyId: state.companyId })
              });
              
              if (response.ok) {
                await loadSettings();
                alert('Company settings saved!');
              } else {
                const err = await response.json().catch(function() { return {}; });
                alert(err.error || 'Failed to save company settings.');
              }
            } catch (e) {
              console.error('Save error:', e);
              alert('Failed to save company settings.');
            }
          }
          
          async function loadSettings() {
            try {
              const response = await fetch('/api/settings' + (state.companyId ? '?companyId=' + state.companyId : ''));
              const data = await response.json();

              if (data.companyId && !state.companyId) {
                state.companyId = data.companyId;
                await loadSettings();
                return;
              }

              // A genuinely successful round trip always includes a real
              // company (see the comment on state.loadFailed above) - only
              // clear the failed flag once we actually have one, not just
              // because the request didn't throw.
              if (data.company) { state.company = data.company; state.loadFailed = false; }
              if (data.projects) state.projects = data.projects;
              if (data.crews) state.crews = data.crews;
              if (data.subcontractors) state.subcontractors = data.subcontractors;
              if (data.rackingProfiles) state.rackingProfiles = data.rackingProfiles;
              if (data.users) state.users = data.users;

              if (!state.currentProject && state.projects && state.projects.length > 0) {
                state.currentProject = state.projects.find(p => p.status === 'active') || state.projects[0];
              } else if (state.currentProject && state.projects) {
                // loadSettings() always replaces state.projects wholesale, but
                // until now state.currentProject kept pointing at the OLD
                // object from before this reload - so editing a project's own
                // settings (location, GPS coordinates, daily target, etc.)
                // never showed up anywhere that reads state.currentProject
                // directly, weather chief among them: fetchWeatherData() reads
                // state.currentProject.latitude/longitude, so a project saved
                // with new coordinates kept silently falling back to the
                // default Phoenix, AZ forecast until a full page reload.
                // Project cards looked fine regardless, since those render
                // from state.projects, which was already correct.
                const refreshed = state.projects.find(p => p.id === state.currentProject.id);
                if (refreshed) state.currentProject = refreshed;
              }

              render();
            } catch (e) {
              console.error('Load settings error:', e);
              // Only the very first load (before any company has ever
              // loaded) should flip into the full-screen retry state - a
              // transient failure on a later background refresh shouldn't
              // yank a working session back to an error screen out from
              // under someone mid-task. initializeApp() is what actually
              // acts on this flag.
              if (!state.company) state.loadFailed = true;
            }
          }

          // IN-APP NOTIFICATIONS - a bell + dropdown, fed by createNotification
          // on the server (failed inspections, new refusals, failed pull
          // tests, a day that comes in well short of target). Polled on an
          // interval rather than pushed - no websockets in this app.
          function renderNotifBell() {
            const badge = state.unreadCount > 0 ? '<span class="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-red-500 rounded-full text-[10px] leading-4 text-white flex items-center justify-center font-bold">' + (state.unreadCount > 9 ? '9+' : state.unreadCount) + '</span>' : '';
            return '<button onclick="toggleNotifPanel(event)" class="relative p-2 text-slate-400 hover:text-white transition-colors">' + icon('bell', 'w-5 h-5') + badge + '</button>';
          }
          function renderNotifPanel() {
            const typeIcon = { inspection_fail: 'x-circle', refusal: 'alert-triangle', behind_schedule: 'trending-down' };
            const items = state.notifications.length > 0 ? state.notifications.map(n => '<div onclick="markNotificationRead(\\'' + n.id + '\\')" class="px-4 py-3 border-b border-slate-700/50 cursor-pointer hover:bg-slate-800/70 transition-colors ' + (n.read ? 'opacity-50' : 'bg-slate-800/40') + '"><div class="flex items-start gap-3"><div class="mt-0.5 text-amber-400">' + icon(typeIcon[n.type] || 'bell', 'w-4 h-4') + '</div><div class="flex-1 min-w-0"><p class="text-sm text-slate-200 leading-snug">' + n.message + '</p><p class="text-xs text-slate-400 mt-0.5">' + timeAgo(new Date(n.createdAt).getTime()) + '</p></div>' + (!n.read ? '<div class="w-2 h-2 rounded-full bg-amber-400 mt-1.5 flex-shrink-0"></div>' : '') + '</div></div>').join('') : '<div class="px-4 py-8 text-center text-sm text-slate-400">No notifications yet</div>';
            return '<div class="fixed top-16 right-4 lg:top-6 lg:left-64 lg:right-auto z-[60] w-80 max-w-[calc(100vw-2rem)] bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden animate-fade-in"><div class="px-4 py-3 border-b border-slate-700/50 flex items-center justify-between"><h3 class="font-display font-semibold text-white text-sm">Notifications</h3>' + (state.unreadCount > 0 ? '<button onclick="markAllNotificationsRead()" class="text-xs text-amber-400 hover:text-amber-300">Mark all read</button>' : '') + '</div><div class="max-h-96 overflow-y-auto">' + items + '</div></div>';
          }
          function toggleNotifPanel(e) {
            if (e && e.stopPropagation) e.stopPropagation();
            state.notifPanelOpen = !state.notifPanelOpen;
            if (state.notifPanelOpen) loadNotifications();
            updateNotifUI();
          }
          async function loadNotifications() {
            if (!state.companyId) return;
            try {
              const res = await fetch('/api/notifications?companyId=' + state.companyId);
              const data = await res.json();
              if (Array.isArray(data.notifications)) {
                state.notifications = data.notifications;
                state.unreadCount = data.unreadCount || 0;
                updateNotifUI();
              }
            } catch (e) { console.error('Load notifications error:', e); }
          }
          async function markNotificationRead(id) {
            const n = state.notifications.find(x => x.id === id);
            if (!n || n.read) return;
            n.read = true;
            state.unreadCount = Math.max(0, state.unreadCount - 1);
            updateNotifUI();
            try {
              await fetch('/api/notifications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'markRead', id }) });
            } catch (e) { console.error('Mark notification read error:', e); }
          }
          async function markAllNotificationsRead() {
            state.notifications.forEach(n => { n.read = true; });
            state.unreadCount = 0;
            updateNotifUI();
            try {
              await fetch('/api/notifications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'markAllRead', companyId: state.companyId }) });
            } catch (e) { console.error('Mark all notifications read error:', e); }
          }

          // Mobile header's center brand slot. Normally just the logo
          // wordmark, but on a project-scoped view it swaps to the current
          // project's name instead - the sidebar (where the project
          // dropdown lives) closes itself after picking a nav item on
          // mobile (navigateTo sets sidebarOpen=false), so previously
          // nothing on screen said which project you were looking at once
          // you'd navigated away from the sidebar. Tapping it reopens the
          // sidebar, same as the hamburger button, so it doubles as a
          // shortcut back to the project switcher. Kept deliberately small
          // (same header height, truncates on long names) since mobile
          // screen space is tight.
          function mobileHeaderBrand() {
            // Mirrors the projectIndependentViews array near
            // initializeApp/saveNavState - those are the views with no
            // single "current" project to show (company-wide or settings).
            const projectIndependentViews = ['company', 'settings'];
            if (!state.currentProject || projectIndependentViews.indexOf(state.currentView) !== -1) {
              return '<div class="flex items-center gap-2"><img src="/logo-mark.png" alt="SolTrend Pro" class="w-8 h-8 rounded-lg"><span class="font-display font-bold text-white">SolTrend</span></div>';
            }
            return '<button onclick="toggleSidebar()" class="flex items-center gap-1.5 min-w-0 max-w-[58vw]" title="' + state.currentProject.name.replace(/"/g, '&quot;') + ' - tap to switch project">' +
              '<img src="/logo-mark.png" alt="SolTrend Pro" class="w-7 h-7 rounded-lg flex-shrink-0">' +
              '<span class="font-display font-semibold text-white text-sm truncate">' + state.currentProject.name + '</span>' +
              icon('chevron-down', 'w-3.5 h-3.5 text-slate-400 flex-shrink-0') +
            '</button>';
          }

          // MAIN RENDER
          // Incremented/decremented around a batch of parallel loads whose
          // individual render() calls would otherwise land in a visible
          // burst (see loadProjectData) - while > 0, render() is a no-op.
          // A counter, not a boolean, so overlapping batches can't have one
          // finishing early clear suppression the other still needs.
          let renderSuppressCount = 0;
          function render() {
            if (renderSuppressCount > 0) return;
            if (state.loadFailed) {
              document.getElementById('app').innerHTML = renderLoadError();
              if (window.lucide) lucide.createIcons();
              return;
            }
            const views = { company: renderCompanyDashboard, dashboard: renderProjectDashboard, production: renderProduction, inspection: renderInspection, refusal: renderRefusal, refusalList: renderRefusalList, delays: renderDelays, dailylog: renderDailyLog, punchlist: renderPunchList, heatmap: renderHeatMap, moduleScan: renderModuleScan, moduleMap: renderModuleMap, gallery: renderGallery, analytics: renderAnalytics, reports: renderReports, settings: renderSettings, safety: renderSafety, schedule: renderSchedule, documents: renderDocuments, materials: renderMaterials, rfiSubmittals: renderRfiSubmittals };
            const content = renderOfflineBanner() + (views[state.currentView] ? views[state.currentView]() : '<p>View not found</p>');
            document.getElementById('app').innerHTML = renderSidebar() + '<header class="lg:hidden fixed top-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-700/50 px-4 py-3"><div class="flex items-center justify-between"><button onclick="toggleSidebar()" class="p-2 -ml-2 text-slate-300">' + icon('menu', 'w-5 h-5') + '</button>' + mobileHeaderBrand() + '<span class="notif-bell-slot">' + renderNotifBell() + '</span></div></header><main class="lg:ml-60 min-h-screen pt-16 lg:pt-0 pb-6"><div class="p-4 lg:p-6 max-w-6xl mx-auto">' + content + '</div></main>' + (state.sidebarOpen ? '<div onclick="toggleSidebar()" class="lg:hidden fixed inset-0 z-40 bg-black/50"></div>' : '') + '<div id="notifPanelHost">' + (state.notifPanelOpen ? '<div onclick="toggleNotifPanel()" class="fixed inset-0 z-[55]"></div>' + renderNotifPanel() : '') + '</div>';
            if (window.lucide) lucide.createIcons();
            // #calendarPortal lives outside #app (see page.tsx JSX next to
            // id="app"), so the innerHTML swap above never touches it -
            // it has to be synced explicitly on every render(), which is
            // also what runs on every calendar toggle/nav/select.
            renderCalendarPortal();
          }
          // The calendar portal is position:fixed and placed using the
          // trigger button's screen coordinates at the moment it opened.
          // If the page itself scrolls or the viewport resizes while it's
          // open, those coordinates go stale - the button moves (or the
          // layout reflows) but the fixed box doesn't follow it. Rather
          // than re-measuring on every scroll tick, just close it, the
          // same way clicking the backdrop does; same behavior most native
          // date pickers and dropdowns use.
          window.addEventListener('scroll', function() { if (state.calendarOpenField) { state.calendarOpenField = null; renderCalendarPortal(); } }, { passive: true, capture: true });
          window.addEventListener('resize', function() { if (state.calendarOpenField) { state.calendarOpenField = null; renderCalendarPortal(); } });

          // Notifications poll every 60s (see initializeApp below) and can
          // also be marked read/opened at any time - none of that should
          // ever force the *entire* app to re-render, because render()
          // replaces #app's whole innerHTML, which would blow away
          // whatever the person is in the middle of typing anywhere else on
          // the page (cursor position, focus, and on some mobile browsers
          // in-flight IME/autocorrect text that hasn't committed to the
          // input's value yet). This updates only the bell badge(s) and the
          // notification panel/overlay in place, leaving every other node
          // on the page - including any open form - completely untouched.
          function updateNotifUI() {
            const bellSlots = document.querySelectorAll('.notif-bell-slot');
            bellSlots.forEach(function(el) { el.innerHTML = renderNotifBell(); });
            const panelHost = document.getElementById('notifPanelHost');
            if (panelHost) {
              panelHost.innerHTML = state.notifPanelOpen ? ('<div onclick="toggleNotifPanel()" class="fixed inset-0 z-[55]"></div>' + renderNotifPanel()) : '';
            }
            if (window.lucide) lucide.createIcons();
          }

          // Remembers which view (and, for a project-scoped view, which
          // project) the person had open, in localStorage rather than in
          // memory - state itself is rebuilt from scratch on every full
          // page load, so without this a refresh always dumped everyone
          // back on the Company Dashboard regardless of what they were
          // actually working on. Best-effort: a private window or a
          // browser blocking storage just means the old always-reset
          // behavior, not a crash.
          function saveNavState() {
            try {
              localStorage.setItem('soltrend_lastView', state.currentView);
              if (state.currentProject && state.currentProject.id) {
                localStorage.setItem('soltrend_lastProjectId', state.currentProject.id);
              }
            } catch (e) {}
          }
          function navigateTo(view) {
            state.currentView = view; state.sidebarOpen = false; render(); window.scrollTo(0, 0); saveNavState();
            // Module Scan's input needs to be grabbed the instant the
            // screen is up, same as switching into it from the Inventory
            // tab's "+ Scan ... module" shortcuts (see setModuleScanKind) -
            // a scanner can start firing before anything else gets clicked.
            if (view === 'moduleScan') focusModuleScanInput();
          }
          function toggleSidebar() { state.sidebarOpen = !state.sidebarOpen; render(); }
          // Switching projects previously never reloaded inspections/
          // refusals/production or the heatmap's row/column dimensions for
          // the newly selected project - it just changed which object
          // state.currentProject pointed at, while every other piece of
          // per-project state kept showing whatever the first project
          // had loaded at boot.
          function switchToProject(project) {
            if (!project) return;
            state.currentProject = project;
            state.heatmap.totalRows = project.totalRows || 50;
            state.heatmap.pilesPerRow = project.pilesPerRow || 30;
            // The Inspection/Refusal pile counters never reset on a project
            // switch either, so leaving one project mid-row (say row 12,
            // pile 25) and opening a smaller project loaded it already
            // sitting past that project's real layout - before anything
            // had a chance to click past anything. Starting fresh at 1-1
            // matches what a new project should feel like, and is always
            // in range regardless of the new project's layout.
            state.currentRow = 1;
            state.currentPile = 1;
            state.refusalRow = 1;
            state.refusalPile = 1;
            // Projects can each have their own weather coordinates now, so
            // a forecast cached for the previous project can't be reused -
            // clear it and let the Insights tab re-fetch for wherever this
            // project actually is.
            state.predictiveWeather = null;
            render();
            loadProjectData();
            saveNavState();
          }
          function openProject(id) { switchToProject(state.projects.find(p => p.id === id)); state.currentView = 'dashboard'; render(); saveNavState(); }

          document.addEventListener('keydown', (e) => {
            if (state.currentView !== 'inspection') return;
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            if (e.key === 'p' || e.key === 'P') recordInspection('pass');
            else if (e.key === 'f' || e.key === 'F') recordInspection('fail');
          });

          // Tailwind's CDN build (loaded from cdn.tailwindcss.com) generates
          // utility CSS in the browser by scanning the DOM after it changes,
          // instead of shipping a pre-built stylesheet. Since the whole app
          // gets dropped into #app in one big innerHTML swap, there's a
          // window where the raw, unstyled markup is visible before
          // Tailwind's scan catches up - a jumbled flash, worse on a cold
          // page load. #app starts hidden (see the style block above) behind
          // a branded loading screen; revealApp() swaps them back once the
          // browser has had a paint cycle for Tailwind to finish, with a
          // timeout as a fallback in case something upstream goes wrong.
          function revealApp() {
            const app = document.getElementById('app');
            const loadingScreen = document.getElementById('app-loading');
            if (app) app.style.visibility = 'visible';
            if (loadingScreen) loadingScreen.style.display = 'none';
          }
          setTimeout(revealApp, 5000);

          // Shown instead of the normal app when the very first
          // loadSettings() call fails outright (see state.loadFailed) -
          // the honest alternative to the old generateDemoData() fallback,
          // which silently showed fabricated numbers in this exact
          // situation.
          function renderLoadError() {
            return '<div class="min-h-screen flex items-center justify-center p-6">' +
              '<div class="max-w-sm w-full text-center space-y-4">' +
                icon('wifi-off', 'w-10 h-10 text-slate-500 mx-auto') +
                '<h2 class="font-display text-lg font-semibold text-white">Couldn\\'t load your data</h2>' +
                '<p class="text-sm text-slate-400">SolTrend Pro couldn\\'t reach the server to load your company and projects. This is usually temporary - check your connection and try again.</p>' +
                '<button onclick="retryInitialLoad()" class="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-lg font-semibold">Retry</button>' +
              '</div>' +
            '</div>';
          }
          function retryInitialLoad() {
            state.loadFailed = false;
            initializeApp();
          }

          // INITIALIZATION - Load data from database
          async function initializeApp() {
            // Show loading state
            render();
            requestAnimationFrame(() => requestAnimationFrame(revealApp));

            // Pick up any changes queued from a previous offline session -
            // if we're online now, sync them before loading fresh data.
            updatePendingSyncBadge();
            if (navigator.onLine) flushPendingWrites();

            // Try to load settings from database first
            await loadSettings();

            // state.company staying null here means loadSettings() itself
            // failed (see the comment on state.loadFailed) - a real
            // company having zero projects yet is a legitimate, different
            // state and is left to render normally (the Settings/Projects
            // and Company Dashboard views already have their own "no
            // projects yet" empty states for that). Show a plain retry
            // screen and stop - there's nothing useful left to do without
            // a company (seeding, notifications, etc. would all just fail
            // too), and no scenario where fabricating data instead is
            // better than telling the truth that the load failed.
            if (!state.company) {
              state.loadFailed = true;
              render();
              return;
            }

            // Restore whichever project and view were open before a
            // refresh (see saveNavState) instead of always landing back on
            // the Company Dashboard. loadSettings() above already picked a
            // default active project as a fallback for a brand-new
            // session - this overrides that default only when a
            // previously-visited project still exists.
            try {
              const savedProjectId = localStorage.getItem('soltrend_lastProjectId');
              if (savedProjectId) {
                const savedProject = state.projects.find(function(p) { return p.id === savedProjectId; });
                if (savedProject) state.currentProject = savedProject;
              }
              const savedView = localStorage.getItem('soltrend_lastView');
              const validViews = ['company', 'dashboard', 'dailylog', 'inspection', 'refusal', 'delays', 'punchlist', 'heatmap', 'moduleScan', 'moduleMap', 'analytics', 'reports', 'settings', 'safety', 'schedule', 'documents', 'materials', 'rfiSubmittals'];
              const projectIndependentViews = ['company', 'settings'];
              if (savedView && validViews.indexOf(savedView) !== -1 && (projectIndependentViews.indexOf(savedView) !== -1 || state.currentProject)) {
                state.currentView = savedView;
              }
            } catch (e) {}

            // Update heatmap config from current project
            if (state.currentProject) {
              state.heatmap.totalRows = state.currentProject.totalRows || 50;
              state.heatmap.pilesPerRow = state.currentProject.pilesPerRow || 30;
            }
            
            render();

            // Then seed database and load persisted data
            await seedDatabase();

            // Notifications aren't tied to a specific project, so load them
            // once the company is known and poll for new ones from there -
            // no websockets in this app, so a periodic refresh is the whole
            // "live" story.
            await loadNotifications();
            setInterval(loadNotifications, 60000);

            // This runs as a standalone, installed PWA (manifest.ts sets
            // display: 'standalone') - no browser chrome at all, so no
            // back/forward, no address bar, and no native pull-to-refresh.
            // With more than one person touching the same projects, there
            // was no way to get a stale screen current short of
            // force-quitting and reopening. Two fixes, wired up below:
            // refreshing automatically the moment the app regains focus
            // (the common case - switching back from texting/the camera),
            // and a swipe-down-at-the-top gesture for "refresh right now."
            document.addEventListener('visibilitychange', function() {
              if (document.visibilityState === 'visible' && state.companyId) refreshAllData();
            });
            setupPullToRefresh();
          }

          // Re-fetches everything the currently visible screen could be
          // showing. loadSettings() first, since it also re-points
          // state.currentProject at the fresh object (a teammate could
          // have archived/edited the very project you're looking at) -
          // loadProjectData()/loadNotifications() read that pointer.
          // Guarded against overlapping calls since both triggers below
          // (focus + the pull gesture) can otherwise fire close together.
          //
          // loadSettings() ends with its own render(), and loadProjectData()
          // already collapses its own 18-loader burst into one render() via
          // renderSuppressCount - but those are two separate renders back to
          // back, each with its own Tailwind-CDN flash, which is why this
          // still blinked twice after that fix. render() itself honors
          // renderSuppressCount, so wrapping the whole refresh in it
          // (instead of just loadProjectData's slice of it) suppresses
          // loadSettings's render() too, and the explicit render() at the
          // end catches everything up in one rebuild. The counter nests
          // fine with loadProjectData's own increment/decrement.
          let isRefreshing = false;
          async function refreshAllData() {
            if (isRefreshing) return;
            isRefreshing = true;
            renderSuppressCount++;
            try {
              await loadSettings();
              await Promise.all([loadProjectData(), loadNotifications()]);
            } catch (e) {
              console.error('Refresh error:', e);
            } finally {
              renderSuppressCount--;
              isRefreshing = false;
            }
            render();
          }

          // Pull-to-refresh. Deliberately NOT routed through render() on
          // every touchmove - that would mean rebuilding the entire app's
          // DOM dozens of times during one drag. The indicator pill is a
          // single element created once and appended to document.body
          // (outside #app, so render()'s innerHTML swap never touches it),
          // moved directly via style.transform while dragging, with the
          // listeners themselves attached to document - also outside
          // #app, so they survive every render() same as updateNotifUI()'s
          // targets do.
          function setupPullToRefresh() {
            const THRESHOLD = 70;
            let startY = null, dragging = false, indicator = null;

            function ensureIndicator() {
              if (indicator) return indicator;
              indicator = document.createElement('div');
              indicator.id = 'pullRefreshIndicator';
              indicator.style.cssText = 'position:fixed;top:0;left:50%;transform:translate(-50%,-100%);z-index:70;background:#1e293b;border:1px solid rgba(148,163,184,0.3);border-radius:9999px;padding:7px 14px;display:flex;align-items:center;gap:7px;font-size:12px;color:#94a3b8;box-shadow:0 4px 12px rgba(0,0,0,.35);';
              indicator.innerHTML = '<span class="spinner" style="width:13px;height:13px;border-width:2px;animation:none;"></span><span id="pullRefreshLabel">Pull to refresh</span>';
              document.body.appendChild(indicator);
              return indicator;
            }

            function blockedBySomethingElse() {
              // Don't hijack scrolling inside an open modal, the gallery
              // lightbox (which has its own swipe handling), or the
              // mobile sidebar drawer.
              return state.sidebarOpen || !!document.querySelector('.modal-backdrop, .lb-backdrop');
            }

            document.addEventListener('touchstart', function(e) {
              if (window.scrollY > 4 || e.touches.length !== 1 || blockedBySomethingElse()) { startY = null; return; }
              startY = e.touches[0].clientY;
              dragging = false;
            }, { passive: true });

            document.addEventListener('touchmove', function(e) {
              if (startY === null || isRefreshing) return;
              const dy = e.touches[0].clientY - startY;
              if (dy <= 0 || window.scrollY > 4) { startY = null; return; }
              dragging = true;
              const el = ensureIndicator();
              const pull = Math.min(dy, THRESHOLD * 1.6);
              el.style.transform = 'translate(-50%, ' + (pull - 46) + 'px)';
              const spinner = el.querySelector('.spinner');
              const label = el.querySelector('#pullRefreshLabel');
              const ready = dy >= THRESHOLD;
              spinner.style.borderTopColor = ready ? '#fbbf24' : '#64748b';
              label.textContent = ready ? 'Release to refresh' : 'Pull to refresh';
            }, { passive: true });

            document.addEventListener('touchend', function(e) {
              if (!dragging || startY === null) { startY = null; dragging = false; return; }
              const t = e.changedTouches && e.changedTouches[0];
              const dy = t ? t.clientY - startY : 0;
              startY = null; dragging = false;
              const el = indicator;
              if (!el) return;
              el.style.transition = 'transform 0.2s ease';
              if (dy >= THRESHOLD) {
                el.style.transform = 'translate(-50%, 10px)';
                el.querySelector('#pullRefreshLabel').textContent = 'Refreshing...';
                el.querySelector('.spinner').style.animation = 'spin 0.7s linear infinite';
                refreshAllData().finally(function() {
                  el.style.transform = 'translate(-50%, -100%)';
                  el.querySelector('.spinner').style.animation = 'none';
                  setTimeout(function() { el.style.transition = ''; }, 200);
                });
              } else {
                el.style.transform = 'translate(-50%, -100%)';
                setTimeout(function() { el.style.transition = ''; }, 200);
              }
            }, { passive: true });
          }

          initializeApp();
        `}
      </Script>
    </>
  )
}
