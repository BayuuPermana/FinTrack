## 2025-05-23 - Accessibility Toggle Pattern
**Learning:** Converting interactive `div`s to `button`s requires careful handling of children content to prevent screen reader verbosity.
**Action:** Use `aria-label` on the button to provide a single, clear description and `aria-hidden="true"` on the children to hide redundant information.
