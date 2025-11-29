# Black & White Music — Brand Guidelines

These guidelines cover logo usage, color palette, typography, and social media templates for **Black & White Music**.

**Logo Files**
- `branding/logo.svg` — primary icon (badge) SVG.
- `branding/logo-wordmark.svg` — full wordmark + badge.
- `branding/favicon.svg` — favicon / app icon SVG.

Export suggestions:

```bash
# Export 512x512 PNG (ImageMagick)
magick convert -background none "branding/logo.svg" -resize 512x512 "branding/logo-512.png"

# Export favicon (ICO) with multiple sizes
magick convert "branding/favicon.svg" -background none -resize 16x16 favicon-16.png -resize 32x32 favicon-32.png favicon.ico

# Or using rsvg-convert
rsvg-convert -w 512 -h 512 "branding/logo.svg" -o "branding/logo-512.png"
```

**Color Palette**
- Primary Black: `#000000`
- Primary White: `#FFFFFF`
- Neon Blue (accent): `#00D4FF`
- Gradient Accent: `linear-gradient(90deg, #00D4FF 0%, #7B61FF 100%)`
- Muted Gray (UI text): `#9AA0A6`

Usage:
- Primary UI background (dark): `#000000` with surfaces using near-black shades.
- Accent UI elements (buttons, progress, highlights): neon blue / gradient.
- Light mode: inverse palette with `#FFFFFF` backgrounds and dark text.

**Typography**
- Headings: `Poppins` (Google Font) — bold weights for headings (600–800).
- Body: `Inter` or `Poppins` — regular weights (400–500).

Google Fonts import example:

```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Poppins:wght@400;600;700;800&display=swap" rel="stylesheet">
```

**Logo clearspace & minimum size**
- Keep a clearspace around the logo equal to half the badge diameter.
- Minimum display size for badge-only: 32x32px. For wordmark: 120px width.

**Do's & Don'ts**
- Do use the badge on app icons, avatars, and small placements.
- Do use wordmark on marketing headers and hero sections.
- Don't stretch or skew the logo.
- Don't change the gradient colors or rotate the badge.

**Social Media Kit**
- `social-media/profile-template.svg` — circular profile image template (logo centered on brand gradient).
- `social-media/cover-template.svg` — cover/banner template (hero gradient, wordmark, CTA area).

**Accessibility**
- Ensure contrast ratio for text against background meets WCAG AA — use white text on dark backgrounds and dark text on white backgrounds.

**Assets & Licensing**
- All SVGs are provided in `branding/` and are free for use within the project.

If you want, I can also export PNG/ICO assets at multiple sizes and add them to the repo — should I do that?
