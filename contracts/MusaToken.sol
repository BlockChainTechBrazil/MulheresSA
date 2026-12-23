// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MusaToken
 * @dev Fan token MUSA da plataforma B2Black/MulheresSA. Emitido em quantidade
 * inteira (sem casas decimais) proporcional ao valor apoiado em cada projeto.
 * Só o contrato MulheresSA (definido como `minter`) pode mintar novos tokens.
 */
contract MusaToken is ERC20, Ownable {
    address public minter;

    event MinterUpdated(address indexed previousMinter, address indexed newMinter);

    modifier onlyMinter() {
        require(msg.sender == minter, "Not minter");
        _;
    }

    constructor() ERC20("MUSA Fan Token", "MUSA") Ownable(msg.sender) {}

    function decimals() public pure override returns (uint8) {
        return 0;
    }

    function setMinter(address _minter) external onlyOwner {
        require(_minter != address(0), "Invalid minter");
        emit MinterUpdated(minter, _minter);
        minter = _minter;
    }

    function mint(address to, uint256 amount) external onlyMinter {
        _mint(to, amount);
    }
}
