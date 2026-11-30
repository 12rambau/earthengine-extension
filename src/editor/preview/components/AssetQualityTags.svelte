<!-- AssetQualityTags: quality indicators for the displayed asset -->
<script>
  let { description = '', publicShared = false } = $props();
</script>

{#if !description.trim() || publicShared}
  <ul class="quality-tags" aria-label="Asset quality tags">
    {#if !description.trim()}
      <li title="This asset has no description.">No description</li>
    {/if}
    {#if publicShared}
      <li title="Anyone can read this asset.">Public</li>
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
  }
</style>
