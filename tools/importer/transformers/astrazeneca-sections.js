/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: AstraZeneca sections.
 * Adds section breaks (<hr>) between sections based on template sections.
 * Runs in afterTransform only.
 */
const TransformHook = { beforeTransform: 'beforeTransform', afterTransform: 'afterTransform' };

export default function transform(hookName, element, payload) {
  if (hookName === TransformHook.afterTransform) {
    const { template } = payload;
    if (!template || !template.sections || template.sections.length < 2) return;

    // Process sections in reverse order to avoid DOM position shifts
    const sections = [...template.sections].reverse();

    sections.forEach((section) => {
      // Try selector (string or array of selectors)
      let sectionEl = null;
      const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
      for (const sel of selectors) {
        try {
          sectionEl = element.querySelector(sel);
        } catch (e) { /* invalid selector after DOM changes */ }
        if (sectionEl) break;
      }
      // Fallback: after block parsing, original elements are replaced by block tables
      // WebImporter.Blocks.createBlock() creates <table> elements with block name as class
      // Use tag-agnostic selector to match both <table> and <div> elements
      if (!sectionEl && section.blocks && section.blocks.length > 0) {
        for (const blockName of section.blocks) {
          sectionEl = element.querySelector(`.${blockName}`);
          if (sectionEl) break;
        }
      }
      if (!sectionEl) return;

      // Add section-metadata block if section has a style
      if (section.style) {
        const sectionMetadata = WebImporter.Blocks.createBlock(document, {
          name: 'Section Metadata',
          cells: { style: section.style },
        });
        sectionEl.after(sectionMetadata);
      }

      // Add <hr> before non-first sections (when there is content before it)
      if (section.id !== template.sections[0].id) {
        const hr = document.createElement('hr');
        sectionEl.before(hr);
      }
    });
  }
}
