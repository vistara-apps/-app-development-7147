import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Camera, AlertCircle, CheckCircle, Upload } from 'lucide-react';
import { Html5QrcodeScanner } from 'html5-qrcode';

interface TicketScannerProps {
  onBack: () => void;
}

interface ScanResult {
  type: 'success' | 'error' | 'invalid';
  message: string;
  ticketData?: any;
}

export function TicketScanner({ onBack }: TicketScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [scannerMode, setScannerMode] = useState<'camera' | 'file'>('camera');
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear();
      }
    };
  }, []);

  const startCameraScanning = () => {
    setIsScanning(true);
    setScanResult(null);

    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      },
      false
    );

    scanner.render(
      (decodedText) => {
        handleScanResult(decodedText);
        scanner.clear();
        setIsScanning(false);
      },
      (error) => {
        console.warn('QR Code scan error:', error);
      }
    );

    scannerRef.current = scanner;
  };

  const stopScanning = () => {
    if (scannerRef.current) {
      scannerRef.current.clear();
    }
    setIsScanning(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageSrc = e.target?.result as string;
      
      // For demo purposes, simulate QR code reading from file
      // In a real implementation, you'd use a QR code library to decode the image
      setTimeout(() => {
        const mockQRData = JSON.stringify({
          ticketId: 'demo-ticket-' + Date.now(),
          eventId: 'demo-event-123',
          nftMintAddress: 'demo-mint-address',
          walletAddress: 'demo-wallet',
          timestamp: Date.now()
        });
        handleScanResult(mockQRData);
      }, 1000);
    };
    reader.readAsDataURL(file);
  };

  const handleScanResult = async (qrData: string) => {
    try {
      // Parse QR code data
      const ticketData = JSON.parse(qrData);
      
      // Validate ticket structure
      if (!ticketData.ticketId || !ticketData.eventId || !ticketData.nftMintAddress) {
        setScanResult({
          type: 'invalid',
          message: 'Invalid ticket format'
        });
        return;
      }

      // Simulate blockchain verification
      const isValid = await verifyTicketOnChain(ticketData);
      
      if (isValid) {
        setScanResult({
          type: 'success',
          message: 'Valid ticket! Entry approved.',
          ticketData
        });
      } else {
        setScanResult({
          type: 'error',
          message: 'Ticket verification failed. This ticket may be invalid or already used.'
        });
      }
    } catch (error) {
      setScanResult({
        type: 'invalid',
        message: 'Invalid QR code format'
      });
    }
  };

  const verifyTicketOnChain = async (ticketData: any): Promise<boolean> => {
    // Simulate blockchain verification delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate random verification result for demo
    return Math.random() > 0.2; // 80% success rate for demo
  };

  const resetScanner = () => {
    setScanResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center space-x-4 mb-8">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-md transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-3xl font-semibold text-text-primary">Ticket Scanner</h2>
          <p className="text-text-secondary mt-1">Scan QR codes to verify Solana tickets</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Scanner Mode Selection */}
        <div className="card">
          <div className="flex space-x-4">
            <button
              onClick={() => setScannerMode('camera')}
              className={`btn flex-1 flex items-center justify-center space-x-2 ${
                scannerMode === 'camera' ? 'btn-primary' : 'btn-outline'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Camera</span>
            </button>
            <button
              onClick={() => setScannerMode('file')}
              className={`btn flex-1 flex items-center justify-center space-x-2 ${
                scannerMode === 'file' ? 'btn-primary' : 'btn-outline'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>Upload Image</span>
            </button>
          </div>
        </div>

        {/* Scanner Interface */}
        <div className="card">
          {scannerMode === 'camera' ? (
            <div>
              <div id="qr-reader" className="w-full"></div>
              
              {!isScanning && (
                <div className="text-center mt-4">
                  <button
                    onClick={startCameraScanning}
                    className="btn btn-primary flex items-center space-x-2 mx-auto"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Start Camera Scanning</span>
                  </button>
                </div>
              )}

              {isScanning && (
                <div className="text-center mt-4">
                  <button
                    onClick={stopScanning}
                    className="btn btn-secondary"
                  >
                    Stop Scanning
                  </button>
                  <p className="text-text-secondary mt-2">Point camera at ticket QR code</p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-text-primary mb-2">Upload QR Code Image</h3>
              <p className="text-text-secondary mb-4">Select an image file containing a QR code</p>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-primary"
              >
                Choose File
              </button>
            </div>
          )}
        </div>

        {/* Scan Result */}
        {scanResult && (
          <div className={`card ${
            scanResult.type === 'success' ? 'bg-green-50 border-green-200' :
            scanResult.type === 'error' ? 'bg-red-50 border-red-200' :
            'bg-yellow-50 border-yellow-200'
          }`}>
            <div className="flex items-start space-x-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                scanResult.type === 'success' ? 'bg-green-500' :
                scanResult.type === 'error' ? 'bg-red-500' :
                'bg-yellow-500'
              }`}>
                {scanResult.type === 'success' ? (
                  <CheckCircle className="w-5 h-5 text-white" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-white" />
                )}
              </div>
              
              <div className="flex-1">
                <h4 className={`font-medium ${
                  scanResult.type === 'success' ? 'text-green-800' :
                  scanResult.type === 'error' ? 'text-red-800' :
                  'text-yellow-800'
                }`}>
                  {scanResult.type === 'success' ? 'Entry Approved' :
                   scanResult.type === 'error' ? 'Entry Denied' :
                   'Invalid Ticket'}
                </h4>
                <p className={`text-sm ${
                  scanResult.type === 'success' ? 'text-green-600' :
                  scanResult.type === 'error' ? 'text-red-600' :
                  'text-yellow-600'
                }`}>
                  {scanResult.message}
                </p>

                {scanResult.ticketData && (
                  <div className="mt-3 text-xs text-gray-600">
                    <div>Ticket ID: {scanResult.ticketData.ticketId}</div>
                    <div>Event ID: {scanResult.ticketData.eventId}</div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 pt-4 border-t">
              <button
                onClick={resetScanner}
                className="btn btn-primary w-full"
              >
                Scan Another Ticket
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}