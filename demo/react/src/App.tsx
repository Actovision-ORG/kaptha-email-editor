import { useRef, useState } from 'react';
import KapthaEmailEditor, { type EditorMethods } from '@actovision/kaptha-email-editor';
import './App.css';

// Define custom blocks outside component to prevent recreation on every render
const CUSTOM_BLOCKS = [
  {
    id: 'hero-section',
    name: 'Hero Section',
    category: 'marketing',
    components: [
      {
        id: 'text-hero-1',
        type: 'text',
        props: {
          text: '<h1>Welcome to Our Newsletter</h1>',
          fontSize: '32px',
          fontWeight: 'bold',
          color: '#1a202c',
          align: 'center'
        }
      },
      {
        id: 'text-hero-2',
        type: 'text',
        props: {
          text: '<p>Stay updated with our latest news and updates.</p>',
          fontSize: '16px',
          color: '#718096',
          align: 'center'
        }
      },
      {
        id: 'button-hero',
        type: 'button',
        props: {
          text: 'Get Started',
          href: 'https://example.com',
          backgroundColor: '#3182ce',
          textColor: '#ffffff',
          align: 'center'
        }
      }
    ]
  },
  {
    id: 'promo-banner',
    name: 'Promo Banner',
    category: 'marketing',
    components: [
      {
        id: 'text-promo',
        type: 'text',
        props: {
          text: '<h2>Special Offer - 50% Off!</h2>',
          fontSize: '28px',
          fontWeight: 'bold',
          color: '#ffffff',
          align: 'center',
          backgroundColor: '#e53e3e',
          padding: '20px'
        }
      },
      {
        id: 'button-promo',
        type: 'button',
        props: {
          text: 'Shop Now',
          href: 'https://example.com/sale',
          backgroundColor: '#ffffff',
          textColor: '#e53e3e',
          align: 'center'
        }
      }
    ]
  },
  {
    id: 'footer-block',
    name: 'Footer',
    category: 'footer',
    components: [
      {
        id: 'social-footer',
        type: 'social',
        props: {
          links: [
            { platform: 'facebook', url: 'https://facebook.com/yourpage' },
            { platform: 'twitter', url: 'https://twitter.com/yourhandle' },
            { platform: 'instagram', url: 'https://instagram.com/yourpage' }
          ],
          iconSize: '32px',
          align: 'center'
        }
      },
      {
        id: 'text-footer',
        type: 'text',
        props: {
          text: '<p>© 2026 Your Company. All rights reserved.</p>',
          fontSize: '12px',
          color: '#a0aec0',
          align: 'center'
        }
      }
    ]
  }
];

function App() {
  const editorRef = useRef<EditorMethods>(null);
  const [componentCount, setComponentCount] = useState(0);
  const [exportedHtml, setExportedHtml] = useState('');

  const handleReady = () => {
    console.log('Editor ready!');
  };

  const handleDesignChange = (design: { components: unknown[] }) => {
    setComponentCount(design.components.length);
    // You can save to your backend here
  };

  const handleError = (error: Error) => {
    console.error('Editor failed to render:', error);
  };

  const handleExport = async () => {
    const result = await editorRef.current?.exportHtml();
    setExportedHtml(result?.html ?? '');
  };

  return (
    <div className="App">
      <header>
        <h1>Kaptha Email Editor - React Demo</h1>
        <p>
          Open-source drag-and-drop email builder. Components: <span data-testid="component-count">{componentCount}</span>{' '}
          <button type="button" onClick={handleExport} data-testid="demo-export">
            Export HTML via ref
          </button>
        </p>
      </header>
      <main>
        <KapthaEmailEditor
          ref={editorRef}
          minHeight="calc(100vh - 120px)"
          customBlocks={CUSTOM_BLOCKS}
          onReady={handleReady}
          onDesignChange={handleDesignChange}
          onError={handleError}
        />
      </main>
      {exportedHtml && (
        <pre data-testid="exported-html" hidden>
          {exportedHtml}
        </pre>
      )}
    </div>
  );
}

export default App;
