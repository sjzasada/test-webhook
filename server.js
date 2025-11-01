const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT_WEBHOOK = 7000;
const PORT_UI = 7001;

// In-memory storage for webhook data
let webhookData = [];

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.text());

// Webhook endpoint on port 7000
const webhookServer = express();
webhookServer.use(cors());
webhookServer.use(bodyParser.json());
webhookServer.use(bodyParser.urlencoded({ extended: true }));
webhookServer.use(bodyParser.text());

webhookServer.post('*', (req, res) => {
  const timestamp = new Date().toISOString();
  const webhookEntry = {
    id: Date.now(),
    timestamp,
    method: req.method,
    path: req.path,
    headers: req.headers,
    body: req.body,
    query: req.query,
    ip: req.ip || req.connection.remoteAddress
  };
  
  webhookData.unshift(webhookEntry); // Add to beginning of array
  
  // Keep only last 100 entries
  if (webhookData.length > 100) {
    webhookData = webhookData.slice(0, 100);
  }
  
  console.log(`Webhook received at ${timestamp}:`, {
    path: req.path,
    method: req.method,
    bodyType: typeof req.body
  });
  
  res.status(200).json({ 
    success: true, 
    message: 'Webhook received',
    timestamp,
    id: webhookEntry.id
  });
});

webhookServer.get('*', (req, res) => {
  res.json({ 
    message: 'Webhook endpoint is running',
    timestamp: new Date().toISOString(),
    totalWebhooks: webhookData.length
  });
});

// UI server on port 7001
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Webhook Display</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                padding: 20px;
            }
            
            .container {
                max-width: 1200px;
                margin: 0 auto;
                background: white;
                border-radius: 12px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                overflow: hidden;
            }
            
            .header {
                background: #2c3e50;
                color: white;
                padding: 30px;
                text-align: center;
            }
            
            .header h1 {
                font-size: 2.5rem;
                margin-bottom: 10px;
            }
            
            .header p {
                opacity: 0.8;
                font-size: 1.1rem;
            }
            
            .stats {
                display: flex;
                justify-content: space-around;
                padding: 20px;
                background: #f8f9fa;
                border-bottom: 1px solid #e9ecef;
            }
            
            .stat {
                text-align: center;
            }
            
            .stat-number {
                font-size: 2rem;
                font-weight: bold;
                color: #667eea;
            }
            
            .stat-label {
                color: #6c757d;
                font-size: 0.9rem;
            }
            
            .webhook-list {
                padding: 20px;
            }
            
            .webhook-item {
                border: 1px solid #e9ecef;
                border-radius: 8px;
                margin-bottom: 20px;
                overflow: hidden;
                transition: all 0.3s ease;
            }
            
            .webhook-item:hover {
                box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                transform: translateY(-2px);
            }
            
            .webhook-header {
                background: #f8f9fa;
                padding: 15px 20px;
                border-bottom: 1px solid #e9ecef;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .webhook-header-left {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            
            .copy-btn {
                background: #667eea;
                color: white;
                border: none;
                padding: 6px 12px;
                border-radius: 4px;
                cursor: pointer;
                font-size: 0.85rem;
                transition: all 0.2s ease;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 5px;
                white-space: nowrap;
                visibility: visible;
                opacity: 1;
            }
            
            .copy-btn:hover {
                background: #5a6fd8;
                transform: translateY(-1px);
            }
            
            .copy-btn:active {
                transform: translateY(0);
            }
            
            .copy-btn.copied {
                background: #28a745;
            }
            
            .webhook-method {
                background: #28a745;
                color: white;
                padding: 4px 12px;
                border-radius: 20px;
                font-size: 0.8rem;
                font-weight: bold;
            }
            
            .webhook-timestamp {
                color: #6c757d;
                font-size: 0.9rem;
            }
            
            .webhook-content {
                padding: 20px;
            }
            
            .webhook-path {
                font-family: 'Monaco', 'Menlo', monospace;
                background: #e9ecef;
                padding: 8px 12px;
                border-radius: 4px;
                margin-bottom: 15px;
                font-size: 0.9rem;
            }
            
            .webhook-body {
                background: #f8f9fa;
                border: 1px solid #e9ecef;
                border-radius: 4px;
                padding: 15px;
                font-family: 'Monaco', 'Menlo', monospace;
                font-size: 0.85rem;
                white-space: pre-wrap;
                max-height: 200px;
                overflow-y: auto;
            }
            
            .empty-state {
                text-align: center;
                padding: 60px 20px;
                color: #6c757d;
            }
            
            .empty-state h3 {
                font-size: 1.5rem;
                margin-bottom: 10px;
            }
            
            .refresh-btn {
                background: #667eea;
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 6px;
                cursor: pointer;
                font-size: 1rem;
                margin-top: 20px;
                transition: background 0.3s ease;
            }
            
            .refresh-btn:hover {
                background: #5a6fd8;
            }
            
            .auto-refresh {
                position: fixed;
                top: 20px;
                right: 20px;
                background: rgba(255,255,255,0.9);
                padding: 10px 15px;
                border-radius: 6px;
                font-size: 0.9rem;
                color: #6c757d;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🔗 Webhook Display</h1>
                <p>Real-time webhook data visualization</p>
            </div>
            
            <div class="stats">
                <div class="stat">
                    <div class="stat-number" id="totalCount">0</div>
                    <div class="stat-label">Total Webhooks</div>
                </div>
                <div class="stat">
                    <div class="stat-number" id="lastUpdate">-</div>
                    <div class="stat-label">Last Update</div>
                </div>
            </div>
            
            <div class="webhook-list" id="webhookList">
                <div class="empty-state">
                    <h3>No webhooks received yet</h3>
                    <p>Send a POST request to <code>http://localhost:7000/</code> to see webhook data here</p>
                    <button class="refresh-btn" onclick="loadWebhooks()">Refresh</button>
                </div>
            </div>
        </div>
        
        <div class="auto-refresh">
            Auto-refresh: <span id="refreshStatus">ON</span>
        </div>
        
        <script>
            let autoRefreshInterval;
            let isUserScrolling = false;
            let scrollTimeout;
            let lastWebhookCount = 0;
            
            function formatTimestamp(timestamp) {
                return new Date(timestamp).toLocaleString();
            }
            
            function formatBody(body) {
                if (typeof body === 'object') {
                    return JSON.stringify(body, null, 2);
                }
                return String(body || '');
            }
            
            async function copyWebhookData(webhookId, buttonElement) {
                try {
                    // Get the webhook data
                    const response = await fetch('/api/webhooks');
                    const webhooks = await response.json();
                    const webhook = webhooks.find(w => w.id === webhookId);
                    
                    if (!webhook) {
                        return;
                    }
                    
                    // Format the data as JSON
                    const dataToCopy = JSON.stringify(webhook, null, 2);
                    
                    // Copy to clipboard
                    await navigator.clipboard.writeText(dataToCopy);
                    
                    // Visual feedback
                    const originalText = buttonElement.innerHTML;
                    buttonElement.innerHTML = '✓ Copied!';
                    buttonElement.classList.add('copied');
                    
                    // Reset after 2 seconds
                    setTimeout(() => {
                        buttonElement.innerHTML = originalText;
                        buttonElement.classList.remove('copied');
                    }, 2000);
                } catch (error) {
                    console.error('Error copying webhook data:', error);
                    // Fallback for older browsers or if clipboard API fails
                    try {
                        const response = await fetch('/api/webhooks');
                        const webhooks = await response.json();
                        const webhook = webhooks.find(w => w.id === webhookId);
                        
                        if (!webhook) {
                            return;
                        }
                        
                        const dataToCopy = JSON.stringify(webhook, null, 2);
                        const textArea = document.createElement('textarea');
                        textArea.value = dataToCopy;
                        textArea.style.position = 'fixed';
                        textArea.style.opacity = '0';
                        document.body.appendChild(textArea);
                        textArea.select();
                        document.execCommand('copy');
                        document.body.removeChild(textArea);
                        
                        buttonElement.innerHTML = '✓ Copied!';
                        buttonElement.classList.add('copied');
                        setTimeout(() => {
                            buttonElement.innerHTML = '📋 Copy';
                            buttonElement.classList.remove('copied');
                        }, 2000);
                    } catch (err) {
                        alert('Failed to copy. Please select and copy manually.');
                    }
                }
            }
            
            function renderWebhooks(webhooks, preserveScroll = false) {
                const container = document.getElementById('webhookList');
                const totalCount = document.getElementById('totalCount');
                const lastUpdate = document.getElementById('lastUpdate');
                
                // Store scroll position if preserving
                let scrollTop = 0;
                if (preserveScroll) {
                    scrollTop = window.pageYOffset || document.documentElement.scrollTop;
                }
                
                totalCount.textContent = webhooks.length;
                lastUpdate.textContent = webhooks.length > 0 ? formatTimestamp(webhooks[0].timestamp) : '-';
                
                if (webhooks.length === 0) {
                    container.innerHTML = \`
                        <div class="empty-state">
                            <h3>No webhooks received yet</h3>
                            <p>Send a POST request to <code>http://localhost:7010/</code> to see webhook data here</p>
                            <button class="refresh-btn" onclick="loadWebhooks()">Refresh</button>
                        </div>
                    \`;
                    return;
                }
                
                container.innerHTML = webhooks.map(webhook => \`
                    <div class="webhook-item">
                        <div class="webhook-header">
                            <div class="webhook-header-left">
                                <div class="webhook-method">\${webhook.method}</div>
                                <button class="copy-btn" data-webhook-id="\${webhook.id}" title="Copy webhook data">
                                    📋 Copy
                                </button>
                            </div>
                            <div class="webhook-timestamp">\${formatTimestamp(webhook.timestamp)}</div>
                        </div>
                        <div class="webhook-content">
                            <div class="webhook-path">\${webhook.path}</div>
                            <div class="webhook-body">\${formatBody(webhook.body)}</div>
                        </div>
                    </div>
                \`).join('');
                
                // Attach event listeners to copy buttons
                container.querySelectorAll('.copy-btn').forEach(btn => {
                    btn.addEventListener('click', function() {
                        const webhookId = parseInt(this.getAttribute('data-webhook-id'));
                        copyWebhookData(webhookId, this);
                    });
                });
                
                // Restore scroll position if preserving
                if (preserveScroll) {
                    window.scrollTo(0, scrollTop);
                }
            }
            
            async function loadWebhooks(preserveScroll = false) {
                try {
                    const response = await fetch('/api/webhooks');
                    const webhooks = await response.json();
                    
                    // Only update if there are new webhooks or user isn't scrolling
                    if (webhooks.length !== lastWebhookCount || !isUserScrolling) {
                        renderWebhooks(webhooks, preserveScroll);
                        lastWebhookCount = webhooks.length;
                    }
                } catch (error) {
                    console.error('Error loading webhooks:', error);
                }
            }
            
            function toggleAutoRefresh() {
                if (autoRefreshInterval) {
                    clearInterval(autoRefreshInterval);
                    autoRefreshInterval = null;
                    document.getElementById('refreshStatus').textContent = 'OFF';
                } else {
                    autoRefreshInterval = setInterval(() => {
                        // Only refresh if user isn't actively scrolling
                        if (!isUserScrolling) {
                            loadWebhooks(true);
                        }
                    }, 3000); // Increased to 3 seconds
                    document.getElementById('refreshStatus').textContent = 'ON';
                }
            }
            
            // Track user scrolling
            window.addEventListener('scroll', () => {
                isUserScrolling = true;
                clearTimeout(scrollTimeout);
                
                // Set scrolling to false after user stops scrolling for 1 second
                scrollTimeout = setTimeout(() => {
                    isUserScrolling = false;
                }, 1000);
            });
            
            // Initialize
            loadWebhooks();
            autoRefreshInterval = setInterval(() => {
                if (!isUserScrolling) {
                    loadWebhooks(true);
                }
            }, 3000);
            
            // Click to toggle auto-refresh
            document.getElementById('refreshStatus').addEventListener('click', toggleAutoRefresh);
        </script>
    </body>
    </html>
  `);
});

// API endpoint to get webhook data
app.get('/api/webhooks', (req, res) => {
  res.json(webhookData);
});

// Start webhook server on port 7000
webhookServer.listen(PORT_WEBHOOK, '0.0.0.0', () => {
  console.log(`🔗 Webhook server running on port ${PORT_WEBHOOK}`);
  console.log(`   Send POST requests to: http://localhost:${PORT_WEBHOOK}/`);
});

// Start UI server on port 7001
app.listen(PORT_UI, '0.0.0.0', () => {
  console.log(`🎨 UI server running on port ${PORT_UI}`);
  console.log(`   View webhook data at: http://localhost:${PORT_UI}/`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('Received SIGINT, shutting down gracefully...');
  process.exit(0);
});
