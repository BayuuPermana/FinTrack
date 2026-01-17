## 2024-05-23 - Modal Accessibility Wins
**Learning:** Adding `aria-label` and `Escape` key support to a central `Modal` component is a high-leverage micro-improvement. It fixes accessibility and usability across dozens of instances (ConfirmModal, Edit forms, etc.) with a single file change.
**Action:** Always check the core UI components (`Modal`, `Button`, `Input`) first for missing accessibility attributes before fixing individual page instances.

## 2024-05-24 - Systematic Aria-Labels
**Learning:** Systematically adding `aria-label` to all icon-only buttons (Edit, Delete, Toggles) across the application significantly improves the screen reader experience without visual regression. Using dynamic labels (e.g., "Edit [Item Name]") adds context that a generic "Edit" label lacks.
**Action:** When creating list views with actions, always construct `aria-label` using the item's unique identifier or name.
