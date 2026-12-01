
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import "../EtherClashNFT.sol";

contract MockNFTReceiver is IERC721Receiver {

    EtherClashNFT public immutable nft;

    bool public rejectNFT;
    bool public attemptReentry;
    bool public reentryBlocked;

    bytes4 public reentryError;

    string public observedMetadata;

    uint256 public reentryTokenA;
    uint256 public reentryTokenB;

    constructor(address nftAddress) {
        nft = EtherClashNFT(nftAddress);
    }

    function setRejectNFT(bool value) external {
        rejectNFT = value;
    }

    function configureReentry(
        bool enabled,
        uint256 tokenA,
        uint256 tokenB
    ) external {
        attemptReentry = enabled;
        reentryTokenA = tokenA;
        reentryTokenB = tokenB;
        reentryBlocked = false;
        reentryError = bytes4(0);
    }

    function executeFusion(
        uint256 tokenA,
        uint256 tokenB
    ) external returns (uint256) {
        return nft.fuseCards(tokenA, tokenB);
    }

    function onERC721Received(
        address,
        address,
        uint256 tokenId,
        bytes calldata
    ) external override returns (bytes4) {

        require(
            msg.sender == address(nft),
            "Unexpected NFT contract"
        );

        require(
            !rejectNFT,
            "Receiver rejected NFT"
        );

        // Read metadata during the callback
        observedMetadata = nft.tokenURI(tokenId);

        // Simulate a nested fusion call
        if (attemptReentry) {

            try nft.fuseCards(
                reentryTokenA,
                reentryTokenB
            ) returns (uint256) {

                reentryBlocked = false;

            } catch (bytes memory reason) {

                reentryBlocked = true;

                if (reason.length >= 4) {
                    reentryError = bytes4(reason);
                }
            }
        }

        return IERC721Receiver
            .onERC721Received.selector;
    }
}

// Contract without ERC721 receiver support
contract InvalidNFTReceiver {}
