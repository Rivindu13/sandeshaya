# Sandeshaya Reusable Component Library Specification

> **Status:** Implemented & Verified  
> **Source Package:** `apps/web/src/components/ui/` & `apps/web/src/design-system/primitives/`  
> **Testing Suite:** Vitest + React Testing Library (10 test suites, 31 passing unit tests)

---

## 1. Architectural Foundations & Design Principles

All components in the Sandeshaya UI library adhere to strict architectural rules:

1. **Single Responsibility:** Each component manages one focused visual or interactive concern.
2. **Composition over Bloat:** Complex components (like `DropdownMenu`, `Card`, and `Dialog`) use compound sub-components rather than monolithic prop bags.
3. **Design Token Integration:** Styles strictly use Tailwind CSS v4 variables defined in `src/design-system/tokens.ts` and `src/app/globals.css`.
4. **Accessibility First (WCAG 2.1 AA):**
   - Visible keyboard focus rings (`focus-visible:ring-2 focus-visible:ring-ring`).
   - Semantic HTML elements (`<button>`, `<select>`, `<hr>`, `<nav>`).
   - Accessible ARIA attributes (`aria-label`, `aria-invalid`, `aria-describedby`, `aria-expanded`, `aria-haspopup`, `role="alert"`, `role="status"`).
   - High color contrast meeting or exceeding 4.5:1 for standard text and 3:1 for large text.
5. **Robust State Handling:** Explicit styles and types for `disabled`, `loading`, `focus`, `error`, and fallback states.

---

## 2. Component Inventory & API Reference

### 2.1 Action Controls

#### `Button` (`src/components/ui/Button.tsx`)

Primary interactive button supporting semantic editorial variants, sizes, and an integrated loading state.

| Prop        | Type                                                           | Default     | Description                                  |
| :---------- | :------------------------------------------------------------- | :---------- | :------------------------------------------- |
| `variant`   | `"primary" \| "secondary" \| "outline" \| "ghost" \| "danger"` | `"primary"` | Visual styling archetype                     |
| `size`      | `"sm" \| "md" \| "lg"`                                         | `"md"`      | Button height and padding scale              |
| `isLoading` | `boolean`                                                      | `false`     | Displays loading spinner and disables clicks |
| `disabled`  | `boolean`                                                      | `false`     | Standard HTML disabled attribute             |

```tsx
<Button variant="primary" size="md">
  ප්‍රකාශයට පත් කරන්න (Publish)
</Button>
<Button variant="outline" size="sm" isLoading={isSubmitting}>
  සුරකින්න (Save Draft)
</Button>
```

#### `IconButton` (`src/components/ui/IconButton.tsx`)

Dedicated accessible button for icon-only actions (close buttons, share, bookmark, search toggle, navigation drawer toggle).

| Prop         | Type                                                           | Default      | Description                                  |
| :----------- | :------------------------------------------------------------- | :----------- | :------------------------------------------- |
| `aria-label` | `string`                                                       | **Required** | Mandatory accessible name for screen readers |
| `variant`    | `"primary" \| "secondary" \| "outline" \| "ghost" \| "danger"` | `"ghost"`    | Visual hierarchy variant                     |
| `size`       | `"xs" \| "sm" \| "md" \| "lg"`                                 | `"md"`       | Standardized square dimensions (28px - 48px) |
| `shape`      | `"circle" \| "rounded"`                                        | `"rounded"`  | Border radius shape                          |
| `isLoading`  | `boolean`                                                      | `false`      | Replaces icon with mini loading spinner      |

```tsx
<IconButton
  aria-label="Close navigation drawer"
  variant="ghost"
  size="sm"
  onClick={onClose}
>
  <span aria-hidden="true">✕</span>
</IconButton>
```

---

### 2.2 Form & Input Controls

#### `Input` (`src/components/ui/Input.tsx`)

Accessible text input with integrated floating/top label, helper text, and validation error state.

| Prop         | Type     | Default     | Description                                            |
| :----------- | :------- | :---------- | :----------------------------------------------------- |
| `label`      | `string` | `undefined` | Visual and accessible field label                      |
| `error`      | `string` | `undefined` | Validation error message (triggers red border & alert) |
| `helperText` | `string` | `undefined` | Explanatory caption text                               |

```tsx
<Input
  label="Article Title (ප්‍රධාන සිරස්තලය)"
  placeholder="Enter headline..."
  error={errors.title}
  required
/>
```

#### `Textarea` (`src/components/ui/Textarea.tsx`)

Multi-line text editor input with auto-wrap, error feedback, and character budget helper.

```tsx
<Textarea
  label="Summary / Lead Paragraph (සාරාංශය)"
  rows={3}
  helperText="Max 250 characters for editorial cards and search previews."
/>
```

#### `Select` (`src/components/ui/Select.tsx`)

Custom-styled native dropdown select with custom chevron arrow, options array or JSX children, and full ARIA error binding.

| Prop          | Type             | Default     | Description                            |
| :------------ | :--------------- | :---------- | :------------------------------------- |
| `label`       | `string`         | `undefined` | Accessible label for the dropdown      |
| `options`     | `SelectOption[]` | `undefined` | Array of `{ value, label, disabled? }` |
| `placeholder` | `string`         | `undefined` | Initial unselected placeholder item    |
| `error`       | `string`         | `undefined` | Validation error message               |
| `helperText`  | `string`         | `undefined` | Supplemental guidance message          |

```tsx
<Select
  label="Category (ප්‍රවර්ගය)"
  value={selectedCategory}
  onChange={(e) => setSelectedCategory(e.target.value)}
  options={[
    { value: "politics", label: "දේශපාලන (Politics)" },
    { value: "economy", label: "ආර්ථික (Economy)" },
    { value: "sports", label: "ක්‍රීඩා (Sports)" },
  ]}
/>
```

---

### 2.3 Data Display & Media

#### `Avatar` (`src/components/ui/Avatar.tsx`)

Displays journalist, photographer, or user profile pictures with robust image load error handling and automatic initials extraction.

| Prop     | Type                                        | Default      | Description                                            |
| :------- | :------------------------------------------ | :----------- | :----------------------------------------------------- |
| `src`    | `string \| null`                            | `undefined`  | Photo image URL                                        |
| `alt`    | `string`                                    | **Required** | Accessible image description                           |
| `name`   | `string`                                    | `undefined`  | Full name used to generate 2-letter uppercase initials |
| `size`   | `"xs" \| "sm" \| "md" \| "lg" \| "xl"`      | `"md"`       | 24px, 32px, 40px, 48px, or 64px                        |
| `shape`  | `"circle" \| "rounded"`                     | `"circle"`   | Circular or squircle border radius                     |
| `status` | `"online" \| "offline" \| "busy" \| "away"` | `undefined`  | Editorial activity indicator dot                       |

```tsx
<Avatar
  src={author.avatarUrl}
  alt={author.name}
  name="Randima Jayasinghe"
  size="sm"
  status="online"
/>
```

#### `Badge` (`src/components/ui/Badge.tsx`)

Editorial pill badge for news categories, article statuses, and breaking tags.

| Variant   | Token Association                                     | Purpose                         |
| :-------- | :---------------------------------------------------- | :------------------------------ |
| `default` | `bg-secondary text-secondary-foreground`              | General tags, comments count    |
| `brand`   | `bg-primary text-primary-foreground`                  | Breaking news, lead story badge |
| `success` | `bg-emerald-100 text-emerald-800 dark:bg-emerald-950` | Published, verified             |
| `warning` | `bg-amber-100 text-amber-800 dark:bg-amber-950`       | Pending review, scheduled       |
| `danger`  | `bg-rose-100 text-rose-800 dark:bg-rose-950`          | Rejected, breaking urgent       |
| `outline` | `border border-border text-foreground`                | Sub-category tags               |

#### `Card` (`src/components/ui/Card.tsx`)

Flexible compound card layout:

- `Card`: Outer container with border, background, and elevation hover shadow.
- `CardHeader`: Flex container for title and badges.
- `CardTitle`: Semantic heading (`<h3>`).
- `CardDescription`: Leading summary text (`<p>`).
- `CardContent`: Main article or widget content body.
- `CardFooter`: Meta information, read time, and action links.

```tsx
<Card>
  <CardHeader>
    <Badge variant="brand">විශේෂ</Badge>
    <CardTitle>ශ්‍රී ලංකා නව ආර්ථික ප්‍රතිසංස්කරණ</CardTitle>
  </CardHeader>
  <CardContent>
    <p>නව ප්‍රතිපත්ති රාමුව යටතේ ඉදිරි වසර 3 සඳහා වන...</p>
  </CardContent>
  <CardFooter>
    <span>3 min read</span>
  </CardFooter>
</Card>
```

#### `Separator` (`src/components/ui/Separator.tsx`)

Semantic divider supporting horizontal and vertical orientations with accessible role modes.

```tsx
{
  /* Decorative visual line */
}
<Separator orientation="horizontal" />;

{
  /* Meaningful structural separator */
}
<Separator orientation="vertical" decorative={false} className="h-6" />;
```

---

### 2.4 Overlays & Popovers

#### `Dialog` (`src/components/ui/Dialog.tsx`)

Accessible modal dialog with body scroll lock, backdrop click to dismiss, and Escape key listener.

```tsx
<Dialog
  isOpen={isModalOpen}
  onClose={() => setIsModalOpen(false)}
  title="ලිපිය මකා දැමීම තහවුරු කරන්න"
  description="මෙම ක්‍රියාව ආපසු හැරවිය නොහැක."
>
  <div className="flex justify-end gap-3 mt-4">
    <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
      අවලංගු කරන්න
    </Button>
    <Button variant="danger" onClick={handleDelete}>
      මකා දමන්න
    </Button>
  </div>
</Dialog>
```

#### `DropdownMenu` (`src/components/ui/DropdownMenu.tsx`)

Compound dropdown component with full keyboard support (Escape to close, outside click dismissal) and ARIA attributes:

- `DropdownMenu`
- `DropdownMenuTrigger`
- `DropdownMenuContent` (align `"left" | "right"`)
- `DropdownMenuItem` (variant `"default" | "danger"`)
- `DropdownMenuLabel`
- `DropdownMenuSeparator`

```tsx
<DropdownMenu>
  <DropdownMenuTrigger>
    <IconButton aria-label="Article actions" variant="ghost">
      <span>⋮</span>
    </IconButton>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="right">
    <DropdownMenuLabel>ක්‍රියාමාර්ග (Actions)</DropdownMenuLabel>
    <DropdownMenuItem onClick={handleEdit}>සංස්කරණය කරන්න</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="danger" onClick={handleDelete}>
      මකා දමන්න
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

#### `Tooltip` (`src/components/ui/Tooltip.tsx`)

Lightweight tooltip activating on hover or keyboard focus, with `role="tooltip"` and automatic `aria-describedby` association.

```tsx
<Tooltip content="සබැඳිය පිටපත් කරන්න (Copy Link)">
  <IconButton aria-label="Copy link">
    <span>🔗</span>
  </IconButton>
</Tooltip>
```

---

### 2.5 Feedback & Status Indicators

#### `LoadingSpinner` (`src/components/ui/LoadingSpinner.tsx`)

Accessible SVG spinner with smooth `animate-spin` and screen reader label (`sr-only`).

```tsx
<LoadingSpinner size="md" color="primary" label="ලිපිය පූරණය වෙමින් පවතී..." />
```

#### `EmptyState` (`src/components/ui/EmptyState.tsx`)

Illustrated empty state view for searches with 0 results, empty categories, or empty queues.

```tsx
<EmptyState
  title="ප්‍රතිඵල හමු නොවීය (No Articles Found)"
  description="ඔබ සෙවූ වචන සඳහා කිසිදු ලිපියක් හමු නොවීය. කරුණාකර වෙනත් වචන යොදා බලන්න."
  action={
    <Button variant="outline" onClick={resetSearch}>
      නැවත සොයන්න
    </Button>
  }
/>
```

#### `ErrorState` (`src/components/ui/ErrorState.tsx`)

High-visibility error alert with `role="alert"`, descriptive message, and an optional retry callback.

```tsx
<ErrorState
  title="දෝෂයක් සිදු විය (Connection Error)"
  message="සේවාදායකය සමඟ සම්බන්ධ වීමේදී ගැටලුවක් මතු විය."
  onRetry={fetchLatestNews}
  retryLabel="නැවත උත්සාහ කරන්න (Retry)"
/>
```

#### `Notification` (`src/components/ui/Notification.tsx`)

Status banner or toast notification supporting four semantic variants: `"info"`, `"success"`, `"warning"`, and `"error"`.

```tsx
<Notification
  variant="success"
  title="සාර්ථකයි"
  message="ලිපිය සාර්ථකව පද්ධතිය තුළ සුරකින ලදී."
  onClose={() => setShowNotice(false)}
/>
```

---

## 3. Verification & Quality Assurance

All components are covered by unit tests using Vitest and React Testing Library:

- **Total Test Suites:** 10
- **Total Passing Tests:** 31
- **Coverage Areas:**
  - Component rendering and prop defaults.
  - Interactive event handling (`onClick`, `onChange`, `onClose`, `onRetry`).
  - Accessibility roles (`role="alert"`, `role="status"`, `role="menu"`, `role="separator"`).
  - Keyboard navigation (Escape key handling).
  - ARIA attributes (`aria-label`, `aria-invalid`, `aria-describedby`, `aria-expanded`).
  - Image failure recovery and fallback initials extraction.
