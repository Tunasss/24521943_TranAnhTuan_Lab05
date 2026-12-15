export function installDevModelContextMock() {
  if (!import.meta.env.DEV) {
    return;
  }
  if (typeof navigator === 'undefined' || 'modelContext' in navigator) {
    return;
  }

  const registry = new Map();

  const mockModelContext = {
    registerTool(tool) {
      registry.set(tool.name, tool);
    },
    unregisterTool(name) {
      registry.delete(name);
    },
  };

  Object.defineProperty(navigator, 'modelContext', {
    value: mockModelContext,
    configurable: true,
    writable: true,
  });

  const mockClient = {
    async requestUserInteraction(callback) {
      const details = typeof callback === 'function' ? await callback() : { prompt: String(callback) };
      const message = details?.prompt || 'Approve mutating WebMCP action?';
      return window.confirm(message);
    },
  };

  window.__mcp = {
    list() {
      return Array.from(registry.values()).map((tool) => ({
        name: tool.name,
        readOnlyHint: Boolean(tool.readOnlyHint),
        description: tool.description,
      }));
    },
    async call(name, args) {
      const tool = registry.get(name);
      if (!tool) {
        throw new Error(`WebMCP tool not found: ${name}`);
      }
      return tool.execute(args, mockClient);
    },
  };
}
