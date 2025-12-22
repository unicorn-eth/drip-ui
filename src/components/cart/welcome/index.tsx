import grandma from '@/assets/grandma.png';
import { Button, CTAButton } from '@/components/ui/button';
import { Drip, Mono, Title2 } from '@/components/ui/typography';
import { useLoginOrCreateUser } from '@/lib/hooks/login';
import { ORDERS_QUERY_KEY } from '@/queries/OrderQuery';
import { ACTIVE_USER_QUERY_KEY, useUser } from '@/queries/UserQuery';
import { useConnect } from 'wagmi';
import { useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { useCheckoutContext } from '../context';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function shouldGoToWelcomeSlide(step: string) {
  return step === 'login' || step === 'signup' || step === 'connect';
}

export const ConnectButton = ({ onClose }: { onClose?: () => void }) => {
  const { step } = useCheckoutContext();
  const { connectors, connect } = useConnect();
  const { current: initialStep } = useRef(step);
  const { data: user } = useUser();
  const [showWalletModal, setShowWalletModal] = useState(false);

  const queryClient = useQueryClient();

  const loginOrCreateUser = useLoginOrCreateUser({
    onLogin: data => {
      queryClient.setQueryData([ACTIVE_USER_QUERY_KEY], data);
      queryClient.refetchQueries({
        queryKey: [ORDERS_QUERY_KEY, data.id],
      });
      onClose?.();
    },
  });

  // Filter out unicorn connector (auto-connects via URL)
  const availableConnectors = connectors.filter(c => c.id !== 'unicorn');

  const handleConnectClick = () => {
    if (initialStep === 'connect') {
      setShowWalletModal(true);
    } else if (initialStep === 'login' || initialStep === 'signup') {
      loginOrCreateUser();
    }
  };

  return (
    <>
      <CTAButton
        onClick={e => {
          e.stopPropagation();
          e.preventDefault();
          handleConnectClick();
        }}
        type="submit"
      >
        Connect Wallet
      </CTAButton>

      <Dialog open={showWalletModal} onOpenChange={setShowWalletModal}>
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
                onClick={() => {
                  connect({ connector });
                  setShowWalletModal(false);
                  onClose?.();
                }}
              >
                {connector.icon && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={connector.icon}
                    alt={connector.name}
                    className="w-8 h-8 rounded"
                  />
                )}
                <span className="font-medium">{connector.name}</span>
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default function WelcomeScreen({ onClose }: { onClose: () => void }) {
  return (
    <div className="h-full bg-background flex flex-col items-center justify-center px-6 gap-4 py-6">
      <div className="flex-grow" />
      {/* <div className="flex items-center justify-center gap-x-1 mb-10">
        <Drip>Drip</Drip>
        <Mono className="bg-slate-400 text-white px-2 py-1 rounded-md text-xs mt-2">
          beta
        </Mono>
      </div> */}
      <Image src={grandma} alt="Grandma" width={200} height={200} />
      <Title2 as="p" className="text-center">
        One day, we want your grandma to be able to use{' '}
        <Drip as="span" className="text-[length:inherit]">
          Drip
        </Drip>
        .
        <br />
        <br />
        ...but in the meantime
      </Title2>
      <div className="flex-grow" />
      <Mono className="text-center">
        connect your web3 wallet to continue 👇
      </Mono>
      <ConnectButton onClose={onClose} />
    </div>
  );
}
