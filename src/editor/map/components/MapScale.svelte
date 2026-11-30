<!-- MapScale: visualization scale bar and pixel-value tracking -->
<script>
  import { intervalStops } from '../../../shared/sepalViz.ts';

  let { map, paneId, entry, active = false } = $props();

  // ----------------------------------------------------------------
  // STATE
  // ----------------------------------------------------------------

  let cursorTooltipText = $state('');
  let cursorTooltipX = $state(0);
  let cursorTooltipY = $state(0);
  let scaleRoot = $state(null);
  let cursorTooltip = $state(null);
  let _sampleCanvas = null;

  // ----------------------------------------------------------------
  // DERIVED
  // ----------------------------------------------------------------

  let scaleData = $derived.by(() => {
    if (!entry?.visible || !entry.visParams) {
      return null;
    }
    const vp = entry.visParams;
    const bands = vp.bands || [];
    const palette = vp.palette || null;
    const minArr = Array.isArray(vp.min) ? vp.min : [vp.min != null ? vp.min : 0];
    const maxArr = Array.isArray(vp.max) ? vp.max : [vp.max != null ? vp.max : 1];
    const isCategorical =
      (Array.isArray(vp.values) && vp.values.length > 0) ||
      (vp.type === 'intervals' && Array.isArray(vp.breaks));

    if (isCategorical) {
      return {
        type: 'categorical',
        palette: palette || [],
        labels: vp.labels || [],
        values: vp.values || [],
        breaks: vp.breaks || [],
        stops: intervalStops(vp.breaks || [], (palette || []).length),
      };
    }
    if (palette && bands.length <= 1) {
      return {
        type: 'gradient',
        rows: [
          {
            label: vp.property || bands[0] || 'b0',
            min: minArr[0],
            max: maxArr[0],
            gradient: paletteGradient(palette),
          },
        ],
      };
    }
    if (bands.length === 3) {
      const channels = ['#ff0000', '#00ff00', '#0000ff'];
      const hsvGradients = [
        'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)',
        'linear-gradient(to right, #fff, #f00)',
        'linear-gradient(to right, #000, #fff)',
      ];
      return {
        type: 'gradient',
        rows: bands.map((band, index) => ({
          label: vp.type === 'hsv' ? ['H', 'S', 'V'][index] : band || 'b' + index,
          band: vp.type === 'hsv' ? band : null,
          min: minArr[index] != null ? minArr[index] : minArr[0],
          max: maxArr[index] != null ? maxArr[index] : maxArr[0],
          gradient:
            vp.type === 'hsv'
              ? hsvGradients[index]
              : `linear-gradient(to right, #000, ${channels[index]})`,
        })),
      };
    }
    return {
      type: 'gradient',
      rows: [
        {
          label: 'b0',
          min: minArr[0],
          max: maxArr[0],
          gradient: palette ? paletteGradient(palette) : 'linear-gradient(to right, #000, #fff)',
        },
      ],
    };
  });

  // ----------------------------------------------------------------
  // EFFECTS
  // ----------------------------------------------------------------

  $effect(() => {
    const pane = map;
    const root = scaleRoot;
    const data = scaleData;
    cursorTooltipText = '';
    if (!pane || !root || !data) {
      return;
    }
    clearTracking();
    const handleMouseMove = (event) => {
      if ((!active && event.type !== 'scalepointer') || !entry?.visible) {
        return;
      }
      const bounds = root.getBoundingClientRect();
      const point = pane.latLngToContainerPoint(event.latlng);
      cursorTooltipX = Math.max(
        0,
        Math.min(
          point.x + 12,
          bounds.width - (cursorTooltip?.offsetWidth ?? 120),
        ),
      );
      cursorTooltipY = Math.max(
        0,
        Math.min(
          point.y + 12,
          bounds.height - (cursorTooltip?.offsetHeight ?? 40),
        ),
      );
      updateScaleFromMap(event.latlng, pane);
    };
    const handleMouseOut = () => clearTracking();
    pane.on('mousemove', handleMouseMove);
    pane.on('scalepointer', handleMouseMove);
    pane.on('scalepointerclear', handleMouseOut);
    pane.on('mouseout', handleMouseOut);
    pane.on('movestart zoomstart', handleMouseOut);
    return () => {
      pane.off('mousemove', handleMouseMove);
      pane.off('scalepointer', handleMouseMove);
      pane.off('scalepointerclear', handleMouseOut);
      pane.off('mouseout', handleMouseOut);
      pane.off('movestart zoomstart', handleMouseOut);
    };
  });

  // ----------------------------------------------------------------
  // HELPERS
  // ----------------------------------------------------------------

  function paletteGradient(palette) {
    if (!palette || palette.length === 0) {
      return 'linear-gradient(to right, #000, #fff)';
    }
    const colors = palette.map((color) => (color.startsWith('#') ? color : '#' + color));
    return 'linear-gradient(to right, ' + colors.join(', ') + ')';
  }

  function fmtVal(value) {
    if (value == null) {
      return '';
    }
    const number = Number(value);
    if (Number.isNaN(number)) {
      return String(value);
    }
    if (Number.isInteger(number)) {
      return String(number);
    }
    return number.toPrecision(4);
  }

  function rgbToHsv(rgba) {
    const [r, g, b] = [rgba[0], rgba[1], rgba[2]].map((channel) => channel / 255);
    const max = Math.max(r, g, b);
    const delta = max - Math.min(r, g, b);
    if (max === 0) {
      return [null, null, 0];
    }
    if (delta === 0) {
      return [null, 0, max];
    }
    let hue = 0;
    if (max === r) {
      hue = (g - b) / delta;
    } else if (max === g) {
      hue = (b - r) / delta + 2;
    } else {
      hue = (r - g) / delta + 4;
    }
    return [(hue / 6 + 1) % 1, delta / max, max];
  }

  function sampleOverlayPixel(latlng, pane) {
    if (!entry || !entry.visible) {
      return null;
    }
    const container = entry.tileLayers[paneId]?.getContainer();
    if (!container) {
      return null;
    }
    const point = pane.latLngToContainerPoint(latlng);
    const mapRect = pane.getContainer().getBoundingClientRect();
    const tiles = container.querySelectorAll('img');
    for (let tileIndex = 0; tileIndex < tiles.length; tileIndex++) {
      const tile = tiles[tileIndex];
      const rect = tile.getBoundingClientRect();
      const tileX = rect.left - mapRect.left;
      const tileY = rect.top - mapRect.top;
      if (
        point.x >= tileX &&
        point.x < tileX + rect.width &&
        point.y >= tileY &&
        point.y < tileY + rect.height
      ) {
        try {
          if (!_sampleCanvas) {
            _sampleCanvas = document.createElement('canvas');
          }
          _sampleCanvas.width = tile.naturalWidth || 256;
          _sampleCanvas.height = tile.naturalHeight || 256;
          const context = _sampleCanvas.getContext('2d');
          context.drawImage(tile, 0, 0);
          const sampleX = ((point.x - tileX) / rect.width) * _sampleCanvas.width;
          const sampleY = ((point.y - tileY) / rect.height) * _sampleCanvas.height;
          return context.getImageData(Math.floor(sampleX), Math.floor(sampleY), 1, 1).data;
        } catch (_) {
          return null;
        }
      }
    }
    return null;
  }

  function clearTracking() {
    scaleRoot?.querySelectorAll('.scale-pointer').forEach((pointer) => {
      pointer.style.display = 'none';
    });
    scaleRoot?.querySelectorAll('.scale-max').forEach((element, index) => {
      element.textContent =
        scaleData?.type === 'categorical'
          ? `${scaleData.palette.length} ${scaleData.breaks.length > 0 ? 'intervals' : 'classes'}`
          : scaleData?.rows[index]
            ? `${fmtVal(scaleData.rows[index].min)}–${fmtVal(scaleData.rows[index].max)}`
            : '';
    });
    cursorTooltipText = '';
  }

  function updateScaleFromMap(latlng, pane) {
    const rgba = sampleOverlayPixel(latlng, pane);
    if (!rgba || rgba[3] === 0) {
      clearTracking();
      return;
    }
    if (!entry || !entry.visParams) {
      return;
    }
    const vp = entry.visParams;
    const bands = vp.bands || [];
    const palette = vp.palette || null;
    const minArr = Array.isArray(vp.min) ? vp.min : [vp.min != null ? vp.min : 0];
    const maxArr = Array.isArray(vp.max) ? vp.max : [vp.max != null ? vp.max : 1];
    const isCategorical =
      (Array.isArray(vp.values) && vp.values.length > 0) ||
      (vp.type === 'intervals' && Array.isArray(vp.breaks));
    const parts = [];

    if (isCategorical && palette) {
      const label = highlightCategoryDOM(findClosestPaletteIndex(rgba, palette));
      if (label) {
        parts.push(label);
      }
      cursorTooltipText = parts.join('\n');
      return;
    }

    const rows = scaleRoot.querySelectorAll('.scale-row');
    if (palette && bands.length <= 1 && rows[0]) {
      const bestIndex = findClosestPaletteIndex(rgba, palette);
      const percent = palette.length > 1 ? bestIndex / (palette.length - 1) : 0;
      const text = setPointerDOM(rows[0], percent, minArr[0], maxArr[0]);
      if (text) {
        parts.push(text);
      }
    } else if (bands.length === 3) {
      const channelValues =
        vp.type === 'hsv' ? rgbToHsv(rgba) : [rgba[0] / 255, rgba[1] / 255, rgba[2] / 255];
      for (let index = 0; index < 3; index++) {
        if (rows[index]) {
          if (channelValues[index] == null) {
            rows[index].querySelector('.scale-pointer').style.display = 'none';
            rows[index].querySelector('.scale-max').textContent =
              `${fmtVal(minArr[index] ?? minArr[0])}–${fmtVal(maxArr[index] ?? maxArr[0])}`;
            parts.push(`${bands[index] || ['H', 'S', 'V'][index]}: unavailable`);
            continue;
          }
          const text = setPointerDOM(
            rows[index],
            channelValues[index],
            minArr[index] ?? minArr[0],
            maxArr[index] ?? maxArr[0],
          );
          if (text) {
            parts.push(`${bands[index] || ['R', 'G', 'B'][index]}: ${text}`);
          }
        }
      }
    }
    cursorTooltipText = parts.join('\n');
  }

  function findClosestPaletteIndex(rgba, palette) {
    let bestIndex = 0;
    let bestDistance = Infinity;
    for (let index = 0; index < palette.length; index++) {
      const hex = palette[index].startsWith('#') ? palette[index].slice(1) : palette[index];
      const length = hex.length === 3 ? 1 : 2;
      const red = parseInt(hex.slice(0, length).padStart(2, hex[0]), 16);
      const green = parseInt(hex.slice(length, length * 2).padStart(2, hex[length]), 16);
      const blue = parseInt(hex.slice(length * 2, length * 3).padStart(2, hex[length * 2]), 16);
      const distance = (rgba[0] - red) ** 2 + (rgba[1] - green) ** 2 + (rgba[2] - blue) ** 2;
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    }
    return bestIndex;
  }

  function setPointerDOM(row, percent, min, max) {
    const pointer = row.querySelector('.scale-pointer');
    const maxElement = row.querySelector('.scale-max');
    if (!pointer) {
      return null;
    }
    const clamped = Math.max(0, Math.min(1, percent));
    pointer.style.left = clamped * 100 + '%';
    pointer.style.display = 'block';
    const text = fmtVal(min + clamped * (max - min));
    if (maxElement) {
      maxElement.textContent = text;
    }
    return text;
  }

  function highlightCategoryDOM(index) {
    const segments = scaleRoot.querySelectorAll('.scale-cat-segment');
    const pointer = scaleRoot.querySelector('.scale-cat-pointer');
    const maxElement = scaleRoot.querySelector('.scale-bar .scale-max');
    const count = segments.length;
    if (!pointer || count === 0) {
      return null;
    }
    const segment = segments[index];
    if (!segment) {
      return null;
    }
    pointer.style.left = segment.offsetLeft + segment.offsetWidth / 2 + 'px';
    pointer.style.display = 'block';
    const label = segment.dataset.catLabel || 'Class ' + index;
    if (maxElement) {
      maxElement.textContent = label;
    }
    return label;
  }

  function handleScaleRowHover(event, min, max) {
    const wrap = event.currentTarget;
    const rect = wrap.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const pointer = wrap.querySelector('.scale-pointer');
    if (pointer) {
      pointer.style.left = percent * 100 + '%';
      pointer.style.display = 'block';
    }
    const maxElement = wrap.parentElement?.querySelector('.scale-max');
    if (maxElement) {
      maxElement.textContent = fmtVal(min + percent * (max - min));
    }
  }

  function handleScaleRowLeave(event) {
    const pointer = event.currentTarget.querySelector('.scale-pointer');
    if (pointer) {
      pointer.style.display = 'none';
    }
    clearTracking();
  }
</script>

{#if scaleData}
  <div class="map-scale" bind:this={scaleRoot}>
    <div class="scale-bar visible">
      <div class="scale-title" title={entry.name}>Map {paneId} · {entry.name}</div>
      {#if scaleData.type === 'categorical'}
        <div class="scale-row">
          <span class="scale-label"></span>
          <div class="scale-gradient-wrap scale-cat-wrap">
            {#each scaleData.palette as color, i}
              {@const catLabel =
                scaleData.breaks.length > i + 1
                  ? (scaleData.labels[i] ? scaleData.labels[i] + ' ' : '') +
                    '[' +
                    fmtVal(scaleData.breaks[i]) +
                    ', ' +
                    fmtVal(scaleData.breaks[i + 1]) +
                    ')'
                  : (scaleData.labels[i] || 'Class ' + i) +
                    (scaleData.values[i] != null ? ' (' + scaleData.values[i] + ')' : '')}
              <div
                class="scale-cat-segment"
                style="background:{color.startsWith('#') ? color : '#' + color};width:{(scaleData
                  .stops[i + 1] -
                  scaleData.stops[i]) *
                  100}%"
                data-index={i}
                data-cat-label={catLabel}
              ></div>
            {/each}
            <div class="scale-pointer scale-cat-pointer"></div>
          </div>
          <span class="scale-max"
            >{scaleData.palette.length}
            {scaleData.breaks.length > 0 ? 'intervals' : 'classes'}</span
          >
        </div>
      {:else}
        {#each scaleData.rows as row}
          <div class="scale-row">
            <span
              class="scale-label"
              title={row.band ? row.label + ' (' + row.band + ')' : row.label}>{row.label}</span
            >
            <div
              class="scale-gradient-wrap"
              role="slider"
              tabindex="0"
              aria-valuenow={row.min}
              aria-valuemin={row.min}
              aria-valuemax={row.max}
              onmousemove={(event) => handleScaleRowHover(event, row.min, row.max)}
              onmouseleave={handleScaleRowLeave}
            >
              <div class="scale-gradient" style="background:{row.gradient}"></div>
              <div class="scale-pointer"></div>
            </div>
            <span class="scale-max">{fmtVal(row.min)}–{fmtVal(row.max)}</span>
          </div>
        {/each}
      {/if}
    </div>
    {#if cursorTooltipText}
      <div
        class="cursor-value-tooltip"
        bind:this={cursorTooltip}
        style="left: {cursorTooltipX}px; top: {cursorTooltipY}px;"
      >
        {cursorTooltipText}
      </div>
    {/if}
  </div>
{/if}

<style>
  :global {
    /* ==================================================================
       MAP-LOCAL TRACK
       ================================================================== */
    .map-scale {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .scale-bar {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 1201;
      display: none;
      background: var(--vscee-color-editor-background);
      padding: var(--vscee-space-xxs) var(--vscee-space-lg);
      gap: var(--vscee-space-xs);
      flex-direction: column;
      pointer-events: auto;
    }
    .scale-title {
      font-size: var(--vscee-font-compact-xxs);
      color: var(--vscee-color-muted);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .scale-bar.visible {
      display: flex;
    }
    .scale-row {
      display: flex;
      align-items: center;
      gap: var(--vscee-space-sm);
      height: 16px;
    }
    .scale-label {
      font-size: var(--vscee-font-compact-xxs);
      color: var(--vscee-color-muted);
      width: 28px;
      flex-shrink: 0;
      text-align: right;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .scale-gradient-wrap {
      flex: 1;
      min-width: 0;
      height: 12px;
      position: relative;
      border-radius: var(--vscee-radius-sm);
      overflow: visible;
      cursor: crosshair;
    }
    .scale-gradient {
      width: 100%;
      height: 100%;
      border-radius: var(--vscee-radius-sm);
    }
    .scale-max {
      font-size: var(--vscee-font-compact-xxs);
      color: var(--vscee-color-muted);
      flex: 0 0 70px;
      width: 70px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
      text-align: right;
    }
    .scale-pointer {
      position: absolute;
      top: 0;
      width: 2px;
      height: 100%;
      background: var(--vscee-color-foreground);
      pointer-events: none;
      display: none;
      opacity: 0.9;
      transition: left 0.1s ease-out;
    }
    .scale-cat-wrap {
      display: flex;
      overflow: visible;
      gap: 0;
      cursor: pointer;
    }
    .scale-cat-segment {
      height: 100%;
      position: relative;
      transition: opacity 0.1s;
    }
    .scale-cat-segment:first-child {
      border-radius: var(--vscee-radius-sm) 0 0 var(--vscee-radius-sm);
    }
    .scale-cat-segment:last-child {
      border-radius: 0 var(--vscee-radius-sm) var(--vscee-radius-sm) 0;
    }
    .scale-cat-pointer {
      left: 50%;
      transform: translateX(-50%);
      transition: left 0.1s ease-out;
    }
    .cursor-value-tooltip {
      position: absolute;
      pointer-events: none;
      z-index: 1000;
      background: var(--vscee-color-editor-background);
      color: var(--vscee-color-foreground);
      font-size: var(--vscee-font-compact-xxs);
      padding: var(--vscee-space-xxs) var(--vscee-space-xs);
      border-radius: var(--vscee-radius-sm);
      white-space: pre-line;
      box-shadow: var(--vscee-shadow-xs);
      font-variant-numeric: tabular-nums;
    }
  }
</style>
