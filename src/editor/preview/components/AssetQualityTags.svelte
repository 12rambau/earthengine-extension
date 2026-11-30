<!-- AssetQualityTags: quality indicators for the displayed asset -->
<script>
  let {
    description = null,
    isGcpBacked = false,
    publicShared = false,
    empty = false,
  } = $props();
  let loading = $state(true);

  window.addEventListener('message', (event) => {
    if (event.data.type === 'sharingLoaded' || event.data.type === 'sharingError') {
      loading = false;
    } else if (event.data.type === 'sharingSaved') {
      loading = true;
    }
  });
</script>

{#if
  (typeof description === 'string' && !description.trim()) ||
  isGcpBacked ||
  publicShared ||
  empty ||
  loading}
  <ul class="quality-tags" aria-label="Asset quality tags">
    {#if loading}
      <li class="loading" role="status">Checking access…</li>
    {/if}
    {#if typeof description === 'string' && !description.trim()}
      <li title="This asset has no description.">No description</li>
    {/if}
    {#if isGcpBacked}
      <li title="This asset is backed by a Google Cloud Storage file.">GCP-backed</li>
    {/if}
    {#if publicShared}
      <li title="Anyone can read this asset.">Public</li>
    {/if}
    {#if empty}
      <li title="This container has no assets.">Empty</li>
    {/if}
  </ul>
{/if}

<style>
  .quality-tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--vscee-space-xs);
    list-style: none;
    margin: 0;
    padding: 0;

    li {
      background: var(--vscode-badge-background);
      color: var(--vscode-badge-foreground);
      padding: var(--vscee-space-xxs) var(--vscee-space-md);
      border-radius: var(--vscee-radius-xl);
      font-size: var(--vscee-font-xs);
    }

    .loading {
      background: none;
      color: var(--vscode-descriptionForeground);
    }
  }
</style>
