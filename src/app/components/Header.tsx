import WalletButton from "./Wallet-Button";

function Header() {
  return (
    <header className="w-full h-[4rem] px-4 py-12 md:px-12 flex justify-between items-center">
      <div className="flex items-center gap-2">
        <h1 className={`hidden md:block text-white text-4xl font-extrabold`}>
          Launchpad
        </h1>
      </div>
      <WalletButton />
    </header>
  );
}

export default Header;
