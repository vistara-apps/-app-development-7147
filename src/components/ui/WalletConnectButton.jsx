import React, { useState } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Button } from './Button';
import { Wallet } from 'lucide-react';

export function WalletConnectButton() {
  const [solanaConnected, setSolanaConnected] = useState(false);
  const [solanaAddress, setSolanaAddress] = useState('');

  const connectSolanaWallet = async () => {
    try {
      // Check if Phantom is available
      if (window.solana && window.solana.isPhantom) {
        const response = await window.solana.connect();
        setSolanaConnected(true);
        setSolanaAddress(response.publicKey.toString());
      } else if (window.solflare && window.solflare.isSolflare) {
        const response = await window.solflare.connect();
        setSolanaConnected(true);
        setSolanaAddress(response.publicKey.toString());
      } else {
        alert('Please install Phantom or Solflare wallet');
      }
    } catch (error) {
      console.error('Failed to connect Solana wallet:', error);
    }
  };

  const disconnectSolanaWallet = () => {
    setSolanaConnected(false);
    setSolanaAddress('');
    if (window.solana && window.solana.disconnect) {
      window.solana.disconnect();
    }
    if (window.solflare && window.solflare.disconnect) {
      window.solflare.disconnect();
    }
  };

  return (
    <div className="flex items-center space-x-4">
      {/* Solana Wallet Connect */}
      {!solanaConnected ? (
        <Button onClick={connectSolanaWallet} variant="primary" size="sm">
          <Wallet className="h-4 w-4 mr-2" />
          Connect Solana
        </Button>
      ) : (
        <div className="flex items-center space-x-2">
          <div className="text-sm">
            <span className="text-text-secondary">Solana:</span>
            <span className="ml-1 font-mono">
              {solanaAddress.slice(0, 4)}...{solanaAddress.slice(-4)}
            </span>
          </div>
          <Button onClick={disconnectSolanaWallet} variant="outline" size="sm">
            Disconnect
          </Button>
        </div>
      )}
      
      {/* Ethereum Wallet Connect for payments */}
      <ConnectButton />
    </div>
  );
}