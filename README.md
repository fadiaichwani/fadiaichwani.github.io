# Portfolio website: Fadia Putri Ichwani

Static site for GitHub Pages. No build step.

## Files
- `index.html`: all content
- `style.css`: layout and print block
- `protect.js`: disables right-click, drag and Ctrl+S/Ctrl+P on images
- `images/`: low-resolution, watermarked figures only

## Publish on GitHub Pages
1. Create a public repository named `<username>.github.io` (replace `<username>` with your GitHub username).
2. Upload every file and the `images` folder to the root of the repository (Add file > Upload files).
3. Open Settings > Pages and set Source to "Deploy from a branch", branch `main`, folder `/ (root)`.
4. The site is live at `https://<username>.github.io` after a minute or two.

## Editing
Edit the text in `index.html`. To add a figure, put a watermarked, low-resolution image in `images/` and copy one `<figure>` block.
Never upload full-resolution originals or client documents: everything in a public repository can be downloaded.
