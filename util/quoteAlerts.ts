const alertTypes = ['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION'] as const

export type AlertType = typeof alertTypes[number]

const alertPattern = new RegExp(String.raw`^[ \t]*\[!(${alertTypes.join('|')})\][ \t]*(?:\r?\n|$)`)

interface Node {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: Node[]
}

/** Recognize GitHub-style markers in document-level Org quote blocks. */
export default function quoteAlerts() {
  return function transform(tree: Node): void {
    function visit(node: Node): void {
      if (node.tagName === 'blockquote') {
        const paragraph = node.children?.find(
          (child) => child.type !== 'text' || child.value?.trim(),
        )
        const first = paragraph?.children?.[0]
        if (paragraph?.tagName !== 'p' || first?.type !== 'text') return

        const marker = first.value?.match(alertPattern)
        // End of a text node is not necessarily end of a line: inline markup
        // may follow it in the same paragraph, e.g. "[!NOTE] *bold*".
        if (!marker || (!marker[0].endsWith('\n') && paragraph.children!.length !== 1)) return

        first.value = first.value!.slice(marker[0].length)
        if (!first.value) paragraph.children!.shift()
        if (!paragraph.children!.length) {
          node.children = node.children!.filter((child) => child !== paragraph)
        }
        node.tagName = 'org-roam-alert'
        node.properties = { ...node.properties, 'data-alert-type': marker[1] }
        return
      }

      // Sections wrap headings. Other containers (lists, quotes, source blocks,
      // special blocks) are deliberately excluded: alerts cannot be nested.
      if (node.type === 'root' || node.tagName === 'section') {
        node.children?.forEach(visit)
      }
    }

    visit(tree)
  }
}
