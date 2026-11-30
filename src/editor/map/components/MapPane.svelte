<!-- MapPane: one Leaflet map with resize and teardown tied to its split leaf -->
<script>
  import L from 'leaflet';

  let {
    id,
    center = [0, 0],
    zoom = 2,
    showMapNumber = false,
    oncreate,
    onremove,
    onactive,
    onhover,
    onleave,
  } = $props();

  function mount(node) {
    const map = L.map(node, { center, zoom, zoomControl: false });
    map.attributionControl.setPrefix('');
    const resizeObserver = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    resizeObserver.observe(node);
    oncreate(id, map);
    return {
      destroy() {
        resizeObserver.disconnect();
        onremove(id, map);
        map.remove();
      },
    };
  }
</script>

<div
  class="map-pane"
  onpointerdown={() => onactive(id)}
  onpointerenter={() => onhover?.(id)}
  onpointerleave={() => onleave?.(id)}
  role="presentation"
>
  <div class="leaflet-surface" use:mount></div>
  {#if showMapNumber}
    <div class="map-number" aria-hidden="true">Map {id}</div>
  {/if}
</div>

<style>
  .map-pane,
  .leaflet-surface {
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
  }
  .map-pane {
    position: relative;
  }
  .map-number {
    position: absolute;
    z-index: 1000;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    padding: var(--vscee-space-sm) var(--vscee-space-lg);
    border-radius: var(--vscee-radius-md);
    background: var(--vscee-color-button-background);
    color: var(--vscee-color-button-foreground);
    box-shadow: var(--vscee-shadow-sm);
    font-size: var(--vscee-font-xl);
    font-weight: 600;
    white-space: nowrap;
    pointer-events: none;
  }
</style>
