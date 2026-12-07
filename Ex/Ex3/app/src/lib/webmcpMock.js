export function createWebMcpMockHarness() {
  const tools = new Map();

  const modelContext = {
    registerTool(toolDefinition) {
      tools.set(toolDefinition.name, toolDefinition);
    },
    unregisterTool(name) {
      tools.delete(name);
    },
    listTools() {
      return Array.from(tools.keys());
    },
    async invokeTool(name, params) {
      const tool = tools.get(name);
      if (!tool) {
        throw new Error(`WebMCP tool "${name}" is not registered`);
      }

      const client = {
        async requestUserInteraction({ prompt, reason }) {
          if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
            return window.confirm(prompt || reason || `Approve ${name}?`);
          }
          return false;
        },
      };

      return tool.execute(params, client);
    },
  };

  return modelContext;
}
