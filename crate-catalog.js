import { getAccount, getCrateInventory, setDevCrateScenario } from './account.js';
import { BOX_ID, BOX_PRICE, NATAL_BOX_ID, lootCollection } from './shared/lootbox.js';
import { lootLook } from './loot-rarity.js';
import { createWeaponViewer } from './weapon-thumbs.js';

const collections = [
  {
    ...lootCollection(BOX_ID),
    description: 'A coleção que deu início à colheita, com pinturas de armas, facas e luvas da fazenda.',
    image: 'assets/menu/caixote-primeira-safra.webp',
    colors: { accent: '#537228', glow: '#e8a449' },
  },
  {
    ...lootCollection(NATAL_BOX_ID),
    description: 'Armas enfeitadas, Canhão do Barril, Noel, Duende, Trenó, Estrela de Belém, Neve Simples, Lareira, Bengalas Doces com morte em doces de Natal e as douradas do trenó.',
    image: 'assets/menu/caixote-natal.webp', colors: { accent: '#a3292c', glow: '#e5c36d' },
  },
];

const $ = id => document.getElementById(id);
const formatChance = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 3 });
let selected = collections[0];
let displayed;
let prizeCards = [];
let owned = new Set();
let thumbnailObserver;
export const selectedCrate = () => selected;

function fitPrizeRegion() {
  const panel = $('closetPanel');
  const details = $('crateDetails');
  const region = $('cratePrizeRegion');
  if (!region.getClientRects().length) return;

  const panelStyle = getComputedStyle(panel);
  const regionRect = region.getBoundingClientRect();
  const regionTop = regionRect.top - panel.getBoundingClientRect().top + panel.scrollTop;
  const bottomSpace = details.getBoundingClientRect().bottom - regionRect.bottom
    + parseFloat(panelStyle.paddingBottom) + parseFloat(panelStyle.borderBottomWidth) + 1;
  const available = parseFloat(panelStyle.maxHeight) - regionTop - bottomSpace;
  region.style.setProperty('--crate-prize-height', `${Math.max(140, Math.floor(available))}px`);
}

function renderFilter() {
  const filter = $('crateFilter').value;
  let visible = 0;
  for (const { item, card, badge } of prizeCards) {
    const has = owned.has(item.id);
    badge.hidden = !has;
    card.hidden = filter !== 'all' && (filter === 'owned' ? !has : has);
    if (!card.hidden) visible++;
  }
  const empty = $('crateEmpty');
  empty.classList.toggle('hidden', visible > 0);
  if (!visible) empty.textContent = selected.upcoming
    ? 'Os itens deste caixote serão revelados em breve.'
    : filter === 'owned'
    ? 'Você ainda não tem skins desta coleção.'
    : 'Você já adquiriu todas as skins desta coleção.';
}

function showCollection() {
  displayed = selected;
  const { name, description, image, colors, prizes, odds, upcoming } = selected;
  const details = $('crateDetails');
  details.style.setProperty('--crate-tint', colors.accent);
  details.style.setProperty('--crate-glow', colors.glow);
  $('crateTitle').textContent = name;
  $('crateDescription').textContent = description;
  $('crateImage').src = image;
  $('cratePrizeCount').textContent = `(${prizes.length} itens)`;
  $('cratePrizeRegion').scrollTop = 0;

  thumbnailObserver.disconnect();
  const grid = $('cratePrizes');
  grid.replaceChildren();
  const poolSizes = new Map();
  for (const item of prizes) poolSizes.set(item.weight, (poolSizes.get(item.weight) || 0) + 1);
  // O sorteio escolhe a faixa e dá a mesma chance a cada item nela.
  const chanceByWeight = new Map(odds.map(({ weight, bp }) => [weight, bp / 10000 / (poolSizes.get(weight) || 1)]));
  prizeCards = prizes.slice().sort((a, b) => a.weight - b.weight).map(item => {
    const rarity = lootLook(item);
    const chance = formatChance.format(chanceByWeight.get(item.weight) ?? 0);
    const card = document.createElement('li');
    card.dataset.prize = item.id;
    card.dataset.tier = rarity.id;
    card.style.setProperty('--crate-prize-color', rarity.hex);
    card.innerHTML = '<button type="button" class="crate-prize crate-inspect" aria-haspopup="dialog">'
      + '<span class="crate-prize-art"><img alt="" decoding="async" width="150" height="64"><span hidden>Imagem indisponível</span></span>'
      + '<strong class="crate-prize-name"></strong><span class="crate-prize-meta"><span class="crate-prize-tier"></span>'
      + '<span class="crate-prize-chance"></span><span class="crate-owned" hidden>✓ Já tenho</span></span></button>';
    card.querySelector('.crate-prize-name').textContent = item.name;
    card.querySelector('.crate-prize-chance').textContent = `Chance ${chance}`;
    const rarityText = `Raridade ${rarity.label.toLowerCase()}`;
    card.querySelector('.crate-prize-tier').textContent = rarityText;
    card.title = item.line ? `${rarityText}\n${item.line}` : rarityText;
    grid.appendChild(card);
    thumbnailObserver.observe(card);
    return { item, card, badge: card.querySelector('.crate-owned') };
  });
}

export function renderCrateCatalog() {
  const account = getAccount();
  const { boxes, items, scenario } = getCrateInventory();
  const isDev = !!scenario;
  owned = new Set(items);
  if (selected !== displayed) showCollection();

  const buttons = $('crateCollections').children;
  collections.forEach((collection, index) => {
    buttons[index].setAttribute('aria-pressed', String(collection === selected));
  });
  const count = selected.prizes.filter(item => owned.has(item.id)).length;
  const total = selected.prizes.length;
  $('crateProgressText').textContent = selected.upcoming ? `${total} skins no caixote · abertura em breve` : `${count} de ${total} skins adquiridas`;
  $('crateProgress').max = total || 1;
  $('crateProgress').value = count;
  $('cratePercent').textContent = `${total ? Math.round(count * 100 / total) : 0}%`;
  $('crateProgress').parentElement.hidden = !!selected.upcoming;
  $('crateFilterLabel').hidden = !!selected.upcoming;
  $('crateWheelToggle').hidden = !!selected.upcoming;
  renderFilter();
  $('crateBalance').textContent = `${boxes} ${boxes === 1 ? 'caixote' : 'caixotes'}`;
  const open = $('closetOpenBox');
  open.disabled = selected.upcoming || boxes < 1;
  $('crateOpenLabel').textContent = selected.upcoming ? 'Em breve' : boxes > 0 ? 'Abrir 1 caixote' : 'Sem caixotes para abrir';
  $('crateDev').classList.toggle('hidden', !isDev);
  $('crateOnlineExtras').classList.toggle('hidden', isDev);
  const buy = $('closetBuyBox');
  buy.classList.toggle('hidden', isDev);
  if (isDev) {
    $('crateScenario').value = scenario;
    return;
  }
  const coins = account.coins | 0;
  const bought = !!account.boxBought;
  buy.disabled = selected.upcoming || bought || coins < BOX_PRICE;
  buy.textContent = selected.upcoming ? 'Caixote de Natal em breve' : bought ? 'Caixote de hoje já comprado'
    : coins >= BOX_PRICE ? `Comprar 1 caixote · ${BOX_PRICE} Docoins` : `Faltam ${BOX_PRICE - coins} Docoins`;
}

export function initCrateCatalog(thumbOf, onChange, modelOf) {
  const shelf = $('crateCollections');
  const preview = $('cratePreview');
  const stage = $('cratePreviewStage');
  const hint = $('cratePreviewHint');
  const image = $('cratePreviewImage');
  let viewer;
  preview.addEventListener('keydown', event => event.stopPropagation());
  preview.addEventListener('close', () => {
    if (preview.open) return;
    viewer?.clear();
    image.removeAttribute('src');
  });
  $('cratePrizes').addEventListener('click', event => {
    const card = event.target.closest('.crate-inspect')?.parentElement;
    const item = selected.prizes.find(prize => prize.id === card?.dataset.prize);
    if (!item || preview.open) return;
    const rarity = lootLook(item);
    preview.style.setProperty('--crate-prize-color', rarity.hex);
    $('cratePreviewTitle').textContent = item.name;
    $('cratePreviewRarity').textContent = rarity.label;
    image.hidden = true;
    preview.showModal();
    try {
      const { model, prepare } = modelOf(item);
      if (!model) throw new Error('Modelo indisponível');
      viewer ??= createWeaponViewer();
      viewer.show(stage, model, 0, prepare);
      stage.querySelector('canvas').setAttribute('aria-label', `Prévia 3D de ${item.name}. Use as setas para girar.`);
      hint.textContent = 'Arraste para girar ou use as setas com a prévia em foco.';
    } catch {
      viewer?.clear();
      const thumbnail = card.querySelector('img').getAttribute('src') || thumbOf(item);
      if (thumbnail) image.src = thumbnail;
      image.hidden = !thumbnail;
      hint.textContent = 'Prévia 3D indisponível neste dispositivo.';
    }
  });
  const activate = collection => {
    if (selected === collection) return;
    selected = collection;
    onChange();
  };
  collections.forEach(collection => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'crate-collection';
    button.dataset.collection = collection.id;
    button.innerHTML = '<span class="crate-collection-art"><img alt="" width="78" height="58"></span><strong></strong>'
      + (collection.upcoming ? '<small class="crate-upcoming">Em breve</small>' : '');
    button.querySelector('img').src = collection.image;
    button.querySelector('strong').textContent = collection.name;
    button.style.setProperty('--crate-tint', collection.colors.accent);
    button.addEventListener('click', () => activate(collection));
    shelf.appendChild(button);
  });
  shelf.addEventListener('keydown', event => {
    const index = collections.findIndex(collection => collection.id === event.target.dataset.collection);
    if (index < 0) return;
    const last = collections.length - 1;
    const next = {
      ArrowUp: Math.max(0, index - 1), ArrowDown: Math.min(last, index + 1), Home: 0, End: last,
    }[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    shelf.children[next].focus();
    activate(collections[next]);
  });
  $('crateFilter').addEventListener('change', () => {
    $('cratePrizeRegion').scrollTop = 0;
    renderFilter();
  });
  $('cratePrice').textContent = BOX_PRICE;
  $('crateScenario').addEventListener('change', event => {
    setDevCrateScenario(event.target.value);
    onChange();
  });

  thumbnailObserver = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !target.isConnected || !target.getClientRects().length) continue;
      thumbnailObserver.unobserve(target);
      const item = selected.prizes.find(prize => prize.id === target.dataset.prize);
      const img = target.querySelector('img');
      const unavailable = () => {
        img.hidden = true;
        img.nextElementSibling.hidden = false;
      };
      const url = thumbOf(item);
      if (!url) { unavailable(); continue; }
      img.addEventListener('error', unavailable, { once: true });
      img.src = url;
    }
  }, { root: $('cratePrizeRegion'), rootMargin: '40px 0px' });

  let resizeFrame = 0;
  const resizePrizes = () => {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      fitPrizeRegion();
    });
  };
  const observer = new ResizeObserver(resizePrizes);
  const layoutElements = $('closetPanel').querySelectorAll('h2, .otabs, .crate-shelf, .crate-hero, .crate-prize-header, .crate-open, #crateStatus, #crateWheelSelection');
  layoutElements.forEach(element => observer.observe(element));
  window.addEventListener('resize', resizePrizes);
}
