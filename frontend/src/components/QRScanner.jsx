import React, { useEffect, useRef, useState } from 'react';
import QrScanner from 'qr-scanner';

function QRScanner() {
  const [error, setError] = useState(null);
  const [scannedData, setScannedData] = useState(null);
  const [passStatus, setPassStatus] = useState(null);
  const videoRef = useRef(null);
  const scannerRef = useRef(null);

  useEffect(() => {
    if (!videoRef.current) return;

    // Create scanner instance
    scannerRef.current = new QrScanner(
      videoRef.current,
      async result => {
        try {
          console.log('Scanned QR Code:', result.data);
          const data = JSON.parse(result.data);
          setScannedData(data);

          // Fetch student data
          const response = await fetch(`http://localhost:5000/api/students/${data.userId}`);
          if (!response.ok) throw new Error('Failed to fetch student data');
          const student = await response.json();

          // Check if the student has a valid bus pass
          if (student.hasEPass) {
            setPassStatus('valid');
          } else {
            setPassStatus('invalid');
          }
        } catch (err) {
          setError('Failed to process QR code');
          console.error('Error processing QR code:', err);
        }
      },
      {
        highlightScanRegion: true,
        highlightCodeOutline: true,
      }
    );

    // Start scanning
    scannerRef.current.start().catch(err => {
      setError('Error accessing camera');
      console.error('Scanner start error:', err);
    });

    // Cleanup
    return () => {
      if (scannerRef.current) {
        scannerRef.current.destroy();
      }
    };
  }, []);

  return (
    <div className="qr-scanner-container">
      <h3>Scan Passenger QR Code</h3>
      {error && <div className="error-message">{error}</div>}
      <div className="scanner-view">
        <video ref={videoRef}></video>
      </div>
      {scannedData && (
        <div className={`scanned-data ${passStatus}`}>
          <div className={`pass-status ${passStatus}`}>
            {passStatus === 'valid' ? 'Valid Bus Pass' : 'Invalid Bus Pass'}
          </div>
        </div>
      )}
    </div>
  );
}

export default QRScanner; 