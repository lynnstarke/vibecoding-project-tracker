# Prompt Relay — Design

**Status:** Complete for Milestone 3.

## 1. Mood / vibe

Prompt Relay feels calm and airy, with a lavender-to-blush background and frosted surfaces that keep tasks easy to read during a long work session.

The dashboard reference supplied by Lynn informs three choices:

- **Lavender and blush wash.** Keep the color blend on the page behind the board.
- **Frosted, rounded panels.** Use subtle white edges to group the four stages and deliverable links.
- **Quiet headings and pill controls.** Use a clean wordmark and one prominent action to add a task.

Prefer clear labels and useful task details. Keep ornamental imagery and heavy glow away from the working area.

## 2. Color palette

### Brand

| Token | Hex | Where it shows up |
|---|---|---|
| `brand-primary` | `#493669` | Wordmark, primary action, and focus rings |
| `brand-accent` | `#704A87` | Links and hover states |
| `surface-page` | `#EEEAF7` | Solid page fallback under the color wash |
| `surface-card` | `#FAF7FC` | Opaque task cards and dialogs |
| `text-primary` | `#2C233A` | Headings, task titles, and body text |
| `text-muted` | `#5C4E69` | Assignees, dates, and secondary labels |
| `wash-lavender` | `#C5C6ED` | Soft color at the top right |
| `wash-blush` | `#EFD2DF` | Soft color at the bottom left |

Use translucent versions of the card surface for lane backgrounds and the deliverable row. Keep task cards opaque and use dark text on light surfaces. White text is reserved for the deep-plum primary button.

### Task type (M6)

| Token | Hex | When used |
|---|---|---|
| `type-feature` | `#614590` | Violet `Feature` label and icon |
| `type-bug` | `#9C3759` | Berry `Bug` label and icon |

### Due-date states (M8)

| Token | Hex | When used |
|---|---|---|
| `due-safe` | `#37664F` | Task due more than two days out |
| `due-warning` | `#81520C` | Task due in less than 24 hours |
| `due-overdue` | `#963650` | Task past its due date |
| `due-neutral` | `#655970` | Completed task, regardless of due date |

Keep the date visible between these thresholds. Pair any status color with a readable date or label such as “Due today,” “Overdue,” or “Complete.”

## 3. Typography

| Role | Font | Why |
|---|---|---|
| Heading | Geist | Shapes the wordmark and gives each board stage a clear label. |
| Body | DM Sans | Keeps task titles, forms, and secondary labels readable at compact sizes. |
| Monospace | IBM Plex Mono | Makes Markdown prompt excerpts and code easy to distinguish. |

Use 36 px semibold for the wordmark, 14 px semibold for stage headings, 14 px for task titles and body, and 12 px for captions and prompt excerpts. Use sentence case for interface labels.

## 4. Component principles

- **Board and deliverables:** Place the four project links in a frosted row above the four-stage board. Use text to show whether each link has been added.
- **Cards:** Use a solid pale surface, a subtle 1 px lilac outline, and a 10 px radius. Keep title, type, assignee, and date in predictable positions.
- **Buttons:** Use a deep-plum pill for the primary action, quieter outlined buttons for secondary actions, and a visible focus ring.
- **Modal:** Use a pale solid panel with a 16 px radius and a soft plum overlay. Group the Markdown context under its own heading.
- **Empty states:** Keep the lane visible and show a muted “No tasks here yet.”
- **Moving tasks:** Use the status dropdown for the first build. Keep the four stage labels consistent in the board and form.

## 5. Voice / microcopy

| Where | Text |
|---|---|
| Add button | + Add task |
| Empty column | No tasks here yet. |
| Copy context toast | Prompt context copied. |
| Confirm delete | Delete this task? You can’t undo this. |
| Handoff toast | Task handed off to {name}. |

## 6. Logo / wordmark

- **Product name:** Prompt Relay
- **Wordmark style:** Geist semibold in deep plum with slightly tightened spacing.

## 7. Out of scope (this hackathon)

- A dark mode toggle or additional themes.
- Animations beyond a short toast fade.
- A custom icon set. Use Lucide where an icon clarifies an action or status.
