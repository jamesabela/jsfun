/**
 * renderer.js - Dynamic Tool Card Renderer
 * Handles loading JSON data, topic switching, rendering clean cards,
 * filtering/search logic, heading anchors, and URL state synchronization.
 */

const stem = (word) => {
  return word.toLowerCase()
    .replace(/(ing|ed|s|es)$/, '')
    .replace(/(\w)\1$/, '$1'); // simplify double consonants
};

const slugifyCategory = (name) => {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

let rawResourcesData = null;
let allToolsData = [];
let defaultTopic = 'all';
let currentTopic = 'all';
let currentTag = 'all';
let currentSearch = '';
let openMode = 'all'; // 'all' | 'none' | 'only' | 'except'
let openSlugs = new Set();
let closedSlugs = new Set();
let isRendering = false;
let toggleListenerAttached = false;

function getTopicData(topic) {
  if (!rawResourcesData) return [];
  if (Array.isArray(rawResourcesData)) return rawResourcesData;
  if (rawResourcesData.byTopic) {
    if (topic === 'all') {
      return rawResourcesData.categories || Object.values(rawResourcesData.byTopic).flat();
    }
    if (rawResourcesData.byTopic[topic]) {
      return rawResourcesData.byTopic[topic];
    }
  }
  return rawResourcesData.categories || [];
}

function syncTopicButtons(topic) {
  const buttons = document.querySelectorAll('.topic-btn, .topic-pill');
  if (!buttons.length) return;
  buttons.forEach(btn => {
    const onclickAttr = btn.getAttribute('onclick') || '';
    const match = onclickAttr.match(/switchTopic\(\s*['"]([^'"]+)['"]/);
    if (match) {
      btn.classList.toggle('active', match[1] === topic);
    }
  });
}

function syncTagButtons(tag) {
  const buttons = document.querySelectorAll('.filter-btn');
  if (!buttons.length) return;
  buttons.forEach(btn => {
    const onclickAttr = btn.getAttribute('onclick') || '';
    const match = onclickAttr.match(/filterByTag\(\s*['"]([^'"]+)['"]/);
    if (match) {
      btn.classList.toggle('active', match[1] === tag);
    } else {
      btn.classList.toggle('active', btn.textContent === tag || (tag === 'all' && btn.textContent === 'All'));
    }
  });
}

function applyUrlStateOnLoad() {
  const params = new URLSearchParams(window.location.search);

  const topicParam = params.get('topic');
  if (topicParam && rawResourcesData && rawResourcesData.byTopic) {
    if (topicParam === 'all' || rawResourcesData.byTopic[topicParam]) {
      currentTopic = topicParam;
      allToolsData = getTopicData(currentTopic);
      syncTopicButtons(currentTopic);
    }
  }

  const tagParam = params.get('tag');
  if (tagParam) {
    currentTag = tagParam;
    syncTagButtons(currentTag);
  }

  const qParam = params.get('q');
  if (qParam !== null) {
    currentSearch = qParam;
    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.value = currentSearch;
  }

  const openParam = params.get('open');
  const closedParam = params.get('closed');

  if (openParam !== null) {
    const cleaned = openParam.trim().toLowerCase();
    if (cleaned === 'none' || cleaned === '') {
      openMode = 'none';
      openSlugs = new Set();
      closedSlugs = new Set();
    } else if (cleaned === 'all') {
      openMode = 'all';
      openSlugs = new Set();
      closedSlugs = new Set();
    } else {
      openMode = 'only';
      openSlugs = new Set(cleaned.split(',').map(s => s.trim()).filter(Boolean));
      closedSlugs = new Set();
    }
  } else if (closedParam !== null) {
    const list = closedParam.trim().toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
    if (list.length > 0) {
      openMode = 'except';
      closedSlugs = new Set(list);
      openSlugs = new Set();
    }
  }

  const hashSlug = (window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
  if (hashSlug) {
    if (openMode === 'none') {
      openMode = 'only';
      openSlugs.add(hashSlug);
    } else if (openMode === 'only') {
      openSlugs.add(hashSlug);
    } else if (openMode === 'except') {
      closedSlugs.delete(hashSlug);
    }
  }

  return hashSlug || (openMode === 'only' && openSlugs.size === 1 ? Array.from(openSlugs)[0] : '');
}

function captureDomOpenState() {
  const sections = Array.from(document.querySelectorAll('#tools-container details.category-section'));
  if (!sections.length) return;

  const openList = [];
  const closedList = [];
  sections.forEach(sec => {
    const slug = sec.dataset.slug;
    if (!slug) return;
    if (sec.open) openList.push(slug);
    else closedList.push(slug);
  });

  if (closedList.length === 0) {
    openMode = 'all';
    openSlugs = new Set();
    closedSlugs = new Set();
  } else if (openList.length === 0) {
    openMode = 'none';
    openSlugs = new Set();
    closedSlugs = new Set();
  } else if (openList.length <= closedList.length) {
    openMode = 'only';
    openSlugs = new Set(openList);
    closedSlugs = new Set();
  } else {
    openMode = 'except';
    closedSlugs = new Set(closedList);
    openSlugs = new Set();
  }
}

function syncUrlFromState(activeHashSlug) {
  if (typeof window === 'undefined' || !window.history || !window.history.replaceState) return;
  try {
    const params = new URLSearchParams();

    if (currentTopic && currentTopic !== defaultTopic) {
      params.set('topic', currentTopic);
    }
    if (currentTag && currentTag !== 'all') {
      params.set('tag', currentTag);
    }
    const trimmedSearch = currentSearch.trim();
    if (trimmedSearch) {
      params.set('q', trimmedSearch);
    }

    if (!trimmedSearch) {
      if (openMode === 'none') {
        params.set('open', 'none');
      } else if (openMode === 'only' && openSlugs.size > 0) {
        params.set('open', Array.from(openSlugs).join(','));
      } else if (openMode === 'except' && closedSlugs.size > 0) {
        params.set('closed', Array.from(closedSlugs).join(','));
      }
    }

    const queryStr = params.toString();
    let hashStr = '';
    if (typeof activeHashSlug === 'string') {
      hashStr = activeHashSlug ? `#${activeHashSlug}` : '';
    } else if (openMode === 'only' && openSlugs.size === 1 && !trimmedSearch) {
      hashStr = `#${Array.from(openSlugs)[0]}`;
    }

    const newUrl = `${window.location.pathname}${queryStr ? '?' + queryStr : ''}${hashStr}`;
    window.history.replaceState(null, '', newUrl);
  } catch (_) {
    // Ignore history API restrictions (e.g., restricted file:// contexts)
  }
}

function attachCategoryToggleListener() {
  if (toggleListenerAttached) return;
  toggleListenerAttached = true;

  document.addEventListener('toggle', (e) => {
    if (isRendering) return;
    if (e.target && e.target.matches && e.target.matches('#tools-container details.category-section')) {
      captureDomOpenState();
      const toggledSlug = e.target.open ? (e.target.dataset.slug || '') : '';
      syncUrlFromState(toggledSlug);
      if (typeof updateExpandCollapseButtons === 'function') {
        updateExpandCollapseButtons();
      }
    }
  }, true);
}

async function initTools(jsonPath = 'usefulresources.json', topic = 'all') {
  defaultTopic = topic;
  currentTopic = topic;
  attachCategoryToggleListener();

  try {
    const response = await fetch(jsonPath);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    rawResourcesData = data;
    allToolsData = getTopicData(currentTopic);

    const scrollTargetSlug = applyUrlStateOnLoad();
    renderTools();

    if (scrollTargetSlug) {
      const targetEl = document.getElementById(scrollTargetSlug);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  } catch (error) {
    console.error("Error loading tools:", error);
    const container = document.getElementById('tools-container');
    if (container) {
      container.innerHTML = `
        <div style="text-align:center; padding: 3rem; color: #ef4444; background: #fee2e2; border-radius: 1rem; border: 1.5px solid #fecaca; margin: 2rem 0;">
          <p style="font-weight:700; margin-bottom: 0.5rem;">⚠️ Data Loading Error</p>
          <p style="font-size: 0.9rem; opacity: 0.8;">Could not load the tool library. Please ensure you are viewing this via a web server (e.g. GitHub Pages) and not directly from the file system.</p>
        </div>`;
    }
  }
}

function switchTopic(newTopic, btn) {
  currentTopic = newTopic;
  allToolsData = getTopicData(currentTopic);
  openMode = 'all';
  openSlugs = new Set();
  closedSlugs = new Set();

  // Update button active state
  document.querySelectorAll('.topic-btn, .topic-pill').forEach(b => b.classList.remove('active'));
  if (btn) {
    btn.classList.add('active');
  } else {
    syncTopicButtons(newTopic);
  }

  renderTools();
  syncUrlFromState('');
}

function handleSearch(val) {
  currentSearch = val;
  renderTools();
  syncUrlFromState('');
}

function filterByTag(tag, btn) {
  currentTag = tag;
  // Update button states
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) {
    btn.classList.add('active');
  } else {
    syncTagButtons(tag);
  }
  renderTools();
  syncUrlFromState('');
}

function isSectionOpen(slug) {
  if (currentSearch.trim().length > 0) return true;
  if (openMode === 'all') return true;
  if (openMode === 'none') return false;
  if (openMode === 'only') return openSlugs.has(slug);
  if (openMode === 'except') return !closedSlugs.has(slug);
  return true;
}

function renderTools() {
  const container = document.getElementById('tools-container');
  if (!container) return;

  const queryStems = currentSearch.toLowerCase()
    .split(/\s+/)
    .filter(q => q.length > 0)
    .map(q => stem(q));

  let html = '';

  allToolsData.forEach(section => {
    let visibleToolsHtml = '';
    let visibleCount = 0;

    section.tools.forEach(tool => {
      // Tag matching logic
      let tagMatch = false;
      const cardTag = tool.tag || 'All ages';

      if (currentTag === 'all' || cardTag.includes('All ages')) {
        tagMatch = true;
      } else if (currentTag === 'Primary') {
        tagMatch = cardTag.includes('EYFS') || cardTag.includes('KS1') || cardTag.includes('KS2') || cardTag.includes('Primary');
      } else if (['KS1', 'KS2', 'EYFS'].includes(currentTag)) {
        tagMatch = cardTag.includes(currentTag) || cardTag.includes('Primary');
      } else {
        tagMatch = cardTag.includes(currentTag);
      }

      // Search matching logic (fuzzy/forgiving)
      let searchMatch = true;
      if (queryStems.length > 0) {
        const title = (tool.title || '').toLowerCase();
        const desc = (tool.desc || '').toLowerCase();
        const author = (tool.author || '').toLowerCase();
        const categoryName = (section.category || '').toLowerCase();
        const content = `${title} ${desc} ${author} ${categoryName}`;
        const contentWords = content.split(/\W+/).filter(w => w.length > 0);
        const contentStems = contentWords.map(w => stem(w));

        searchMatch = queryStems.every(qStem => {
          return contentStems.some(cStem => cStem.includes(qStem) || qStem.includes(cStem)) || content.includes(qStem);
        });
      }

      if (tagMatch && searchMatch) {
        visibleCount++;
        const externalClass = tool.isExternal ? ' external' : '';
        const authorHtml = tool.author ? `<span class="card-author">by ${tool.author}</span>` : '';
        const tutorialBtn = tool.tutorialVideo ? `
          <a class="card-tutorial-btn" href="${tool.tutorialVideo}" target="_blank" rel="noopener" onclick="event.stopPropagation();" title="Watch tutorial video">
            ▶ Tutorial
          </a>` : '';

        visibleToolsHtml += `
          <div class="card${externalClass}">
            <a class="card-main-link" href="${tool.url}" target="_blank" rel="noopener" aria-label="${tool.title}"></a>
            <div class="card-title">${tool.title}</div>
            <div class="card-desc">${tool.desc}</div>
            <div class="card-footer">
              <div class="card-meta">
                <span class="card-tag">${tool.tag}</span>
                ${authorHtml}
              </div>
              ${tutorialBtn}
            </div>
          </div>`;
      }
    });

    if (visibleCount > 0) {
      const slug = slugifyCategory(section.category);
      const openAttr = isSectionOpen(slug) ? ' open' : '';
      const iconHtml = section.icon ? `<span class="icon">${section.icon}</span> ` : '';
      const sectionVideoHtml = section.tutorialVideo ? `
        <a class="section-video-btn" href="${section.tutorialVideo}" target="_blank" rel="noopener" onclick="event.stopPropagation();" title="Watch category overview">
          ▶ Overview
        </a>` : '';

      html += `
        <details id="${slug}" data-slug="${slug}"${openAttr} class="category-section">
          <summary class="section-heading">
            ${iconHtml}${section.category}
            ${sectionVideoHtml}
            <span class="chevron"></span>
          </summary>
          <div class="cards">
            ${visibleToolsHtml}
          </div>
        </details>`;
    }
  });

  isRendering = true;
  if (html === '') {
    container.innerHTML = `
      <div style="text-align:center; padding: 4rem 1rem; color: var(--muted);">
        <div style="font-size: 3rem; margin-bottom: 1rem;">🔎</div>
        <p style="font-weight: 700; color: var(--text); font-size: 1.1rem;">No matching tools found</p>
        <p style="margin-top: 0.5rem; opacity: 0.7;">Try adjusting your search or filters to find what you're looking for.</p>
      </div>`;
  } else {
    container.innerHTML = html;
  }
  // Release guard after microtask/toggle events from innerHTML settle
  setTimeout(() => { isRendering = false; }, 0);

  if (typeof updateExpandCollapseButtons === 'function') {
    updateExpandCollapseButtons();
  }
}

function setAllCategoriesOpen(open) {
  const container = document.getElementById('tools-container');
  if (!container) return;
  const sections = container.querySelectorAll('details.category-section');
  isRendering = true;
  sections.forEach(d => {
    d.open = open;
  });
  openMode = open ? 'all' : 'none';
  openSlugs = new Set();
  closedSlugs = new Set();
  setTimeout(() => { isRendering = false; }, 0);

  syncUrlFromState('');
  if (typeof updateExpandCollapseButtons === 'function') {
    updateExpandCollapseButtons();
  }
}
