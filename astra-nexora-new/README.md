# Astra Nexora — new design (source)

`source/` holds the hand-designed pages (from `Astra-Nexora-New.zip`, backups removed).
`python3 build.py` converts them into `../astra-nexora-platform/public/site` (clean routes, asset paths, menu script fixes)
and injects `forms.js`, which posts the contact, developer, marketplace, partnership and newsletter forms to `/api/forms`
(saved to the database, admin email when `SMTP_URL` is set).
Edit pages in `source/`, re-run `build.py`, then `npm run build` in the platform.
This replaces the older generator in `astra-nexora-upgrade/` for the public pages.

Known gaps: marketplace logo/screenshot file inputs are not uploaded by this form (the seller flow handles images);
platform pages (login, dashboard, services) still use the older header/footer.
