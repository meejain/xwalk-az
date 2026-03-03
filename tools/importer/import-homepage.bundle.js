var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-homepage.js
  var import_homepage_exports = {};
  __export(import_homepage_exports, {
    default: () => import_homepage_default
  });

  // tools/importer/parsers/hero-corporate.js
  function parse(element, { document }) {
    const bgImage = element.querySelector(".rich-header__asset-wrapper img, :scope > img");
    const heading = element.querySelector("h1.rich-header__title, h1, h2");
    const strapline = element.querySelector(".rich-header__strapline");
    const ctaLinks = Array.from(element.querySelectorAll(".rich-header__cta a, .rich-header__cta-wrapper a"));
    const cells = [];
    if (bgImage) {
      cells.push([bgImage]);
    }
    const contentCell = [];
    if (heading) contentCell.push(heading);
    if (strapline) contentCell.push(strapline);
    contentCell.push(...ctaLinks);
    cells.push(contentCell);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-corporate", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-mission.js
  function parse2(element, { document }) {
    const leftCol = element.querySelector(".l-two-block--padded-c0");
    const heading = leftCol ? leftCol.querySelector(".rich-text h2, h2") : null;
    const cta = leftCol ? leftCol.querySelector(".callToAction a, a.button") : null;
    const rightCol = element.querySelector(".l-two-block--padded-c1");
    const image = rightCol ? rightCol.querySelector(".responsive-image img, img") : null;
    const col1Content = [];
    if (heading) col1Content.push(heading);
    if (cta) col1Content.push(cta);
    const col2Content = [];
    if (image) col2Content.push(image);
    const cells = [
      [col1Content, col2Content]
    ];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-mission", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-stories.js
  function parse3(element, { document }) {
    const cells = [];
    function bgToImg(el) {
      if (!el) return "";
      const style = el.getAttribute("style") || "";
      const match = style.match(/background-image:\s*url\(['"]?([^'")\s]+)['"]?\)/i);
      if (match) {
        const img = document.createElement("img");
        img.src = match[1];
        img.alt = el.getAttribute("title") || el.getAttribute("alt") || "";
        return img;
      }
      return "";
    }
    function findImg(container, wrapperClass) {
      if (!container) return "";
      const wrapper = wrapperClass ? container.querySelector(wrapperClass) : null;
      if (wrapper) {
        const pic2 = wrapper.querySelector("picture");
        if (pic2) return pic2;
        const img2 = wrapper.querySelector("img");
        if (img2) return img2;
        const bgImg = bgToImg(wrapper);
        if (bgImg) return bgImg;
      }
      const pic = container.querySelector("picture");
      if (pic) return pic;
      const img = container.querySelector("img");
      if (img) return img;
      const bgEl = container.querySelector('[style*="background-image"]');
      if (bgEl) return bgToImg(bgEl);
      return "";
    }
    const featureStory = element.querySelector(".homepage-hero__feature-story");
    if (featureStory) {
      const img = findImg(featureStory, ".homepage-hero__feature-img");
      const titleLink = featureStory.querySelector("p.media-text-link__header a, p.media-text-link__header");
      const category = featureStory.querySelector('.homepage-hero__feature-link--mulberry, [class*="feature-link"]');
      const contentCell = [];
      if (titleLink) contentCell.push(titleLink);
      if (category) contentCell.push(category);
      cells.push([img, contentCell]);
    }
    const trendingStories = element.querySelectorAll(".homepage-hero__trending-story");
    trendingStories.forEach((story) => {
      const img = findImg(story, ".homepage-hero__trending-img");
      const titleLink = story.querySelector("p.media-text-link__header a, p.media-text-link__header");
      const category = story.querySelector('.homepage-hero__trending-link--mulberry, [class*="trending-link"]');
      const contentCell = [];
      if (titleLink) contentCell.push(titleLink);
      if (category) contentCell.push(category);
      cells.push([img, contentCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-stories", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-quote.js
  function parse4(element, { document }) {
    const cells = [];
    const section = element.querySelector('.image-panel-feature, section[class*="image-panel-feature"]');
    let img = "";
    if (section) {
      const pic = section.querySelector(":scope > picture");
      const realImg = section.querySelector(":scope > img");
      if (pic) {
        img = pic;
      } else if (realImg) {
        img = realImg;
      } else {
        const style = section.getAttribute("style") || "";
        const match = style.match(/background-image:\s*url\(['"]?([^'")\s]+)['"]?\)/i);
        if (match) {
          img = document.createElement("img");
          img.src = match[1];
          img.alt = section.getAttribute("title") || "";
        }
      }
    }
    const contentCell = [];
    const blockquote = element.querySelector("blockquote");
    if (blockquote) {
      const quoteText = blockquote.querySelector("p");
      const cite = blockquote.querySelector("cite");
      if (quoteText) contentCell.push(quoteText);
      if (cite) contentCell.push(cite);
    }
    const cta = element.querySelector(".image-panel-feature__links a, .image-panel-feature__link--tracking");
    if (cta) contentCell.push(cta);
    cells.push([img, contentCell]);
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-quote", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-grid.js
  function parse5(element, { document }) {
    const cells = [];
    function bgToImg(el) {
      if (!el) return "";
      const style = el.getAttribute("style") || "";
      const match = style.match(/background-image:\s*url\(['"]?([^'")\s]+)['"]?\)/i);
      if (match) {
        const img = document.createElement("img");
        img.src = match[1];
        img.alt = el.getAttribute("title") || el.getAttribute("alt") || "";
        return img;
      }
      return "";
    }
    function findImg(container) {
      if (!container) return "";
      const pic = container.querySelector("picture");
      if (pic) return pic;
      const img = container.querySelector("img");
      if (img) return img;
      const bgEl = container.querySelector('[style*="background-image"]');
      if (bgEl) return bgToImg(bgEl);
      return "";
    }
    const blocks = element.querySelectorAll(".homepage-content-set__block");
    blocks.forEach((block2) => {
      const className = block2.className || "";
      if (className.includes("--c0") || className.includes("--divider")) return;
      const contentItem = block2.querySelector(".contentItemCategoryLink, .single-content-item");
      if (contentItem) {
        const imgWrapper = contentItem.querySelector(".single-content-item__img");
        const img = imgWrapper ? findImg(imgWrapper) || bgToImg(imgWrapper) : findImg(contentItem);
        const contentCell = [];
        const titleLink = contentItem.querySelector(".single-content-item__title a");
        if (titleLink) contentCell.push(titleLink);
        const cta = contentItem.querySelector(".single-content-item__cta");
        if (cta) contentCell.push(cta);
        cells.push([img || "", contentCell.length ? contentCell : ""]);
        return;
      }
      const statBlock = block2.querySelector(".statActionFlexibleBlock, .text-action-block--stats");
      if (statBlock) {
        const contentCell = [];
        const titleTop = statBlock.querySelector(".text-action-block__title--top");
        const number = statBlock.querySelector(".text-action-block__number");
        const titleBottom = statBlock.querySelector(".text-action-block__title--bottom");
        const cta = statBlock.querySelector(".text-action-block__cta");
        if (titleTop) contentCell.push(titleTop);
        if (number) contentCell.push(number);
        if (titleBottom) contentCell.push(titleBottom);
        if (cta) contentCell.push(cta);
        cells.push(["", contentCell]);
        return;
      }
      const linkPanel = block2.querySelector(".linkImagePanelV2, .link-image-panel-v2");
      if (linkPanel) {
        const panelWrapper = linkPanel.querySelector(".link-image-panel-v2") || linkPanel;
        const img = findImg(panelWrapper) || bgToImg(panelWrapper);
        const contentCell = [];
        const titleEl = linkPanel.querySelector(".link-image-panel-v2__title, h2");
        const link = linkPanel.querySelector("a.link-image-panel-v2__slider, a");
        if (link) {
          contentCell.push(link);
        } else if (titleEl) {
          contentCell.push(titleEl);
        }
        cells.push([img || "", contentCell.length ? contentCell : ""]);
        return;
      }
    });
    const c0 = element.querySelector(".homepage-content-set__block--c0");
    const preservedBlocks = [];
    if (c0) {
      c0.querySelectorAll("div[class]").forEach((div) => {
        if (div.querySelector("table")) {
          preservedBlocks.push(div);
        }
      });
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-grid", cells });
    if (preservedBlocks.length > 0) {
      const fragment = document.createDocumentFragment();
      preservedBlocks.forEach((b) => fragment.appendChild(b));
      element.before(fragment);
    }
    element.replaceWith(block);
  }

  // tools/importer/transformers/astrazeneca-cleanup.js
  var TransformHook = { beforeTransform: "beforeTransform", afterTransform: "afterTransform" };
  function transform(hookName, element, payload) {
    if (hookName === TransformHook.beforeTransform) {
      WebImporter.DOMUtils.remove(element, [
        "#CookieReportsPanel",
        ".modal-window",
        ".archive-link-popup"
      ]);
      const skipLinks = element.querySelectorAll('a[href="#main"], a[href="#navigation"], a[href="#footer"]');
      skipLinks.forEach((link) => {
        const li = link.closest("li");
        if (li) li.remove();
        else link.remove();
      });
      element.querySelectorAll("ul").forEach((ul) => {
        if (ul.children.length === 0) ul.remove();
      });
    }
    if (hookName === TransformHook.afterTransform) {
      WebImporter.DOMUtils.remove(element, [
        "nav#navigation",
        ".footer-component",
        "iframe",
        "link",
        "noscript"
      ]);
      WebImporter.DOMUtils.remove(element, [".spacer"]);
      element.querySelectorAll("*").forEach((el) => {
        el.removeAttribute("data-track");
        el.removeAttribute("onclick");
      });
    }
  }

  // tools/importer/import-homepage.js
  var parsers = {
    "hero-corporate": parse,
    "columns-mission": parse2,
    "cards-stories": parse3,
    "columns-quote": parse4,
    "cards-grid": parse5
  };
  var PAGE_TEMPLATE = {
    name: "homepage",
    description: "AstraZeneca corporate homepage with hero, featured content sections, and corporate information",
    urls: [
      "https://www.astrazeneca.com/"
    ],
    blocks: [
      {
        name: "hero-corporate",
        instances: ["section.rich-header.rich-header--hero"]
      },
      {
        name: "columns-mission",
        instances: [".parsys_column.l-two-block--padded"]
      },
      {
        name: "cards-stories",
        instances: [".homePageHeroV3.homePageHero"]
      },
      {
        name: "columns-quote",
        instances: [".imagePanelQuote.imagePanel"]
      },
      {
        name: "cards-grid",
        instances: [".homepage-content-set.homepage-content-set--layout-four"]
      }
    ],
    sections: [
      {
        id: "section-1",
        name: "Hero",
        selector: "section.rich-header.rich-header--hero",
        style: null,
        blocks: ["hero-corporate"],
        defaultContent: []
      },
      {
        id: "section-2",
        name: "Mission Statement",
        selector: ".contentWrapper:has(.parsys_column.l-two-block--padded)",
        style: null,
        blocks: ["columns-mission"],
        defaultContent: []
      },
      {
        id: "section-3",
        name: "Trending and Featured Stories",
        selector: ".homePageHeroV3.homePageHero",
        style: null,
        blocks: ["cards-stories"],
        defaultContent: []
      },
      {
        id: "section-4a",
        name: "CEO Quote",
        selector: ".imagePanelQuote.imagePanel",
        style: null,
        blocks: ["columns-quote"],
        defaultContent: []
      },
      {
        id: "section-4b",
        name: "Content Grid",
        selector: ".homepage-content-set.homepage-content-set--layout-four",
        style: null,
        blocks: ["cards-grid"],
        defaultContent: []
      }
    ]
  };
  var transformers = [
    transform
  ];
  function executeTransformers(hookName, element, payload) {
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), {
      template: PAGE_TEMPLATE
    });
    transformers.forEach((transformerFn) => {
      try {
        transformerFn.call(null, hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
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
            section: blockDef.section || null
          });
        });
      });
    });
    console.log(`Found ${pageBlocks.length} block instances on page`);
    return pageBlocks;
  }
  function toDisplayName(name) {
    return name.replace(/-/g, " ").replace(/\s(.)/g, (m) => m.toUpperCase()).replace(/^(.)/g, (m) => m.toUpperCase());
  }
  function findBlockTable(main, blockName) {
    const displayName = toDisplayName(blockName);
    const tables = main.querySelectorAll("table");
    for (const table of tables) {
      const th = table.querySelector("th");
      if (th && th.textContent.trim() === displayName) {
        return table;
      }
    }
    return null;
  }
  function flattenSections(main, document, template) {
    const { sections } = template;
    if (!sections || sections.length < 2) return;
    const flatChildren = [];
    sections.forEach((section, idx) => {
      const sectionBlocks = [];
      (section.blocks || []).forEach((blockName) => {
        const table = findBlockTable(main, blockName);
        if (table) {
          sectionBlocks.push(table);
        }
      });
      if (sectionBlocks.length > 0) {
        if (flatChildren.length > 0) {
          flatChildren.push(document.createElement("hr"));
        }
        sectionBlocks.forEach((table) => flatChildren.push(table));
        if (section.style) {
          const sectionMetadata = WebImporter.Blocks.createBlock(document, {
            name: "Section Metadata",
            cells: { style: section.style }
          });
          flatChildren.push(sectionMetadata);
        }
      }
    });
    if (flatChildren.length > 0) {
      while (main.firstChild) {
        main.removeChild(main.firstChild);
      }
      flatChildren.forEach((el) => main.appendChild(el));
      console.log(`[Flatten] Assembled ${flatChildren.length} elements in ${sections.length} sections`);
    }
  }
  var import_homepage_default = {
    transform: (payload) => {
      const { document, url, html, params } = payload;
      const main = document.body;
      executeTransformers("beforeTransform", main, payload);
      const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);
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
      executeTransformers("afterTransform", main, payload);
      flattenSections(main, document, PAGE_TEMPLATE);
      const hr = document.createElement("hr");
      main.appendChild(hr);
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      const path = WebImporter.FileUtils.sanitizePath(
        new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html$/, "")
      );
      return [{
        element: main,
        path: path || "/index",
        report: {
          title: document.title,
          template: PAGE_TEMPLATE.name,
          blocks: pageBlocks.map((b) => b.name)
        }
      }];
    }
  };
  return __toCommonJS(import_homepage_exports);
})();
