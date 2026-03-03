/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-quote. Base: columns.
 * Source: https://www.astrazeneca.com/
 * Selector: .imagePanelQuote.imagePanel
 * Structure: Single row = [background image | quote + author + CTA]
 */
export default function parse(element, { document }) {
  const cells = [];

  // Extract background image from .image-panel-feature section (inline style)
  const section = element.querySelector('.image-panel-feature, section[class*="image-panel-feature"]');
  let img = '';
  if (section) {
    // Try real img/picture first
    const pic = section.querySelector(':scope > picture');
    const realImg = section.querySelector(':scope > img');
    if (pic) {
      img = pic;
    } else if (realImg) {
      img = realImg;
    } else {
      // Live page uses CSS background-image on the section
      const style = section.getAttribute('style') || '';
      const match = style.match(/background-image:\s*url\(['"]?([^'")\s]+)['"]?\)/i);
      if (match) {
        img = document.createElement('img');
        img.src = match[1];
        img.alt = section.getAttribute('title') || '';
      }
    }
  }

  // Extract quote content
  const contentCell = [];
  const blockquote = element.querySelector('blockquote');
  if (blockquote) {
    const quoteText = blockquote.querySelector('p');
    const cite = blockquote.querySelector('cite');
    if (quoteText) contentCell.push(quoteText);
    if (cite) contentCell.push(cite);
  }

  // Extract CTA link
  const cta = element.querySelector('.image-panel-feature__links a, .image-panel-feature__link--tracking');
  if (cta) contentCell.push(cta);

  cells.push([img, contentCell]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-quote', cells });
  element.replaceWith(block);
}
