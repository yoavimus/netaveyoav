async function loadCatalog() {
  const res = await fetch('/catalog.json', { cache: 'no-cache' });
  const data = await res.json();
  renderCatalog(data);
  preloadImages(data);
}

function preloadImages(data) {
  const shortMap = Object.fromEntries(data.styles.map(s => [s.id, s.short]));
  data.designs.forEach(design => {
    design.styles.forEach(style => {
      style.colors.forEach(color => {
        imagesFor(style, color).forEach(suffix => {
          new Image().src = getImagePath(design.id, shortMap[style.id], color, suffix);
        });
      });
    });
  });
}

// Suffixes like ["front","back"], or [null] for a single image; a color can override its style's list
function imagesFor(style, colorId) {
  return style.color_images?.[colorId] || style.images || [null];
}

function getImagePath(designId, styleShort, colorId, suffix) {
  const base = `${designId}_${styleShort}_${colorId}`;
  const filename = suffix ? `${base}_${suffix}.jpg` : `${base}.jpg`;
  // ?v=2 bypasses copies cached before the server sent no-cache
  return `/static/images/${designId}/${filename}?v=2`;
}

function renderCatalog(data) {
  const catalog = document.getElementById('catalog');
  catalog.innerHTML = '';

  const styleMap = Object.fromEntries(data.styles.map(s => [s.id, s.label]));
  const styleShortMap = Object.fromEntries(data.styles.map(s => [s.id, s.short]));
  const colorMap = Object.fromEntries(data.colors.map(c => [c.id, c]));

  data.designs.forEach(design => {
    const card = document.createElement('div');
    card.className = 'bg-white rounded-xl shadow-sm border border-stone-100 overflow-hidden flex flex-col';

    // State
    let selectedStyle = design.styles[0].id;
    let selectedColor = getColorIds(design.styles[0].colors)[0];
    const sizes = design.sizes || data.sizes;
    let selectedSize = sizes[0];
    let imageIndex = 0;
    let rotationTimer = null;

    function getColorIds(colors) {
      return colors.map(c => typeof c === 'string' ? c : c.id);
    }

    function colorsForStyle(styleId) {
      return design.styles.find(s => s.id === styleId)?.colors || [];
    }

    function currentImages() {
      return imagesFor(design.styles.find(s => s.id === selectedStyle), selectedColor);
    }

    function buildImageEl() {
      const images = currentImages();
      const suffix = images[imageIndex];
      const src = getImagePath(design.id, styleShortMap[selectedStyle], selectedColor, suffix);
      const img = document.createElement('img');
      img.src = src;
      img.alt = `${design.name} - ${styleMap[selectedStyle]} in ${colorMap[selectedColor]?.label}`;
      img.className = 'product-image';
      if (images.length > 1) img.style.cursor = 'pointer';
      img.addEventListener('click', () => {
        if (currentImages().length <= 1) return;
        imageIndex = (imageIndex + 1) % currentImages().length;
        refreshImage();
        restartTimer();
      });
      img.onerror = () => {
        const ph = document.createElement('div');
        ph.className = 'img-placeholder';
        ph.textContent = src.replace('/static/images/', '');
        img.replaceWith(ph);
      };
      return img;
    }

    function refreshImage() {
      const current = imageContainer.querySelector('.product-image, .img-placeholder');
      const next = buildImageEl();
      if (current) current.replaceWith(next);
      else imageContainer.appendChild(next);
      updateDots();
    }

    function updateDots() {
      const images = currentImages();
      dotsWrap.innerHTML = '';
      if (images.length <= 1) return;
      images.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'w-2 h-2 rounded-full transition-colors ' +
          (i === imageIndex ? 'bg-stone-700' : 'bg-stone-300');
        dot.addEventListener('click', () => {
          imageIndex = i;
          refreshImage();
          restartTimer();
        });
        dotsWrap.appendChild(dot);
      });
    }

    function restartTimer() {
      clearInterval(rotationTimer);
      if (currentImages().length <= 1) return;
      rotationTimer = setInterval(() => {
        imageIndex = (imageIndex + 1) % currentImages().length;
        refreshImage();
      }, 5000);
    }

    function onSelectionChange() {
      imageIndex = 0;
      refreshImage();
      restartTimer();
    }

    // Image area
    const imgWrap = document.createElement('div');
    imgWrap.className = 'p-4 pb-2';

    const imageContainer = document.createElement('div');
    imageContainer.appendChild(buildImageEl());
    imgWrap.appendChild(imageContainer);

    const dotsWrap = document.createElement('div');
    dotsWrap.className = 'flex justify-center gap-1.5 mt-2';
    updateDots();
    imgWrap.appendChild(dotsWrap);

    card.appendChild(imgWrap);
    restartTimer();

    // Info
    const info = document.createElement('div');
    info.className = 'px-4 pb-4 flex flex-col gap-3 flex-1';

    // Name
    const name = document.createElement('h2');
    name.className = 'font-semibold text-base';
    name.dir = 'rtl';
    name.textContent = design.name_he || design.name;
    if (design.kids) {
      const tag = document.createElement('span');
      tag.className = 'mr-2 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-medium';
      tag.textContent = 'ילדים';
      name.append(' ', tag);
    }
    info.appendChild(name);

    // Price
    const price = document.createElement('p');
    price.dir = 'rtl';
    function updatePrice() {
      const style = data.styles.find(s => s.id === selectedStyle);
      price.innerHTML = `<strong class="text-lg">₪${style.price}</strong> <s class="text-sm text-stone-500">₪${style.full_price}</s>`;
    }
    updatePrice();
    info.appendChild(price);

    // Style selector
    const styleWrap = document.createElement('div');
    styleWrap.className = 'flex flex-wrap gap-2';
    design.styles.forEach(style => {
      const btn = document.createElement('button');
      btn.className = 'style-btn' + (style.id === selectedStyle ? ' selected' : '');
      btn.textContent = styleMap[style.id] || style.id;
      btn.addEventListener('click', () => {
        selectedStyle = style.id;
        styleWrap.querySelectorAll('.style-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');

        const available = getColorIds(colorsForStyle(selectedStyle));
        if (!available.includes(selectedColor)) {
          selectedColor = available[0];
        }
        updatePrice();
        buildColorSwatches();
        onSelectionChange();
      });
      styleWrap.appendChild(btn);
    });
    info.appendChild(styleWrap);

    // Color selector
    const colorWrap = document.createElement('div');
    colorWrap.className = 'flex flex-wrap gap-2 items-center';

    function buildColorSwatches() {
      colorWrap.innerHTML = '';
      const colorLabel = document.createElement('span');
      colorLabel.className = 'text-xs text-stone-400 mr-1';
      colorLabel.textContent = colorMap[selectedColor]?.label || selectedColor;
      colorWrap.appendChild(colorLabel);

      getColorIds(colorsForStyle(selectedStyle)).forEach(colorId => {
        const color = colorMap[colorId];
        if (!color) return;
        const swatch = document.createElement('button');
        swatch.className = 'color-swatch' + (colorId === selectedColor ? ' selected' : '');
        swatch.setAttribute('data-color', colorId);
        swatch.style.background = color.hex;
        swatch.title = color.label;
        swatch.addEventListener('click', () => {
          selectedColor = colorId;
          colorLabel.textContent = color.label;
          colorWrap.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
          swatch.classList.add('selected');
          onSelectionChange();
        });
        colorWrap.appendChild(swatch);
      });
    }

    buildColorSwatches();
    info.appendChild(colorWrap);

    // Size selector
    const sizeWrap = document.createElement('div');
    sizeWrap.className = 'flex flex-wrap gap-2';
    sizes.forEach(size => {
      const btn = document.createElement('button');
      btn.className = 'style-btn' + (size === selectedSize ? ' selected' : '');
      btn.textContent = size;
      btn.addEventListener('click', () => {
        selectedSize = size;
        sizeWrap.querySelectorAll('.style-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
      sizeWrap.appendChild(btn);
    });
    info.appendChild(sizeWrap);

    card.appendChild(info);
    catalog.appendChild(card);
  });
}

loadCatalog();
