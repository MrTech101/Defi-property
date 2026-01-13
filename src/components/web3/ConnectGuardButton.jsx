import { useWallet } from '../../context/WalletContext';

function ConnectGuardButton({
  onClick,
  children,
  connectLabel = 'Connect Wallet',
  className = '',
}) {
  const { account, connectWallet } = useWallet();

  const handleClick = () => {
    if (!account) {
      connectWallet();
      return;
    }

    onClick?.();
  };

  return (
    <button
      className={className}
      onClick={handleClick}
    >
      {account ? children : connectLabel}
    </button>
  );
}

export default ConnectGuardButton;
