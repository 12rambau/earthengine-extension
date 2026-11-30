<!-- AssetQualityTags: quality indicators for the displayed asset -->
<script>
  let {
    description = null,
    isGcpBacked = false,
    publicShared = false,
    empty = false,
  } = $props();
</script>

{#if
  (typeof description === 'string' && !description.trim()) ||
  isGcpBacked ||
  publicShared ||
  empty}
  <ul class="quality-tags" aria-label="Asset quality tags">
    {#if typeof description === 'string' && !description.trim()}
      <li class="no-description" title="This asset has no description.">No description</li>
    {/if}
    {#if isGcpBacked}
      <li class="gcp-backed" title="This asset is backed by a Google Cloud Storage file.">GCP-backed</li>
    {/if}
    {#if publicShared}
      <li class="public" title="Anyone can read this asset.">Public</li>
    {/if}
    {#if empty}
      <li class="empty" title="This container has no assets.">Empty</li>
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
      padding: var(--vscee-space-xxs) var(--vscee-space-md);
      border-radius: var(--vscee-radius-xl);
      font-size: var(--vscee-font-xs);
      border: 1px solid transparent;
    }

    .no-description {
      background: color-mix(in srgb, var(--vscode-charts-yellow) 20%, transparent);
      border-color: var(--vscode-charts-yellow);
      color: var(--vscode-charts-yellow);
    }

    .gcp-backed {
      background: color-mix(in srgb, var(--vscode-charts-blue) 20%, transparent);
      border-color: var(--vscode-charts-blue);
      color: var(--vscode-charts-blue);
    }

    .public {
      background: color-mix(in srgb, var(--vscode-charts-red) 20%, transparent);
      border-color: var(--vscode-charts-red);
      color: var(--vscode-charts-red);
    }

    .empty {
      background: color-mix(in srgb, var(--vscode-charts-purple) 20%, transparent);
      border-color: var(--vscode-charts-purple);
      color: var(--vscode-charts-purple);
    }
  }
</style>
