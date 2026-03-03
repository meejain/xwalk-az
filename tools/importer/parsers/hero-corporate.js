/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-corporate. Base: hero.
 * Source: https://www.astrazeneca.com/
 * Selector: section.rich-header.rich-header--hero
 * Structure: Row 1 = background image, Row 2 = heading + subtitle + CTA
 */
export default function parse(element, { document }) {
  // Extract background image (from captured DOM: .rich-header__asset-wrapper img, or direct child img)
  const bgImage = element.querySelector('.rich-header__asset-wrapper img, :scope > img');

  // Extract heading (from captured DOM: h1.rich-header__title)
  const heading = element.querySelector('h1.rich-header__title, h1, h2');

  // Extract subtitle/strapline (from captured DOM: .rich-header__strapline)
  const strapline = element.querySelector('.rich-header__strapline');

  // Extract CTA links (from captured DOM: .rich-header__cta a.button)
  const ctaLinks = Array.from(element.querySelectorAll('.rich-header__cta a, .rich-header__cta-wrapper a'));

  const cells = [];

  // Row 1: Background image (optional per block library)
  if (bgImage) {
    cells.push([bgImage]);
  }

  // Row 2: Heading + subtitle + CTA (content cell)
  const contentCell = [];
  if (heading) contentCell.push(heading);
  if (strapline) contentCell.push(strapline);
  contentCell.push(...ctaLinks);
  cells.push(contentCell);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-corporate', cells });
  element.replaceWith(block);
}
