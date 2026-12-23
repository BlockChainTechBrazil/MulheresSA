import { useState, useEffect, useCallback, useMemo } from 'react';
import { ethers } from 'ethers';
import {
  B2BLACK_ABI,
  B2BLACK_ADDRESS,
  MUSA_TOKEN_ABI,
  MUSA_TOKEN_ADDRESS,
  TARGET_CHAIN_ID,
} from '../abis';

const SEPOLIA_PARAMS = {
  chainId: '0xaa36a7', // 11155111
  chainName: 'Sepolia',
  nativeCurrency: { name: 'Sepolia ETH', symbol: 'ETH', decimals: 18 },
  rpcUrls: ['https://rpc.sepolia.org'],
  blockExplorerUrls: ['https://sepolia.etherscan.io'],
};

export const useWeb3Contracts = () => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState('');
  const [contracts, setContracts] = useState({});
  const [ownerAddress, setOwnerAddress] = useState('');
  const [minVoteBalance, setMinVoteBalance] = useState(50);
  const [isConnected, setIsConnected] = useState(false);
  const [chainId, setChainId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const contractsConfigured = Boolean(B2BLACK_ADDRESS && MUSA_TOKEN_ADDRESS);
  const isWrongNetwork = isConnected && chainId !== null && chainId !== TARGET_CHAIN_ID;

  const initializeContracts = useCallback((connection) => {
    try {
      if (!contractsConfigured) return;
      const b2black = new ethers.Contract(B2BLACK_ADDRESS, B2BLACK_ABI, connection);
      const musaToken = new ethers.Contract(MUSA_TOKEN_ADDRESS, MUSA_TOKEN_ABI, connection);
      setContracts({ b2black, musaToken });

      b2black
        .owner()
        .then((addr) => setOwnerAddress(addr))
        .catch(() => setOwnerAddress(''));

      b2black
        .minVoteBalance()
        .then((value) => setMinVoteBalance(Number(value)))
        .catch(() => {});
    } catch (err) {
      console.error('Erro ao inicializar contratos:', err);
      setError('Erro ao inicializar contratos');
    }
  }, [contractsConfigured]);

  const connectWallet = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      if (!window.ethereum) {
        throw new Error('MetaMask não encontrada. Por favor, instale a MetaMask.');
      }

      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send('eth_requestAccounts', []);
      const walletSigner = await browserProvider.getSigner();
      const network = await browserProvider.getNetwork();

      setProvider(browserProvider);
      setSigner(walletSigner);
      setAccount(accounts[0]);
      setChainId(Number(network.chainId));
      setIsConnected(true);

      if (contractsConfigured) {
        initializeContracts(walletSigner);
      }
    } catch (err) {
      setError(err.message);
      console.error('Erro ao conectar wallet:', err);
    } finally {
      setLoading(false);
    }
  }, [initializeContracts, contractsConfigured]);

  const disconnectWallet = useCallback(() => {
    setProvider(null);
    setSigner(null);
    setAccount('');
    setIsConnected(false);
    setChainId(null);
    setOwnerAddress('');
    setContracts({});
  }, []);

  const switchToSepolia = useCallback(async () => {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_PARAMS.chainId }],
      });
    } catch (switchError) {
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [SEPOLIA_PARAMS],
        });
      } else {
        throw switchError;
      }
    }
  }, []);

  // Inicializa contratos em modo read-only para permitir que qualquer usuário
  // (mesmo sem conectar a carteira) veja informações públicas como projetos
  useEffect(() => {
    if (signer) return; // já inicializado com signer via connectWallet
    try {
      if (!contractsConfigured) return;
      if (window && window.ethereum) {
        const readProvider = new ethers.BrowserProvider(window.ethereum);
        initializeContracts(readProvider);
      } else {
        const defaultProv = ethers.getDefaultProvider();
        initializeContracts(defaultProv);
      }
    } catch (err) {
      console.error('Erro ao inicializar contratos em read-only:', err);
    }
  }, [initializeContracts, contractsConfigured, signer]);

  const isOwner = useMemo(() => {
    if (!account || !ownerAddress) return false;
    return account.toLowerCase() === ownerAddress.toLowerCase();
  }, [account, ownerAddress]);

  const createProject = useCallback(async (projectData) => {
    if (!contracts.b2black) throw new Error('Contrato não inicializado');

    setLoading(true);
    try {
      const tx = await contracts.b2black.createProject(
        projectData.name,
        projectData.description,
        projectData.category,
        ethers.parseEther(projectData.target.toString()),
        Math.floor(new Date(projectData.deadline).getTime() / 1000)
      );
      return await tx.wait();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [contracts.b2black]);

  const donateToProject = useCallback(async (projectId, amount) => {
    if (!contracts.b2black) throw new Error('Contrato não inicializado');

    setLoading(true);
    try {
      const tx = await contracts.b2black.donate(projectId, {
        value: ethers.parseEther(amount.toString()),
      });
      return await tx.wait();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [contracts.b2black]);

  const withdrawFromProject = useCallback(async (projectId, amount) => {
    if (!contracts.b2black) throw new Error('Contrato não inicializado');

    setLoading(true);
    try {
      const tx = await contracts.b2black.withdraw(projectId, ethers.parseEther(amount.toString()));
      return await tx.wait();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [contracts.b2black]);

  const setProjectActive = useCallback(async (projectId, active) => {
    if (!contracts.b2black) throw new Error('Contrato não inicializado');

    setLoading(true);
    try {
      const tx = await contracts.b2black.setProjectActive(projectId, active);
      return await tx.wait();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [contracts.b2black]);

  const vote = useCallback(async (projectId) => {
    if (!contracts.b2black) throw new Error('Contrato não inicializado');

    setLoading(true);
    try {
      const tx = await contracts.b2black.vote(projectId);
      return await tx.wait();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [contracts.b2black]);

  const getProject = useCallback(async (projectId) => {
    if (!contracts.b2black) throw new Error('Contrato não inicializado');

    const project = await contracts.b2black.getProject(projectId);
    return {
      org: project[0],
      name: project[1],
      description: project[2],
      category: Number(project[3]),
      target: ethers.formatEther(project[4]),
      raised: ethers.formatEther(project[5]),
      deadline: new Date(Number(project[6]) * 1000),
      active: project[7],
      donors: Number(project[8]),
    };
  }, [contracts.b2black]);

  const getPlatformStats = useCallback(async () => {
    if (!contracts.b2black) throw new Error('Contrato não inicializado');

    const [totalProjects, totalRaised, totalFeesCollected] = await Promise.all([
      contracts.b2black.projectCount(),
      contracts.b2black.totalRaised(),
      contracts.b2black.totalFeesCollected(),
    ]);

    return {
      totalProjects: Number(totalProjects),
      totalRaised: ethers.formatEther(totalRaised),
      totalFeesCollected: ethers.formatEther(totalFeesCollected),
    };
  }, [contracts.b2black]);

  const getUserProjects = useCallback(async (address) => {
    if (!contracts.b2black) throw new Error('Contrato não inicializado');

    const projectIds = await contracts.b2black.getUserProjects(address);
    return projectIds.map((id) => Number(id));
  }, [contracts.b2black]);

  const getMusaBalance = useCallback(async (address) => {
    if (!contracts.musaToken || !address) return 0;
    const balance = await contracts.musaToken.balanceOf(address);
    return Number(balance);
  }, [contracts.musaToken]);

  const hasVoted = useCallback(async (projectId, address) => {
    if (!contracts.b2black || !address) return false;
    return contracts.b2black.hasVoted(projectId, address);
  }, [contracts.b2black]);

  const getVoteCount = useCallback(async (projectId) => {
    if (!contracts.b2black) return 0;
    const count = await contracts.b2black.votes(projectId);
    return Number(count);
  }, [contracts.b2black]);

  // Histórico de doações de um projeto (para relatórios/prestação de contas)
  const getDonations = useCallback(async (projectId) => {
    if (!contracts.b2black) return [];
    const count = Number(await contracts.b2black.getDonationCount(projectId));
    const donations = [];
    for (let i = 0; i < count; i++) {
      const [donor, amount, time, nftId] = await contracts.b2black.donations(projectId, i);
      donations.push({
        donor,
        amount: ethers.formatEther(amount),
        time: new Date(Number(time) * 1000),
        nftId: Number(nftId),
      });
    }
    return donations;
  }, [contracts.b2black]);

  // Configurações administrativas atuais do contrato
  const getSettings = useCallback(async () => {
    if (!contracts.b2black) throw new Error('Contrato não inicializado');

    const [feeBps, minDonation, tokensDivisor, minVote, treasury, paused, totalFees] = await Promise.all([
      contracts.b2black.feeBps(),
      contracts.b2black.minDonation(),
      contracts.b2black.tokensDivisor(),
      contracts.b2black.minVoteBalance(),
      contracts.b2black.treasury(),
      contracts.b2black.paused(),
      contracts.b2black.totalFeesCollected(),
    ]);

    return {
      feeBps: Number(feeBps),
      minDonation: ethers.formatEther(minDonation),
      tokensDivisor: ethers.formatEther(tokensDivisor),
      minVoteBalance: Number(minVote),
      treasury,
      paused,
      totalFeesCollected: ethers.formatEther(totalFees),
    };
  }, [contracts.b2black]);

  const runAdminTx = useCallback(async (fn) => {
    if (!contracts.b2black) throw new Error('Contrato não inicializado');
    setLoading(true);
    try {
      const tx = await fn(contracts.b2black);
      return await tx.wait();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [contracts.b2black]);

  const pausePlatform = useCallback(() => runAdminTx((c) => c.pause()), [runAdminTx]);
  const unpausePlatform = useCallback(() => runAdminTx((c) => c.unpause()), [runAdminTx]);
  const updateFeeBps = useCallback((bps) => runAdminTx((c) => c.setFeeBps(bps)), [runAdminTx]);
  const updateTreasury = useCallback((address) => runAdminTx((c) => c.setTreasury(address)), [runAdminTx]);
  const updateMinDonation = useCallback(
    (ethAmount) => runAdminTx((c) => c.setMinDonation(ethers.parseEther(ethAmount.toString()))),
    [runAdminTx]
  );
  const updateTokensDivisor = useCallback(
    (ethAmount) => runAdminTx((c) => c.setTokensDivisor(ethers.parseEther(ethAmount.toString()))),
    [runAdminTx]
  );
  const updateMinVoteBalance = useCallback(
    (amount) => runAdminTx((c) => c.setMinVoteBalance(amount)),
    [runAdminTx]
  );

  // Verificar mudanças na conta/rede
  useEffect(() => {
    if (!window.ethereum) return undefined;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else {
        setAccount(accounts[0]);
      }
    };

    const handleChainChanged = (newChainId) => {
      setChainId(Number(newChainId));
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [disconnectWallet]);

  // Auto-conectar se já estiver conectado
  useEffect(() => {
    const autoConnect = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            connectWallet();
          }
        } catch (err) {
          console.error('Erro no auto-connect:', err);
        }
      }
    };

    autoConnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    // Estado
    provider,
    signer,
    account,
    contracts,
    isConnected,
    isOwner,
    ownerAddress,
    minVoteBalance,
    chainId,
    isWrongNetwork,
    contractsConfigured,
    loading,
    error,

    // Funções
    connectWallet,
    disconnectWallet,
    switchToSepolia,
    createProject,
    donateToProject,
    withdrawFromProject,
    setProjectActive,
    vote,
    hasVoted,
    getVoteCount,
    getProject,
    getPlatformStats,
    getUserProjects,
    getMusaBalance,
    getDonations,
    getSettings,
    pausePlatform,
    unpausePlatform,
    updateFeeBps,
    updateTreasury,
    updateMinDonation,
    updateTokensDivisor,
    updateMinVoteBalance,

    // Helpers
    formatAddress: (address) => (address ? `${address.slice(0, 6)}...${address.slice(-4)}` : ''),
    clearError: () => setError(''),
  };
};
