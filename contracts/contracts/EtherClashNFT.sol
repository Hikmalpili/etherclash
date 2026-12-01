
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/utils/ERC721Utils.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract EtherClashNFT is
    ERC721URIStorage,
    Ownable,
    ReentrancyGuard
{
    // ========================================
    // STATE VARIABLES
    // ========================================

    uint256 public nextTokenId = 1;

    uint8 public constant MAX_EVOLUTION_STAGE = 2;
    uint8 public constant MIN_FUSION_STAGE = 1;

    struct Card {
        uint256 cardTypeId;
        uint8 evolutionStage;
    }

    mapping(uint256 => Card) public cards;

    mapping(uint256 => bool) public registeredCardTypes;

    mapping(uint256 => mapping(uint256 => uint256))
        public fusionRecipes;

    mapping(uint256 => string) public fusionMetadataURIs;

    // ========================================
    // EVENTS
    // ========================================

    event CardTypeRegistered(
        uint256 indexed cardTypeId
    );

    event CardMinted(
        address indexed player,
        uint256 indexed tokenId,
        uint256 cardTypeId
    );

    event CardEvolved(
        address indexed player,
        uint256 indexed tokenId,
        uint8 previousStage,
        uint8 newStage
    );

    event FusionRecipeRegistered(
        uint256 indexed cardTypeA,
        uint256 indexed cardTypeB,
        uint256 resultCardType
    );

    event CardFused(
        address indexed player,
        uint256 indexed tokenIdA,
        uint256 indexed tokenIdB,
        uint256 newTokenId,
        uint256 resultCardType
    );

    event FusionMetadataUpdated(
        uint256 indexed cardTypeId,
        string metadataURI
    );

    // ========================================
    // CONSTRUCTOR
    // ========================================

    constructor()
        ERC721("EtherClash Cards", "ECLASH")
        Ownable(msg.sender)
    {
        for (uint256 i = 1; i <= 12; i++) {
            _registerCardType(i);
        }
    }

    // ========================================
    // CARD TYPE REGISTRY
    // ========================================

    function _registerCardType(
        uint256 cardTypeId
    ) internal {

        require(
            cardTypeId > 0,
            "Invalid card type"
        );

        require(
            !registeredCardTypes[cardTypeId],
            "Card type already registered"
        );

        registeredCardTypes[cardTypeId] = true;

        emit CardTypeRegistered(cardTypeId);
    }

    function registerCardType(
        uint256 cardTypeId
    ) external onlyOwner {

        _registerCardType(cardTypeId);
    }

    // ========================================
    // INTERNAL SAFE CARD MINTING
    // ========================================

    function _mintCard(
        address player,
        uint256 cardTypeId,
        string memory metadataURI
    ) internal returns (uint256) {

        require(
            bytes(metadataURI).length > 0,
            "Invalid metadata URI"
        );

        uint256 tokenId = nextTokenId;

        nextTokenId++;

        cards[tokenId] = Card({
            cardTypeId: cardTypeId,
            evolutionStage: 0
        });

        // Create NFT ownership
        _mint(player, tokenId);

        // Set metadata before external callback
        _setTokenURI(tokenId, metadataURI);

        emit CardMinted(
            player,
            tokenId,
            cardTypeId
        );

        // Verify ERC721 receiver compatibility
        ERC721Utils.checkOnERC721Received(
            msg.sender,
            address(0),
            player,
            tokenId,
            ""
        );

        return tokenId;
    }

    // ========================================
    // NFT MINTING
    // ========================================

    function mintCard(
        address player,
        uint256 cardTypeId,
        string calldata metadataURI
    ) external onlyOwner nonReentrant returns (uint256) {

        require(
            cardTypeId > 0,
            "Invalid card type"
        );

        require(
            registeredCardTypes[cardTypeId],
            "Card type not registered"
        );

        return _mintCard(
            player,
            cardTypeId,
            metadataURI
        );
    }

    // ========================================
    // CARD EVOLUTION
    // ========================================

    function evolveCard(
        uint256 tokenId,
        address expectedOwner,
        string calldata newMetadataURI
    ) external onlyOwner nonReentrant {

        address player = _ownerOf(tokenId);

        require(
            player != address(0),
            "Card does not exist"
        );

        require(
            player == expectedOwner,
            "Card ownership changed"
        );

        Card storage card = cards[tokenId];

        require(
            card.evolutionStage < MAX_EVOLUTION_STAGE,
            "Maximum evolution reached"
        );

        require(
            bytes(newMetadataURI).length > 0,
            "Invalid metadata URI"
        );

        uint8 previousStage = card.evolutionStage;

        card.evolutionStage++;

        _setTokenURI(tokenId, newMetadataURI);

        emit CardEvolved(
            player,
            tokenId,
            previousStage,
            card.evolutionStage
        );
    }

    // ========================================
    // FUSION RECIPE REGISTRY
    // ========================================

    function registerFusionRecipe(
        uint256 cardTypeA,
        uint256 cardTypeB,
        uint256 resultCardType
    ) external onlyOwner {

        require(
            registeredCardTypes[cardTypeA],
            "First card type not registered"
        );

        require(
            registeredCardTypes[cardTypeB],
            "Second card type not registered"
        );

        require(
            registeredCardTypes[resultCardType],
            "Result card type not registered"
        );

        require(
            fusionRecipes[cardTypeA][cardTypeB] == 0,
            "Fusion recipe already registered"
        );

        fusionRecipes[cardTypeA][cardTypeB] =
            resultCardType;

        fusionRecipes[cardTypeB][cardTypeA] =
            resultCardType;

        emit FusionRecipeRegistered(
            cardTypeA,
            cardTypeB,
            resultCardType
        );
    }

    // ========================================
    // FUSION METADATA
    // ========================================

    function setFusionMetadataURI(
        uint256 cardTypeId,
        string calldata metadataURI
    ) external onlyOwner {

        require(
            registeredCardTypes[cardTypeId],
            "Card type not registered"
        );

        require(
            bytes(metadataURI).length > 0,
            "Invalid metadata URI"
        );

        fusionMetadataURIs[cardTypeId] = metadataURI;

        emit FusionMetadataUpdated(
            cardTypeId,
            metadataURI
        );
    }

    // ========================================
    // INTERNAL CARD BURNING
    // ========================================

    function _burnCard(
        uint256 tokenId
    ) internal {

        // Clear stored metadata before burning
        _setTokenURI(tokenId, "");

        // Delete game card data
        delete cards[tokenId];

        // Destroy NFT ownership
        _burn(tokenId);
    }

    // ========================================
    // CARD FUSION
    // ========================================

    function fuseCards(
        uint256 tokenIdA,
        uint256 tokenIdB
    ) external nonReentrant returns (uint256) {

        require(
            tokenIdA != tokenIdB,
            "Cannot fuse same token"
        );

        require(
            _ownerOf(tokenIdA) == msg.sender,
            "Not owner of first card"
        );

        require(
            _ownerOf(tokenIdB) == msg.sender,
            "Not owner of second card"
        );

        Card memory cardA = cards[tokenIdA];
        Card memory cardB = cards[tokenIdB];

        require(
            cardA.evolutionStage >= MIN_FUSION_STAGE,
            "First card evolution too low"
        );

        require(
            cardB.evolutionStage >= MIN_FUSION_STAGE,
            "Second card evolution too low"
        );

        uint256 resultCardType =
            fusionRecipes[cardA.cardTypeId][cardB.cardTypeId];

        require(
            resultCardType != 0,
            "Invalid fusion recipe"
        );

        string memory metadataURI =
            fusionMetadataURIs[resultCardType];

        require(
            bytes(metadataURI).length > 0,
            "Fusion metadata not configured"
        );

        // Burn both original cards
        _burnCard(tokenIdA);
        _burnCard(tokenIdB);

        // Mint the resulting NFT
        uint256 newTokenId = _mintCard(
            msg.sender,
            resultCardType,
            metadataURI
        );

        emit CardFused(
            msg.sender,
            tokenIdA,
            tokenIdB,
            newTokenId,
            resultCardType
        );

        return newTokenId;
    }

    // ========================================
    // GET CARD INFORMATION
    // ========================================

    function getCard(
        uint256 tokenId
    ) external view returns (Card memory) {

        require(
            _ownerOf(tokenId) != address(0),
            "Card does not exist"
        );

        return cards[tokenId];
    }
}
