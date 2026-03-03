/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-grid. Base: cards.
 * Source: https://www.astrazeneca.com/
 * Selector: .homepage-content-set.homepage-content-set--layout-four
 * Structure: Each card row = [image | text + CTA]
 * Skips c0 (CEO quote handled by columns-quote parser) and divider elements.
 * Handles: contentItemCategoryLink, statActionFlexibleBlock, linkImagePanelV2
 */
export default function parse(element, { document }) {
  const cells = [];

  // Helper: extract background-image from inline style and create img element
  function bgToImg(el) {
    if (!el) return '';
    const style = el.getAttribute('style') || '';
    const match = style.match(/background-image:\s*url\(['"]?([^'")\s]+)['"]?\)/i);
    if (match) {
      const img = document.createElement('img');
      img.src = match[1];
      img.alt = el.getAttribute('title') || el.getAttribute('alt') || '';
      return img;
    }
    return '';
  }

  // Helper: find image in an element (picture > img > background-image)
  function findImg(container) {
    if (!container) return '';
    const pic = container.querySelector('picture');
    if (pic) return pic;
    const img = container.querySelector('img');
    if (img) return img;
    const bgEl = container.querySelector('[style*="background-image"]');
    if (bgEl) return bgToImg(bgEl);
    return '';
  }

  // Get all grid blocks, skip c0 (CEO quote) and dividers
  const blocks = element.querySelectorAll('.homepage-content-set__block');
  blocks.forEach((block) => {
    const className = block.className || '';
    // Skip c0 (CEO quote - separate block) and divider
    if (className.includes('--c0') || className.includes('--divider')) return;

    // Type 1: contentItemCategoryLink - image card with CTA
    const contentItem = block.querySelector('.contentItemCategoryLink, .single-content-item');
    if (contentItem) {
      const imgWrapper = contentItem.querySelector('.single-content-item__img');
      const img = imgWrapper ? (findImg(imgWrapper) || bgToImg(imgWrapper)) : findImg(contentItem);
      const contentCell = [];

      // Title link (inside image overlay)
      const titleLink = contentItem.querySelector('.single-content-item__title a');
      if (titleLink) contentCell.push(titleLink);

      // CTA link
      const cta = contentItem.querySelector('.single-content-item__cta');
      if (cta) contentCell.push(cta);

      cells.push([img || '', contentCell.length ? contentCell : '']);
      return;
    }

    // Type 2: statActionFlexibleBlock - stats card (no image)
    const statBlock = block.querySelector('.statActionFlexibleBlock, .text-action-block--stats');
    if (statBlock) {
      const contentCell = [];
      const titleTop = statBlock.querySelector('.text-action-block__title--top');
      const number = statBlock.querySelector('.text-action-block__number');
      const titleBottom = statBlock.querySelector('.text-action-block__title--bottom');
      const cta = statBlock.querySelector('.text-action-block__cta');

      if (titleTop) contentCell.push(titleTop);
      if (number) contentCell.push(number);
      if (titleBottom) contentCell.push(titleBottom);
      if (cta) contentCell.push(cta);

      cells.push(['', contentCell]);
      return;
    }

    // Type 3: linkImagePanelV2 - sustainability/feature panel with image + title
    const linkPanel = block.querySelector('.linkImagePanelV2, .link-image-panel-v2');
    if (linkPanel) {
      const panelWrapper = linkPanel.querySelector('.link-image-panel-v2') || linkPanel;
      const img = findImg(panelWrapper) || bgToImg(panelWrapper);
      const contentCell = [];
      const titleEl = linkPanel.querySelector('.link-image-panel-v2__title, h2');
      const link = linkPanel.querySelector('a.link-image-panel-v2__slider, a');
      if (link) {
        contentCell.push(link);
      } else if (titleEl) {
        contentCell.push(titleEl);
      }

      cells.push([img || '', contentCell.length ? contentCell : '']);
      return;
    }
  });

  // Preserve any already-parsed block tables from c0 (e.g. columns-quote)
  const c0 = element.querySelector('.homepage-content-set__block--c0');
  const preservedBlocks = [];
  if (c0) {
    c0.querySelectorAll('div[class]').forEach((div) => {
      // Block tables created by WebImporter have simple class names like "columns-quote"
      if (div.querySelector('table')) {
        preservedBlocks.push(div);
      }
    });
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-grid', cells });

  // Insert preserved blocks before the cards-grid block
  if (preservedBlocks.length > 0) {
    const fragment = document.createDocumentFragment();
    preservedBlocks.forEach((b) => fragment.appendChild(b));
    element.before(fragment);
  }

  element.replaceWith(block);
}
