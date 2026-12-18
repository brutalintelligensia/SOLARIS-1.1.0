# SOLARIS — Solar Energy Simulator

SOLARIS is a responsive, browser-based educational prototype for exploring solar PV, battery storage, inverter and household-load energy balances. It runs locally in a browser and can be deployed as a static Vite application.

## Included features
- Editable PV array, battery bank, inverter, load and site-condition inputs.
- Nigerian location presets with illustrative peak-sun-hour assumptions.
- 24-hour solar/load profile and estimated battery state-of-charge curve.
- Hourly energy balance with estimated battery charging/discharging, grid import and excess solar export.
- Starter equipment catalogue for PV modules, batteries, inverters and charge controllers, including Deye inverter profiles.
- Basic PV string voltage, MPPT window, inverter loading, battery voltage and battery-current warnings.
- Equipment comparison, responsive dashboard, CSV report export and print-to-PDF report.
- No account, API key, backend or paid service required for the prototype.

## Run locally
1. Install Node.js 20 or later.
2. Extract this ZIP and open the project folder in a terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite.

## Build for deployment
Run `npm run build`. Vite writes the production site to `dist/`.

## Deploy to Vercel
1. Create a GitHub repository and upload the contents of this folder.
2. In Vercel, choose **Add New → Project** and import that repository.
3. Select **Vite** as the framework preset.
4. Set build command to `npm run build` and output directory to `dist`.
5. Deploy. The included `vercel.json` supports client-side fallback routing.

## Engineering scope and limitations
This is an educational/preliminary simulation, not a certified engineering design package. Catalogue entries are illustrative starter profiles and are marked unverified. Brand/model names do not mean that the listed values are confirmed manufacturer specifications. Verify exact model numbers, datasheet revisions and operating limits before design or procurement.

The energy model uses a simplified 24-hour solar shape, location-level peak-sun-hour assumptions, an approximate temperature derate and simplified battery efficiencies. Grid import is assumed available; outage operation and unmet-load behaviour are not modelled. Panel tilt is recorded but is not yet included in the yield calculation. Charge-controller profiles are catalogued but are not yet selected or electrically simulated separately; many hybrid inverters have integrated MPPT inputs. The model does not perform detailed MPPT dynamics, cold-weather string correction, protection-device selection, cable sizing, earthing, short-circuit studies, thermal studies, grid-code compliance, detailed battery electrochemistry or AC load-flow.

Use the warnings as screening prompts only. Have a qualified solar/electrical professional verify all calculations and equipment compatibility before installation.

## Project structure
- `src/data/equipment.ts` — editable starter equipment catalogue.
- `src/lib/simulation.ts` — simplified hourly energy-balance model.
- `src/App.tsx` — dashboard, designer, catalogue, comparison and report screens.
- `src/styles.css` — responsive interface styles.

## Extending the equipment library
Edit records in `src/data/equipment.ts`. Keep units explicit. Set `verified: true` only after checking the exact model's official datasheet and revision; add the datasheet URL and verification date when expanding the catalogue.
