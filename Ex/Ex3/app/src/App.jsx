import { ChatWorkspace } from './components/ChatWorkspace';
import { ChatProvider } from './context/ChatProvider';
import './styles/ChatWorkspace.css';

export function App({ apiBaseUrl, realtimeOptions } = {}) {
  return (
    <ChatProvider>
      <ChatWorkspace apiBaseUrl={apiBaseUrl} realtimeOptions={realtimeOptions} />
    </ChatProvider>
  );
}

export default App;
