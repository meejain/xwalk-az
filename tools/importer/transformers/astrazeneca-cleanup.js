/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: AstraZeneca cleanup.
 * Selectors from captured DOM of https://www.astrazeneca.com/
 */
const TransformHook = { beforeTransform: 'beforeTransform', afterTransform: 'afterTransform' };

export default function transform(hookName, element, payload) {
  if (hookName === TransformHook.beforeTransform) {
    // Cookie consent panel (from captured DOM: #CookieReportsPanel)
    // Modal dialogs (from captured DOM: .modal-window)
    // Archive link popup (from captured DOM: .archive-link-popup)
    WebImporter.DOMUtils.remove(element, [
      '#CookieReportsPanel',
      '.modal-window',
      '.archive-link-popup',
    ]);

    // Remove skip-to navigation links
    const skipLinks = element.querySelectorAll('a[href="#main"], a[href="#navigation"], a[href="#footer"]');
    skipLinks.forEach((link) => {
      const li = link.closest('li');
      if (li) li.remove();
      else link.remove();
    });
    // Remove empty skip-link lists
    element.querySelectorAll('ul').forEach((ul) => {
      if (ul.children.length === 0) ul.remove();
    });
  }

  if (hookName === TransformHook.afterTransform) {
    // Navigation header (from captured DOM: nav#navigation)
    // Footer (from captured DOM: .footer-component)
    // Safe elements to remove
    WebImporter.DOMUtils.remove(element, [
      'nav#navigation',
      '.footer-component',
      'iframe',
      'link',
      'noscript',
    ]);

    // Remove spacer elements (from captured DOM: .spacer)
    WebImporter.DOMUtils.remove(element, ['.spacer']);

    // Remove tracking/data attributes
    element.querySelectorAll('*').forEach((el) => {
      el.removeAttribute('data-track');
      el.removeAttribute('onclick');
    });
  }
}
