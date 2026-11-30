<!-- AssetQualityTags: quality indicators for the displayed asset -->
<script>
  let { description = '' } = $props();
</script>

{#if !description.trim()}
  <ul class="quality-tags" aria-label="Asset quality tags">
    <li title="This asset has no description.">No description</li>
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
