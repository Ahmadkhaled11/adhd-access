# ADHD Access

Small, dependency-free accessibility primitives for ADHD-friendly reading.

This repo publishes the toolkit as npm packages and keeps the browser extension in a separate repo:

- Toolkit: `adhd-access`
- Extension: `adhd-access-extention`

## Packages

- `@adhd-access/core` - bionic text transformation.
- `@adhd-access/dom` - reversible page text conversion.
- `@adhd-access/focus` - reading ruler and basic reader mode.
- `@adhd-access/toolkit` - convenience bundle for apps and script tags.

## Install

```bash
npm install @adhd-access/toolkit
```

```ts
import { createBionicController, createReadingRuler } from '@adhd-access/toolkit';

const bionic = createBionicController(document.body);
const ruler = createReadingRuler();

bionic.enable();
ruler.enable();
```

## Script Tag

After publishing, the toolkit can be used from a browser bundle:

```html
<script src="https://unpkg.com/@adhd-access/toolkit/dist/browser/browser.global.js"></script>
<script>
  const controller = window.ADHDAccess.createBionicController(document.body);
  controller.enable();
</script>
```

## Development

```bash
npm install
npm run type-check
npm run test
npm run build
npm run dev
```

## License

Apache-2.0
