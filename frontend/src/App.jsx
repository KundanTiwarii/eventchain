// Premium EventChain App.jsx
// NOTE:
// Update your contract.js with CONTRACT_ADDRESS and CONTRACT_ABI.
// This component assumes Tailwind CSS is configured.
import { useEffect, useState } from "react";
import { BrowserProvider, Contract } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "./contract";

export default function App() {
  const [wallet, setWallet] = useState("");
  const [claimed, setClaimed] = useState(false);
  const [nextTokenId, setNextTokenId] = useState(0);
  const [loading, setLoading] = useState(false);

  async function loadStatus(address) {
    try {
      const provider = new BrowserProvider(window.ethereum);
      const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

      const has = await contract.hasClaimed(address);
      const token = await contract.nextTokenId();

      setClaimed(has);
      setNextTokenId(Number(token));
    } catch (e) {
      console.error(e);
    }
  }

  useEffect(() => {
    if (!window.ethereum) return;

    window.ethereum.request({ method: "eth_accounts" }).then((accounts) => {
      if (accounts.length) {
        setWallet(accounts[0]);
        loadStatus(accounts[0]);
      }
    });

    const handler = (accounts) => {
      if (accounts.length) {
        setWallet(accounts[0]);
        loadStatus(accounts[0]);
      } else {
        setWallet("");
      }
    };

    window.ethereum.on("accountsChanged", handler);

    return () => {
      window.ethereum.removeListener("accountsChanged", handler);
    };
  }, []);

  async function connectWallet() {
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    setWallet(accounts[0]);
    loadStatus(accounts[0]);
  }

  async function claimCertificate() {
    try {
      setLoading(true);

      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const contract = new Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signer
      );

      const tx = await contract.claimCertificate();
      await tx.wait();

      await loadStatus(wallet);

      alert("🎉 Certificate Minted Successfully!");
    } catch (err) {
      console.error(err);
      alert("Transaction failed or already claimed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050816] flex items-center justify-center px-6">

  <div className="gradient-bg"></div>

  <div className="stars"></div>

    <div className="aurora1 absolute -left-48 -top-48 h-96 w-96 rounded-full bg-purple-600/30 blur-[140px]"></div>

<div className="aurora2 absolute bottom-0 right-0 h-[32rem] w-[32rem] rounded-full bg-cyan-500/20 blur-[160px]"></div>

<div className="aurora3 absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-500/20 blur-[150px]"></div>  

      <div className="relative z-10 w-full max-w-3xl rounded-3xl border border-slate-700 bg-slate-900/60 p-10 backdrop-blur-xl shadow-[0_0_80px_rgba(139,92,246,.25)]">

        <h1 className="mb-3 text-center text-6xl font-extrabold bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
          🎟️ EventChain
        </h1>

        <p className="mb-10 text-center text-slate-300">
          Decentralized Proof of Attendance Platform
        </p>

        {!wallet ? (
          <div className="text-center">
            <button
              onClick={connectWallet}
              className="rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 px-8 py-4 text-lg font-bold text-white transition hover:scale-105"
            >
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <div className="mb-8 rounded-2xl border border-slate-700 bg-slate-800/70 p-6">

              <h2 className="mb-4 text-2xl font-bold text-white">
                🎫 NFT Status
              </h2>

              <p className="font-semibold text-green-400">
                ✅ Wallet Connected
              </p>

              <p className="mt-2 break-all text-xs text-slate-300">
                {wallet}
              </p>

              <div className="mt-6 grid gap-4 md:grid-cols-2">

                <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                  <p className="text-slate-400">NFTs Minted</p>
                  <p className="mt-2 text-3xl font-bold text-white">
                    {nextTokenId}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                  <p className="text-slate-400">Status</p>

                  <p className={`mt-2 text-xl font-bold ${claimed ? "text-red-400":"text-green-400"}`}>
                    {claimed ? "Already Claimed":"Eligible"}
                  </p>
                </div>

              </div>
            </div>

            {!claimed ? (
              <button
                disabled={loading}
                onClick={claimCertificate}
                className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 py-4 text-lg font-bold text-white transition hover:scale-105 disabled:opacity-60"
              >
                {loading ? "Minting..." : "🎉 Claim POAP Certificate"}
              </button>
            ) : (
              <div className="rounded-xl border border-green-600 bg-green-900/20 py-4 text-center font-bold text-green-400">
                🎉 Certificate Already Claimed
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
