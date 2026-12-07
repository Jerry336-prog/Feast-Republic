# Responsive layout verification

Updated 7 December 2026.

## Changes

- Food cards use two columns on phones and tablets up to 800px, with compact typography, proportional images, readable prices and 44px meal/favourite controls. Desktop retains three columns.
- The admin overflow was reproduced at a 390px viewport with document width 627px. Absolutely positioned screen-reader text in a wide table escaped its scroll container. Positioned table regions now contain that text; grid/flex children can shrink correctly without hiding page overflow.
- Shared order tables become labelled cards below 600px. Other wide data tables remain scrollable inside their own bounded regions.
- Admin headings, toolbars, sidebar breakpoints, statistics and notifications fit narrow screens. Dialogs are constrained to the viewport and scroll vertically when needed.
- Phone/tablet text inputs and selects use 16px text to avoid Safari's automatic focus zoom.
- The approved palette, Nigerian-food hero, routes, permissions and backend behavior are preserved.

## Browser checks

An isolated temporary demo fixture populated account, payment and admin pages without changing production authentication or data. No QA bypass or fixture was added to the shipped project.

| Viewport width | Route checks | Page overflow/render errors |
|---|---:|---:|
| 320px | 100 | 0 |
| 390px | 50 | 0 |
| 430px | 50 | 0 |
| 768px | 50 | 0 |
| 900px | 50 | 0 |
| 1024px | 50 | 0 |
| 1440px | 50 | 0 |

The 50 distinct routes cover storefront, meals, bag/checkout, payment states, confirmation/tracking, authentication, customer accounts, information/legal pages, all administration views and a deliberate 404. The 320px pass was repeated after the input-size adjustment: 400 checks total, 350 unique route/width combinations. All inspected food grids below 800px had two columns. The repaired 390px dashboard measured exactly 390px document width.

Additional visual/interaction checks: mobile food cards; dashboard statistics and order cards; 320px staff dialog (296px wide, no internal horizontal overflow, 16px inputs); mobile sidebar open/close (page width remained 320px). The fixture and measurements ran in the in-app browser at emulated viewport sizes, not on a physical iPhone.

## Code checks

Frontend ESLint, all 77 Vitest tests and the production Vite build passed after the layout changes. Production rollout verification is recorded in IMPLEMENTATION_STATUS.md.
