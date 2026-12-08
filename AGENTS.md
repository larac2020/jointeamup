# Architecture rules

- Mount mobile navigation once in the root layout and share its safe-area height with content spacing and sticky bottom actions so every page clears the bar consistently.

- Keep verification return-address logic in the browser-safe auth-redirect module so signup links and tests share the same destination rule.
- Keep signed-in-only pages under the client-only _authenticated layout, preserving their public URLs; browser sessions are unavailable during SSR.
- Sanitize login return paths in auth-redirect and wait for profile hydration before redirecting after login, preventing external redirects and false onboarding bounces.- Events (competitions) are user-created only and every listing links to one via competition_id; the server copies the event's name and city onto the listing so feeds and older code keep working.
- Define sport-specific listing choices in the browser-safe listing-sports module for forms, labels, filters, and server validation; store Singles/Individual as Individual and Doubles/Pairs as Doubles to preserve the existing enum and live data compatibility.

- Keep listing-owned competition dates and expiry in event-dates, mirrored by database constraints/triggers and expires_on; derive event ranges from original_date plus all linked listing dates so individual dates never inherit a shared schedule.
- Keep posting-time formatting in the browser-safe posted-time module so listing cards, owner rows and detail use the same calendar-day thresholds.
- Search indexing: only the home route sets robots "index, follow"; __root defaults every other route to "noindex, follow" so new pages stay out of search by default.
- Athlete directory choices and division rules live in the browser-safe athlete-directory module; the directory server function always filters to onboarded, opted-in profiles and getProfile blanks team-up fields when opted out, so visibility is enforced server-side.

- Directory level filtering uses general experience independently of competition divisions; shared directory choices also define division wildcard matching and legacy strength normalization.
- Share directory visibility mutations through use-directory-visibility, refreshing owner state and directory/public-profile caches so every toggle stays synchronized.
- Message email alert rules live in the browser-safe message-alerts module (tested); sending runs server-side from sendMessage via message-alerts.server, which never throws so messaging can't break on email failures.
- Email link base URL is the single APP_BASE_URL in site-config; currently https://teamupsport.com; share links use the same domain.

- Share ISO country choices, formatting and profile location controls; structured city/country fields are authoritative while legacy text stays unchanged to preserve migration originals.
- Schedule message email work with the incoming request’s waitUntil when available; retain background failures in logs without delaying successful message responses.

- Avatars: render LetterAvatar (SVG letter on #111/lime) whenever no uploaded photo exists; never copy auth-provider pictures into profiles (signup trigger stores no avatar), so only TeamUp uploads appear.
- Brand mark: TeamUpLogo/TeamUpLogoTile render approved final asset files without redrawing or badges; the creative renderer embeds the same files, using the geometry-identical dark-TU/lime-arrow version on light backgrounds to avoid inconsistent marks.
- Render the pinned carousel and Instagram static creatives from the editable HTML/CSS sources in creative-source with the shared carousel renderer; keep output outside the repo and upload fresh asset pointers so revisions never paint over PNGs.
- Keep the profile-step carousel examples in creative-source/profile-steps and render with the shared font/logo pipeline so its numbered layouts remain editable and use the approved assets.
- Keep recovered Reel templates in creative-source/reels and render to temporary output before uploading fresh pointers, so source-based video revisions preserve existing scene timing and content.
