/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-stories. Base: cards.
 * Source: https://www.astrazeneca.com/
 * Selector: .homePageHeroV3.homePageHero
 * Structure: Each card row = [image | heading + category + link]
 */
export default function parse(element, { document }) {
  const cells = [];

  // Helper: extract background-image URL from inline style and create img element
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

  // Helper: find image (picture > img > background-image on wrapper)
  function findImg(container, wrapperClass) {
    if (!container) return '';
    const wrapper = wrapperClass ? container.querySelector(wrapperClass) : null;
    if (wrapper) {
      const pic = wrapper.querySelector('picture');
      if (pic) return pic;
      const img = wrapper.querySelector('img');
      if (img) return img;
      // Live page uses CSS background-image on the wrapper div
      const bgImg = bgToImg(wrapper);
      if (bgImg) return bgImg;
    }
    // Fallback: any picture or img in container
    const pic = container.querySelector('picture');
    if (pic) return pic;
    const img = container.querySelector('img');
    if (img) return img;
    // Fallback: background-image on any child with style
    const bgEl = container.querySelector('[style*="background-image"]');
    if (bgEl) return bgToImg(bgEl);
    return '';
  }

  // Featured story (from captured DOM: .homepage-hero__feature-story)
  const featureStory = element.querySelector('.homepage-hero__feature-story');
  if (featureStory) {
    const img = findImg(featureStory, '.homepage-hero__feature-img');
    const titleLink = featureStory.querySelector('p.media-text-link__header a, p.media-text-link__header');
    const category = featureStory.querySelector('.homepage-hero__feature-link--mulberry, [class*="feature-link"]');

    const contentCell = [];
    if (titleLink) contentCell.push(titleLink);
    if (category) contentCell.push(category);

    cells.push([img, contentCell]);
  }

  // Trending stories (from captured DOM: .homepage-hero__trending-story)
  const trendingStories = element.querySelectorAll('.homepage-hero__trending-story');
  trendingStories.forEach((story) => {
    const img = findImg(story, '.homepage-hero__trending-img');
    const titleLink = story.querySelector('p.media-text-link__header a, p.media-text-link__header');
    const category = story.querySelector('.homepage-hero__trending-link--mulberry, [class*="trending-link"]');

    const contentCell = [];
    if (titleLink) contentCell.push(titleLink);
    if (category) contentCell.push(category);

    cells.push([img, contentCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-stories', cells });
  element.replaceWith(block);
}
