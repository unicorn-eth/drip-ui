'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { useState } from 'react';

interface ConnectWalletProps {
  className?: string;
}

export function ConnectWallet({ className }: ConnectWalletProps) {
  const { address, isConnected, connector } = useAccount();
  const { connectors, connect, isPending, error } = useConnect();
  const { disconnect } = useDisconnect();
  const [isOpen, setIsOpen] = useState(false);

  // Filter out the unicorn connector from manual selection
  // (it auto-connects via URL params)
  const availableConnectors = connectors.filter(c => c.id !== 'unicorn');

  if (isConnected && address) {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <span className="text-sm font-mono">
          {address.slice(0, 6)}...{address.slice(-4)}
        </span>
        {connector?.name && (
          <span className="text-xs text-muted-foreground">
            via {connector.name}
          </span>
        )}
        <Button variant="outline" size="sm" onClick={() => disconnect()}>
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className={className} variant="default">
          Connect Wallet
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Connect your wallet</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3 py-4">
          {availableConnectors.map(connector => (
            <Button
              key={connector.uid}
              variant="outline"
              className="w-full justify-start gap-3 h-14"
              disabled={isPending}
              onClick={() => {
                connect({ connector });
                setIsOpen(false);
              }}
            >
              {connector.icon && (
                <img
                  src={connector.icon}
                  alt={connector.name}
                  className="w-8 h-8 rounded"
                />
              )}
              <span className="font-medium">{connector.name}</span>
            </Button>
          ))}
          {error && (
            <p className="text-sm text-destructive text-center">
              {error.message}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function useWalletConnection() {
  const { address, isConnected, connector } = useAccount();
  const { disconnect } = useDisconnect();

  return {
    address,
    isConnected,
    connectorName: connector?.name,
    isUnicorn: connector?.id === 'unicorn',
    disconnect,
  };
}
