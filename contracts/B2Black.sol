// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

interface IMusaToken {
    function mint(address to, uint256 amount) external;
    function balanceOf(address account) external view returns (uint256);
}

/**
 * @title B2Black
 * @dev Sistema de apoio a projetos femininos com NFTs de comprovante e
 * recompensa em fan token MUSA. Cada apoio retém uma taxa de plataforma
 * (enviada direto para o treasury) e libera o restante para o saldo sacável
 * do projeto. Doadores com saldo mínimo de MUSA podem votar em projetos.
 */
contract B2Black is ERC721, Ownable, ReentrancyGuard, Pausable {
    uint256 private _tokenIdCounter = 1;
    string private _baseTokenURI = "ipfs://QmB2Black/";

    enum Category {
        SAU, // Saude
        ECR, // Economia Criativa
        TEC, // Tecnologia
        SUS, // Sustentabilidade
        EDU, // Educacao
        COM  // Comunidade
    }

    struct Project {
        address org;
        string name;
        string desc;
        Category cat;
        uint256 target;
        uint256 raised;
        uint256 deadline;
        bool active;
        uint256 donors;
    }

    struct Donation {
        address donor;
        uint256 amount;
        uint256 time;
        uint256 nftId;
    }

    uint256 public constant MAX_FEE_BPS = 2000; // teto de 20%
    uint256 public constant MAX_TEXT_LENGTH = 200;

    IMusaToken public musaToken;
    address public treasury;
    uint16 public feeBps = 1000; // 10%, conforme o modelo de negocio
    uint256 public minDonation = 0.0001 ether;
    uint256 public tokensDivisor = 0.001 ether; // 1 MUSA a cada 0.001 ETH doado (valor bruto)
    uint256 public minVoteBalance = 50; // mesmo numero usado na interface

    uint256 public projectCount;
    uint256 public totalRaised;
    uint256 public totalFeesCollected;

    mapping(uint256 => Project) public projects;
    mapping(uint256 => Donation[]) public donations;
    mapping(uint256 => mapping(address => bool)) public hasDonated;
    mapping(address => uint256[]) public userProjects;
    mapping(address => uint256) public userTotal;
    mapping(uint256 => uint256) public votes;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    event ProjectCreated(uint256 indexed id, address indexed org, string name);
    event DonationMade(
        uint256 indexed id,
        address indexed donor,
        uint256 amount,
        uint256 fee,
        uint256 nft,
        uint256 musaMinted
    );
    event Withdrawn(uint256 indexed id, address indexed org, uint256 amount);
    event ProjectStatusChanged(uint256 indexed id, bool active);
    event FeeCollected(uint256 indexed id, uint256 amount);
    event Voted(uint256 indexed id, address indexed voter);

    modifier onlyProjectOwner(uint256 id) {
        require(projects[id].org == msg.sender, "Not owner");
        _;
    }

    modifier validProject(uint256 id) {
        require(id > 0 && id <= projectCount, "Invalid project");
        _;
    }

    constructor(address _musaToken, address _treasury) ERC721("B2Black NFT", "B2B") Ownable(msg.sender) {
        require(_musaToken != address(0), "Invalid musaToken");
        require(_treasury != address(0), "Invalid treasury");
        musaToken = IMusaToken(_musaToken);
        treasury = _treasury;
    }

    // ---------------------------------------------------------------------
    // Administracao
    // ---------------------------------------------------------------------

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    function setFeeBps(uint16 _feeBps) external onlyOwner {
        require(_feeBps <= MAX_FEE_BPS, "Fee too high");
        feeBps = _feeBps;
    }

    function setTreasury(address _treasury) external onlyOwner {
        require(_treasury != address(0), "Invalid treasury");
        treasury = _treasury;
    }

    function setMinDonation(uint256 _minDonation) external onlyOwner {
        minDonation = _minDonation;
    }

    function setTokensDivisor(uint256 _tokensDivisor) external onlyOwner {
        require(_tokensDivisor > 0, "Invalid divisor");
        tokensDivisor = _tokensDivisor;
    }

    function setMinVoteBalance(uint256 _minVoteBalance) external onlyOwner {
        minVoteBalance = _minVoteBalance;
    }

    function setProjectActive(uint256 id, bool active) external validProject(id) onlyOwner {
        projects[id].active = active;
        emit ProjectStatusChanged(id, active);
    }

    function setBaseURI(string memory uri) external onlyOwner {
        _baseTokenURI = uri;
    }

    // ---------------------------------------------------------------------
    // Projetos e doacoes
    // ---------------------------------------------------------------------

    function createProject(
        string memory _name,
        string memory _desc,
        Category _cat,
        uint256 _target,
        uint256 _deadline
    ) external whenNotPaused returns (uint256) {
        require(bytes(_name).length > 0 && bytes(_name).length <= MAX_TEXT_LENGTH, "Invalid name");
        require(bytes(_desc).length <= MAX_TEXT_LENGTH, "Invalid description");
        require(_target > 0, "Invalid target");
        require(_deadline > block.timestamp, "Invalid deadline");

        projectCount++;
        uint256 id = projectCount;

        projects[id] = Project({
            org: msg.sender,
            name: _name,
            desc: _desc,
            cat: _cat,
            target: _target,
            raised: 0,
            deadline: _deadline,
            active: true,
            donors: 0
        });

        userProjects[msg.sender].push(id);
        emit ProjectCreated(id, msg.sender, _name);
        return id;
    }

    function donate(uint256 id) external payable nonReentrant whenNotPaused validProject(id) {
        require(msg.value >= minDonation, "Below minimum donation");
        require(projects[id].active, "Not active");
        require(block.timestamp <= projects[id].deadline, "Expired");

        Project storage proj = projects[id];

        bool first = !hasDonated[id][msg.sender];
        if (first) {
            hasDonated[id][msg.sender] = true;
            proj.donors++;
        }

        uint256 fee = (msg.value * feeBps) / 10000;
        uint256 net = msg.value - fee;

        // Mint NFT de comprovante
        uint256 nftId = _tokenIdCounter++;
        _safeMint(msg.sender, nftId);

        donations[id].push(
            Donation({donor: msg.sender, amount: msg.value, time: block.timestamp, nftId: nftId})
        );

        proj.raised += net;
        userTotal[msg.sender] += msg.value;
        totalRaised += net;
        totalFeesCollected += fee;

        uint256 musaMinted = msg.value / tokensDivisor;

        emit DonationMade(id, msg.sender, msg.value, fee, nftId, musaMinted);

        if (fee > 0) {
            emit FeeCollected(id, fee);
            (bool feeOk, ) = payable(treasury).call{value: fee}("");
            require(feeOk, "Fee transfer failed");
        }

        if (musaMinted > 0) {
            musaToken.mint(msg.sender, musaMinted);
        }
    }

    function withdraw(
        uint256 id,
        uint256 amount
    ) external onlyProjectOwner(id) nonReentrant {
        require(amount > 0 && amount <= projects[id].raised, "Invalid amount");

        projects[id].raised -= amount;
        (bool ok, ) = payable(msg.sender).call{value: amount}("");
        require(ok, "Transfer failed");

        emit Withdrawn(id, msg.sender, amount);
    }

    // ---------------------------------------------------------------------
    // Votacao (gamificacao)
    // ---------------------------------------------------------------------

    function vote(uint256 id) external validProject(id) {
        require(musaToken.balanceOf(msg.sender) >= minVoteBalance, "Not enough MUSA to vote");
        require(!hasVoted[id][msg.sender], "Already voted");

        hasVoted[id][msg.sender] = true;
        votes[id]++;

        emit Voted(id, msg.sender);
    }

    // ---------------------------------------------------------------------
    // Leitura
    // ---------------------------------------------------------------------

    function getProject(
        uint256 id
    )
        external
        view
        validProject(id)
        returns (
            address org,
            string memory name,
            string memory desc,
            Category cat,
            uint256 target,
            uint256 raised,
            uint256 deadline,
            bool active,
            uint256 donors
        )
    {
        Project storage p = projects[id];
        return (
            p.org,
            p.name,
            p.desc,
            p.cat,
            p.target,
            p.raised,
            p.deadline,
            p.active && block.timestamp <= p.deadline,
            p.donors
        );
    }

    function getUserProjects(address user) external view returns (uint256[] memory) {
        return userProjects[user];
    }

    function getDonationCount(uint256 id) external view validProject(id) returns (uint256) {
        return donations[id].length;
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        return string(abi.encodePacked(_baseTokenURI, _toString(tokenId)));
    }

    function _toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) return "0";
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }
        return string(buffer);
    }
}
