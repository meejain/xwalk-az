/* eslint-disable */
/* global WebImporter */

// PARSER IMPORTS
import heroCorporateParser from './parsers/hero-corporate.js';
import columnsMissionParser from './parsers/columns-mission.js';
import cardsStoriesParser from './parsers/cards-stories.js';
import columnsQuoteParser from './parsers/columns-quote.js';
import cardsGridParser from './parsers/cards-grid.js';

// TRANSFORMER IMPORTS
import astrazenecaCleanupTransformer from './transformers/astrazeneca-cleanup.js';

// PARSER REGISTRY
const parsers = {
  'hero-corporate': heroCorporateParser,
  'columns-mission': columnsMissionParser,
  'cards-stories': cardsStoriesParser,
  'columns-quote': columnsQuoteParser,
  'cards-grid': cardsGridParser,
};

// PAGE TEMPLATE CONFIGURATION
const PAGE_TEMPLATE = {
  name: 'homepage',
  description: 'AstraZeneca corporate homepage with hero, featured content sections, and corporate information',
  urls: [
    'https://www.astrazeneca.com/'
  ],
  blocks: [
    {
      name: 'hero-corporate',
      instances: ['section.rich-header.rich-header--hero']
    },
    {
      name: 'columns-mission',
      instances: ['.parsys_column.l-two-block--padded']
    },
    {
      name: 'cards-stories',
      instances: ['.homePageHeroV3.homePageHero']
    },
    {
      name: 'columns-quote',
      instances: ['.imagePanelQuote.imagePanel']
    },
    {
      name: 'cards-grid',
      instances: ['.homepage-content-set.homepage-content-set--layout-four']
    }
  ],
  sections: [
    {
      id: 'section-1',
      name: 'Hero',
      selector: 'section.rich-header.rich-header--hero',
      style: null,
      blocks: ['hero-corporate'],
      defaultContent: []
    },
    {
      id: 'section-2',
      name: 'Mission Statement',
      selector: '.contentWrapper:has(.parsys_column.l-two-block--padded)',
      style: null,
      blocks: ['columns-mission'],
      defaultContent: []
    },
    {
      id: 'section-3',
      name: 'Trending and Featured Stories',
      selector: '.homePageHeroV3.homePageHero',
      style: null,
      blocks: ['cards-stories'],
      defaultContent: []
    },
    {
      id: 'section-4a',
      name: 'CEO Quote',
      selector: '.imagePanelQuote.imagePanel',
      style: null,
      blocks: ['columns-quote'],
      defaultContent: []
    },
    {
      id: 'section-4b',
      name: 'Content Grid',
      selector: '.homepage-content-set.homepage-content-set--layout-four',
      style: null,
      blocks: ['cards-grid'],
      defaultContent: []
    }
  ]
};

// TRANSFORMER REGISTRY (cleanup only; section breaks handled in flatten step)
const transformers = [
  astrazenecaCleanupTransformer,
];

/**
 * Execute all page transformers for a specific hook
 */
function executeTransformers(hookName, element, payload) {
  const enhancedPayload = {
    ...payload,
    template: PAGE_TEMPLATE
  };

  transformers.forEach((transformerFn) => {
    try {
      transformerFn.call(null, hookName, element, enhancedPayload);
    } catch (e) {
      console.error(`Transformer failed at ${hookName}:`, e);
    }
  });
}

/**
 * Find all blocks on the page based on the embedded template configuration
 */
function findBlocksOnPage(document, template) {
  const pageBlocks = [];

  template.blocks.forEach((blockDef) => {
    blockDef.instances.forEach((selector) => {
      const elements = document.querySelectorAll(selector);
      if (elements.length === 0) {
        console.warn(`Block "${blockDef.name}" selector not found: ${selector}`);
      }
      elements.forEach((element) => {
        pageBlocks.push({
          name: blockDef.name,
          selector,
          element,
          section: blockDef.section || null,
        });
      });
    });
  });

  console.log(`Found ${pageBlocks.length} block instances on page`);
  return pageBlocks;
}

/**
 * Convert kebab-case block name to display name.
 * Matches WebImporter.Blocks.computeBlockName: hero-corporate → Hero Corporate
 */
function toDisplayName(name) {
  return name
    .replace(/-/g, ' ')
    .replace(/\s(.)/g, (m) => m.toUpperCase())
    .replace(/^(.)/g, (m) => m.toUpperCase());
}

/**
 * Find a block table in the DOM by matching its <th> header text.
 * WebImporter.Blocks.createBlock() stores the display name in the first <th>.
 */
function findBlockTable(main, blockName) {
  const displayName = toDisplayName(blockName);
  const tables = main.querySelectorAll('table');
  for (const table of tables) {
    const th = table.querySelector('th');
    if (th && th.textContent.trim() === displayName) {
      return table;
    }
  }
  return null;
}

/**
 * Flatten block tables into main with <hr> section breaks between sections.
 * After parsers run, block tables are nested inside wrapper elements.
 * WebImporter requires <hr> to be direct children of main for section recognition.
 */
function flattenSections(main, document, template) {
  const { sections } = template;
  if (!sections || sections.length < 2) return;

  const flatChildren = [];

  sections.forEach((section, idx) => {
    const sectionBlocks = [];

    // Find block tables for this section
    (section.blocks || []).forEach((blockName) => {
      const table = findBlockTable(main, blockName);
      if (table) {
        sectionBlocks.push(table);
      }
    });

    // Only add section content if we found blocks for it
    if (sectionBlocks.length > 0) {
      // Add <hr> before non-first sections
      if (flatChildren.length > 0) {
        flatChildren.push(document.createElement('hr'));
      }

      sectionBlocks.forEach((table) => flatChildren.push(table));

      // Add section-metadata block if section has a style
      if (section.style) {
        const sectionMetadata = WebImporter.Blocks.createBlock(document, {
          name: 'Section Metadata',
          cells: { style: section.style },
        });
        flatChildren.push(sectionMetadata);
      }
    }
  });

  if (flatChildren.length > 0) {
    // Clear main and re-append flattened elements
    while (main.firstChild) {
      main.removeChild(main.firstChild);
    }
    flatChildren.forEach((el) => main.appendChild(el));
    console.log(`[Flatten] Assembled ${flatChildren.length} elements in ${sections.length} sections`);
  }
}

// EXPORT DEFAULT CONFIGURATION
export default {
  transform: (payload) => {
    const { document, url, html, params } = payload;

    const main = document.body;

    // 1. Execute beforeTransform transformers (initial cleanup)
    executeTransformers('beforeTransform', main, payload);

    // 2. Find blocks on page using embedded template
    const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);

    // 3. Parse each block using registered parsers
    pageBlocks.forEach((block) => {
      const parser = parsers[block.name];
      if (parser) {
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      } else {
        console.warn(`No parser found for block: ${block.name}`);
      }
    });

    // 4. Execute afterTransform transformers (final cleanup)
    executeTransformers('afterTransform', main, payload);

    // 4.5. Flatten block tables into main with <hr> section breaks.
    // createBlock() produces <table> elements with block name in <th> header,
    // not as a CSS class. We find them by header text and reassemble as direct
    // children of main with <hr> separators between template sections.
    flattenSections(main, document, PAGE_TEMPLATE);

    // 5. Apply WebImporter built-in rules
    const hr = document.createElement('hr');
    main.appendChild(hr);
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // 6. Generate sanitized path
    const path = WebImporter.FileUtils.sanitizePath(
      new URL(params.originalURL).pathname.replace(/\/$/, '').replace(/\.html$/, '')
    );

    return [{
      element: main,
      path: path || '/index',
      report: {
        title: document.title,
        template: PAGE_TEMPLATE.name,
        blocks: pageBlocks.map((b) => b.name),
      },
    }];
  },
};
