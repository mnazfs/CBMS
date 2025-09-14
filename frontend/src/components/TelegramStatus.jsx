import React, { useState, useEffect } from 'react';
import '../index.css';

function TelegramStatus() {
  const [status, setStatus] = useState({
    status: 'disconnected',
    chatId: 'Not Configured'
  });

  useEffect(() => {
    // Function to fetch status
    const fetchStatus = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/telegram/status');
        const data = await response.json();
        setStatus(data);
      } catch (error) {
        console.error('Error fetching Telegram status:', error);
      }
    };

    // Fetch immediately
    fetchStatus();

    // Then fetch every 30 seconds
    const interval = setInterval(fetchStatus, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="telegram-status-container">
      <h3>
        <span role="img" aria-label="telegram">📱</span> 
        Telegram Notifications Status
      </h3>
      
      <div className="status-info">
        <p>
          Connection Status: {' '}
          <span className={`status-${status.status}`}>
            {status.status.charAt(0).toUpperCase() + status.status.slice(1)}
          </span>
        </p>
        <p>
          Group Chat: {' '}
          <span className={status.chatId === 'Configured' ? 'status-connected' : 'status-disconnected'}>
            {status.chatId}
          </span>
        </p>
      </div>

      {status.chatId === 'Not Configured' && (
        <div className="setup-instructions">
          <h4>Setup Instructions:</h4>
          <ol>
            <li>Search for <strong>@CBMS_Notifications_Bot</strong> on Telegram</li>
            <li>Add the bot to your group</li>
            <li>Send any message in the group</li>
            <li>Wait for the bot to confirm configuration</li>
          </ol>
        </div>
      )}

      <style jsx>{`
        .telegram-status-container {
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          margin-bottom: 20px;
        }

        .status-info {
          margin: 15px 0;
        }

        .status-disconnected {
          color: #dc3545;
          font-weight: bold;
        }

        .status-error {
          color: #dc3545;
          font-weight: bold;
        }

        .status-connected {
          color: #28a745;
          font-weight: bold;
        }

        .setup-instructions {
          background: #f8f9fa;
          padding: 15px;
          border-radius: 8px;
          margin-top: 20px;
        }

        h3 {
          margin: 0;
          color: #2196F3;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        ol {
          padding-left: 20px;
          margin: 10px 0;
        }

        li {
          margin: 8px 0;
        }

        strong {
          color: #2196F3;
        }
      `}</style>
    </div>
  );
}

export default TelegramStatus;