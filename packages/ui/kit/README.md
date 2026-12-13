# Ecme UI Kit

`@repo/ui/kit` is a React 19 entry point in the private UI workspace for the Ecme UI components. It ships TypeScript source for your app bundler.

Add `"@repo/ui": "*"` to your app dependencies. In your app's Tailwind CSS 4 entry point, import the kit after Tailwind.

```css
@import "tailwindcss";
@import "@repo/ui/kit/styles.css";
```

The stylesheet registers the kit source with Tailwind and includes the component styles, theme tokens, and SimpleBar styles. Add the `dark` class to an ancestor to enable dark styles. Apply it to `html` to cover overlays rendered outside the app root. Set the document's `dir` attribute for CSS direction and pass the same direction to `ConfigProvider` for component behavior.

```tsx
"use client";

import { Button, Card, Input, Notification, toast } from "@repo/ui/kit";

export function ProfileCard() {
  return (
    <Card>
      <Input aria-label="Display name" placeholder="Display name" />
      <Button
        className="mt-4"
        onClick={() => toast.push(<Notification title="Name entered" />)}
      >
        Continue
      </Button>
    </Card>
  );
}
```

Run `npm run check-types -w @repo/ui` from the repository root.
