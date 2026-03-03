/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-mission. Base: columns.
 * Source: https://www.astrazeneca.com/
 * Selector: .parsys_column.l-two-block--padded
 * Structure: 1 row, 2 columns [heading + CTA | image]
 */
export default function parse(element, { document }) {
  // Column 1 (left): heading + CTA
  // From captured DOM: .l-two-block--padded-c0
  const leftCol = element.querySelector('.l-two-block--padded-c0');

  // Extract heading (from captured DOM: .rich-text h2)
  const heading = leftCol ? leftCol.querySelector('.rich-text h2, h2') : null;

  // Extract CTA (from captured DOM: .callToAction a.button)
  const cta = leftCol ? leftCol.querySelector('.callToAction a, a.button') : null;

  // Column 2 (right): image
  // From captured DOM: .l-two-block--padded-c1
  const rightCol = element.querySelector('.l-two-block--padded-c1');

  // Extract image (from captured DOM: .responsive-image img)
  const image = rightCol ? rightCol.querySelector('.responsive-image img, img') : null;

  // Build cells: 1 row with 2 columns
  const col1Content = [];
  if (heading) col1Content.push(heading);
  if (cta) col1Content.push(cta);

  const col2Content = [];
  if (image) col2Content.push(image);

  const cells = [
    [col1Content, col2Content],
  ];

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-mission', cells });
  element.replaceWith(block);
}
